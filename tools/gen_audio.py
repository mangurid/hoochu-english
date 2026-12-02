"""후추 잉글리시 — 영어 발음 mp3 생성 (edge-tts)

data.js의 모든 카드 문장 + 그림 단어 + 패턴 문장을 읽어
assets/audio/<sha1 앞 12자>.mp3 로 저장하고 assets/audio/manifest.js 를 만든다.
"""
import asyncio
import hashlib
import json
import os
import sys

import dukpy
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE = "en-US-AvaNeural"
RATE = "-10%"
CONCURRENCY = 4


def load_data():
    src = open(os.path.join(ROOT, "assets", "data.js"), encoding="utf-8").read()
    raw = dukpy.evaljs("var window={};" + src + "; JSON.stringify(window.HOOCHU_DATA)")
    return json.loads(raw)


def texts(data):
    out = []
    for p in data["profiles"]:
        for u in p["units"]:
            for l in u["lessons"]:
                for c in l["cards"]:
                    out.append(c["en"])
    for pic in data.get("pictures", []):
        out.append(pic["en"])
    for pic in data.get("picSentences", []):
        out.append((pic["before"] + " " + pic["answer"] + pic["after"]).replace("  ", " "))
    for pat in data.get("patterns", []):
        rows = pat["rows"]
        out.append(rows[0]["pre"] + rows[0]["kw"] + rows[0]["post"])
        out.append(rows[1]["pre"] + rows[1]["kw"] + rows[1]["post"])
        out.append(rows[2]["pre"] + pat["answer"] + rows[2]["post"])
    seen, uniq = set(), []
    for t in out:
        t = t.strip()
        if not t or t in seen:
            continue
        seen.add(t)
        uniq.append(t)
    return uniq


async def one(text, path, sem):
    async with sem:
        if os.path.exists(path) and os.path.getsize(path) > 800:
            return True
        for attempt in range(3):
            try:
                c = edge_tts.Communicate(text, VOICE, rate=RATE)
                await c.save(path)
                if os.path.getsize(path) > 800:
                    return True
            except Exception as e:  # noqa: BLE001
                if attempt == 2:
                    print("FAIL", text, e, file=sys.stderr)
                    return False
                await asyncio.sleep(1.5)
        return False


async def main():
    data = load_data()
    items = texts(data)
    outdir = os.path.join(ROOT, "assets", "audio")
    os.makedirs(outdir, exist_ok=True)
    manifest = {}
    todo = []
    for t in items:
        h = hashlib.sha1(t.encode("utf-8")).hexdigest()[:12] + ".mp3"
        manifest[t] = h
        todo.append((t, os.path.join(outdir, h)))

    sem = asyncio.Semaphore(CONCURRENCY)
    results = await asyncio.gather(*[one(t, p, sem) for t, p in todo])
    ok = [t for (t, p), r in zip(todo, results) if r]
    print(f"generated {len(ok)}/{len(todo)}")

    missing = [t for (t, p), r in zip(todo, results) if not r]
    for t in missing:
        manifest.pop(t, None)

    lines = ["/* 후추 잉글리시 — 발음 mp3 목록 (tools/gen_audio.py 자동 생성) */",
             "window.HOOCHU_AUDIO = {"]
    for t in sorted(manifest):
        lines.append("  %s: %s," % (json.dumps(t, ensure_ascii=False), json.dumps(manifest[t])))
    lines.append("};")
    with open(os.path.join(outdir, "manifest.js"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")

    total = sum(os.path.getsize(p) for t, p in todo if t in manifest)
    print(f"manifest {len(manifest)} files, {total/1024:.0f} KB")
    if missing:
        print("missing:", missing, file=sys.stderr)


asyncio.run(main())
