/* 후추 잉글리시 — app
   섹션 → 유닛 → 레슨 노드(3단계) → 레전더리, 오답 재출제, 하트/젬/일일 퀘스트/스트릭 */
(function () {
  "use strict";

  const DATA = window.HOOCHU_DATA;
  const STORE_KEY = "hoochu-english-v1";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------------- utils ---------------- */
  const pad = (n) => String(n).padStart(2, "0");
  const dayKey = (d) => { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  function weekKey(d) {
    d = d || new Date();
    const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    t.setDate(t.getDate() - ((t.getDay() + 6) % 7));
    return dayKey(t);
  }
  function daysBetween(a, b) {
    const d1 = new Date(a + "T00:00:00"), d2 = new Date(b + "T00:00:00");
    return Math.round((d2 - d1) / 86400000);
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const norm = (s) => String(s || "").toLowerCase().replace(/[.,!?;:"']/g, "").replace(/\s+/g, " ").trim();
  const uniqBy = (arr, fn) => { const seen = new Set(); return arr.filter((x) => { const k = fn(x); if (seen.has(k)) return false; seen.add(k); return true; }); };
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /* ---------------- state ---------------- */
  function freshProfile() {
    return {
      xp: 0, gems: 100, hearts: 5, streak: 0, lastDay: null,
      weeklyXp: 0, weekKey: "", bestCombo: 0, speaks: 0, perfects: 0,
      nodes: {}, cards: {}, badges: [],
      quests: { day: "", lessons: 0, xp: 0, combo: 0, claimed: [] }
    };
  }
  function freshState() {
    const s = { v: 1, current: "hong", onboarded: false, sound: true, profiles: {} };
    DATA.profiles.forEach((p) => { s.profiles[p.id] = freshProfile(); });
    return s;
  }
  function loadState() {
    const base = freshState();
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return base;
      base.current = saved.profiles && saved.profiles[saved.current] ? saved.current : "hong";
      base.onboarded = !!saved.onboarded;
      base.sound = saved.sound !== false;
      Object.keys(base.profiles).forEach((id) => {
        const sp = (saved.profiles || {})[id];
        if (!sp) return;
        base.profiles[id] = Object.assign(freshProfile(), sp, {
          quests: Object.assign({ day: "", lessons: 0, xp: 0, combo: 0, claimed: [] }, sp.quests || {}),
          nodes: sp.nodes || {}, cards: sp.cards || {}, badges: sp.badges || []
        });
      });
    } catch (e) { /* storage unavailable */ }
    return base;
  }
  let state = loadState();
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} }

  function prof() { return DATA.profiles.find((p) => p.id === state.current) || DATA.profiles[0]; }
  function pp() { return state.profiles[state.current]; }

  function ensureToday(pr) {
    const t = dayKey(), w = weekKey();
    if (!pr.quests || pr.quests.day !== t) pr.quests = { day: t, lessons: 0, xp: 0, combo: 0, claimed: [] };
    if (pr.weekKey !== w) { pr.weekKey = w; pr.weeklyXp = 0; }
    if (pr.lastDay && daysBetween(pr.lastDay, t) > 1) pr.streak = 0;
  }

  /* ---------------- content map ---------------- */
  const ALL_CARDS = DATA.profiles.flatMap((p) => p.units.flatMap((u) => u.lessons.flatMap((l) => l.cards)));
  const nodeState = (pr, id) => {
    const n = pr.nodes[id] || {};
    return { s1: !!n.s1, s2: !!n.s2, s3: !!n.s3, legendary: !!n.legendary, done: !!(n.s1 && n.s2 && n.s3) };
  };
  const unitDone = (pr, unit) => unit.lessons.every((l) => nodeState(pr, l.id).done);
  const unitById = (p, id) => p.units.find((u) => u.id === id);
  const sectionUnits = (p, sec) => sec.unitIds.map((id) => unitById(p, id)).filter(Boolean);
  const sectionDone = (pr, p, sec) => sectionUnits(p, sec).every((u) => unitDone(pr, u));

  function buildMap(p, pr) {
    return p.sections.map((sec, si) => {
      const unlocked = si < p.openSections || (si > 0 && sectionDone(pr, p, p.sections[si - 1]));
      const units = sectionUnits(p, sec).map((u, ui) => {
        const prev = ui > 0 ? sectionUnits(p, sec)[ui - 1] : null;
        return { unit: u, ui, done: unitDone(pr, u), unlocked: unlocked && (!prev || unitDone(pr, prev)) };
      });
      return { sec, si, unlocked, units, done: units.every((x) => x.done) };
    });
  }

  function stageCount(pr) {
    let n = 0;
    Object.values(pr.nodes).forEach((x) => { n += (x.s1 ? 1 : 0) + (x.s2 ? 1 : 0) + (x.s3 ? 1 : 0); });
    return n;
  }
  function completedNodes(pr) { return Object.keys(pr.nodes).filter((id) => nodeState(pr, id).done).length; }
  function learnedCards(pr) { return Object.keys(pr.cards); }

  /* ---------------- sound & speech ---------------- */
  let actx = null;
  function ac() {
    if (!state.sound) return null;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      return actx;
    } catch (e) { return null; }
  }
  function tone(freq, at, dur, type, vol) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(0, c.currentTime + at);
    g.gain.linearRampToValueAtTime(vol == null ? 0.16 : vol, c.currentTime + at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + at + dur);
    o.connect(g); g.connect(c.destination);
    o.start(c.currentTime + at); o.stop(c.currentTime + at + dur + 0.02);
  }
  function sfx(kind) {
    if (!state.sound) return;
    if (kind === "correct") { tone(784, 0, 0.12, "triangle", 0.14); tone(1047, 0.09, 0.16, "triangle", 0.13); }
    else if (kind === "wrong") { tone(196, 0, 0.16, "sawtooth", 0.09); tone(160, 0.11, 0.22, "sawtooth", 0.08); }
    else if (kind === "complete") { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.22, "triangle", 0.13)); }
    else if (kind === "tap") { tone(600, 0, 0.05, "sine", 0.05); }
  }
  function speakText(text, slow) {
    if (!state.sound || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US"; u.rate = slow ? 0.55 : 0.92; u.pitch = 1.05;
      const voices = window.speechSynthesis.getVoices() || [];
      const v = voices.find((x) => /en[-_]US/i.test(x.lang) && /samantha|google|natural|aria/i.test(x.name)) || voices.find((x) => /en[-_]US/i.test(x.lang)) || voices.find((x) => /^en/i.test(x.lang));
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  if ("speechSynthesis" in window) { try { window.speechSynthesis.getVoices(); window.speechSynthesis.onvoiceschanged = () => {}; } catch (e) {} }

  /* ---------------- questions ---------------- */
  const STOP = new Set(["the", "a", "an", "is", "am", "are", "it", "i", "to", "and", "in", "on", "at", "do", "does", "you", "not", "my", "this", "that", "here", "for", "of", "with", "me", "be", "was", "were", "your", "we", "they", "he", "she", "there", "what", "how", "can", "has", "have", "its", "it's", "i'm", "i'd", "let's", "don't", "can't"]);

  function koOptions(card, pool) {
    const opts = [card.ko]; const seen = new Set([card.ko]);
    shuffle(pool.concat(ALL_CARDS)).forEach((c) => {
      if (opts.length >= 3) return;
      if (!seen.has(c.ko)) { seen.add(c.ko); opts.push(c.ko); }
    });
    return shuffle(opts);
  }
  function enOptions(card, pool) {
    const opts = [card.en]; const seen = new Set([card.en]);
    shuffle(pool.concat(ALL_CARDS)).forEach((c) => {
      if (opts.length >= 3) return;
      if (!seen.has(c.en)) { seen.add(c.en); opts.push(c.en); }
    });
    return shuffle(opts);
  }
  function otherTokens(card, pool, n) {
    const inSent = new Set(card.en.split(" ").map(norm));
    const cands = [];
    pool.concat(ALL_CARDS).forEach((c) => {
      c.en.split(" ").forEach((t) => {
        const m = t.match(/^([A-Za-z']+)([.,!?]*)$/);
        if (!m) return;
        const w = m[1];
        if (w.length < 2 || inSent.has(norm(w)) || STOP.has(w.toLowerCase())) return;
        cands.push(w);
      });
    });
    return shuffle(uniqBy(cands, (w) => w.toLowerCase())).slice(0, n);
  }
  function buildListen(card, pool) {
    return { type: "listen", card, options: koOptions(card, pool), answer: card.ko };
  }
  function buildReverse(card, pool) {
    return { type: "reverse", card, options: enOptions(card, pool), answer: card.en };
  }
  function buildWordBank(card, pool) {
    const tokens = card.en.split(" ");
    const dis = otherTokens(card, pool, 2);
    const bank = shuffle(tokens.map((t, i) => ({ t, key: "t" + i })).concat(dis.map((t, i) => ({ t, key: "d" + i }))));
    return { type: "wordbank", card, tokens, bank, answer: tokens.join(" ") };
  }
  function buildFill(card, pool) {
    const tokens = card.en.split(" ");
    let cand = [];
    tokens.forEach((t, i) => {
      const m = t.match(/^([A-Za-z']+)([.,!?]*)$/);
      if (m && m[1].length >= 3 && !STOP.has(m[1].toLowerCase())) cand.push(i);
    });
    if (!cand.length) cand = tokens.map((_, i) => i);
    const idx = cand[Math.floor(Math.random() * cand.length)];
    const raw = tokens[idx];
    const m = raw.match(/^([A-Za-z']+)([.,!?]*)$/) || [raw, raw, ""];
    const core = m[1], punct = m[2] || "";
    const before = tokens.slice(0, idx).join(" ");
    const after = tokens.slice(idx + 1).join(" ");
    const seen = new Set([core.toLowerCase()]);
    const others = [];
    shuffle(pool.concat(ALL_CARDS).flatMap((c) => c.en.split(" "))).forEach((t) => {
      const mm = t.match(/^([A-Za-z']+)([.,!?]*)$/);
      if (!mm) return;
      const w = mm[1];
      if (w.length < 3 || STOP.has(w.toLowerCase()) || seen.has(w.toLowerCase())) return;
      seen.add(w.toLowerCase()); others.push(w);
    });
    return { type: "fill", card, before, after, punct, answer: core, options: shuffle([core].concat(others.slice(0, 2))), tokens };
  }
  function buildMatch(focus, pool) {
    const picks = [];
    for (const c of [].concat(focus, shuffle(pool))) {
      if (picks.length >= 4) break;
      if (picks.some((p) => p.en === c.en || p.ko === c.ko)) continue;
      picks.push(c);
    }
    return { type: "match", card: picks[0], pairs: picks.map((c) => ({ en: c.en, ko: c.ko })) };
  }
  function buildSpeak(card) { return { type: "speak", card }; }

  function makeQuestions(focus, pool, types) {
    const qs = []; let ci = 0;
    const nextCard = () => { const c = focus[ci % focus.length]; ci++; return c; };
    types.forEach((t) => {
      const card = nextCard();
      if (t === "listen") qs.push(buildListen(card, pool));
      else if (t === "reverse") qs.push(buildReverse(card, pool));
      else if (t === "wordbank") qs.push(buildWordBank(card, pool));
      else if (t === "fill") qs.push(buildFill(card, pool));
      else if (t === "speak") qs.push(buildSpeak(card));
      else if (t === "match") qs.push(buildMatch(focus, pool));
    });
    return qs;
  }

  const STAGE_TYPES = {
    1: ["listen", "wordbank", "match", "fill", "speak"],
    2: ["listen", "wordbank", "match", "fill", "speak"],
    3: ["listen", "wordbank", "match", "fill", "reverse", "speak", "wordbank"]
  };

  function questionsFor(node, unit, stage) {
    const pool = unit.lessons.flatMap((l) => l.cards);
    const c = node.cards;
    let focus;
    if (stage === 1) focus = [c[0], c[1], c[2]];
    else if (stage === 2) focus = [c[2], c[3], c[4]];
    else focus = c.slice();
    return makeQuestions(focus, pool, STAGE_TYPES[stage] || STAGE_TYPES[3]);
  }
  function questionsForLegendary(unit) {
    const pool = unit.lessons.flatMap((l) => l.cards);
    return makeQuestions(pool, pool, ["listen", "wordbank", "fill", "reverse", "match", "wordbank", "fill", "speak"]);
  }
  function questionsForJump(units, pool) {
    const focus = units.flatMap((u) => u.lessons.flatMap((l) => l.cards));
    return makeQuestions(focus, pool, ["listen", "wordbank", "fill", "reverse", "match", "listen"]);
  }
  function questionsForPractice(cards, pool) {
    return makeQuestions(cards, pool, ["listen", "wordbank", "fill", "speak", "reverse", "match"]);
  }

  /* ---------------- topbar / nav ---------------- */
  function claimableQuests(pr) { return questStatus(pr).filter((x) => x.done && !x.claimed).length; }
  function renderTop() {
    const p = prof(), pr = state.profiles[p.id];
    ensureToday(pr);
    $("#v-streak").textContent = pr.streak;
    $("#v-gems").textContent = pr.gems;
    $("#v-hearts").textContent = pr.hearts;
    $("#stat-hearts").classList.toggle("empty", pr.hearts === 0);
    $("#v-sound").textContent = state.sound ? "🔊" : "🔇";
    $("#v-score").textContent = (10 + pr.xp / 50).toFixed(1);
    $("#pc-emoji").textContent = p.emoji;
    const dot = $("#nav-dot");
    if (dot) dot.style.display = claimableQuests(pr) ? "block" : "none";
  }
  function renderNav(tab) {
    $$("#sidebar nav button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
    $$("#bottomnav button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
  }
  let currentTab = "learn";
  function switchTab(tab) {
    currentTab = tab;
    ["learn", "review", "rank"].forEach((t) => $("#view-" + t).classList.toggle("hidden", t !== tab));
    renderNav(tab);
    if (tab === "learn") renderLearn();
    if (tab === "review") renderReview();
    if (tab === "rank") renderRank();
  }

  /* ---------------- learn view ---------------- */
  function questDefs() {
    return [
      { id: "lesson", emoji: "📘", name: "레슨 1회 완료", target: 1, gems: 10, value: (q) => q.lessons },
      { id: "xp", emoji: "⚡", name: "오늘 30 XP 모으기", target: 30, gems: 10, value: (q) => q.xp },
      { id: "combo", emoji: "🔥", name: "5연속 정답 만들기", target: 5, gems: 15, value: (q) => q.combo }
    ];
  }
  function questStatus(pr) {
    const q = pr.quests;
    return questDefs().map((d) => {
      const v = Math.min(d.value(q), d.target);
      return { def: d, value: v, done: d.value(q) >= d.target, claimed: q.claimed.includes(d.id) };
    });
  }

  function renderLearn() {
    const p = prof(), pr = state.profiles[p.id];
    ensureToday(pr);
    const map = buildMap(p, pr);
    const qs = questStatus(pr);
    const qDone = qs.filter((x) => x.done).length;
    const claimable = qs.some((x) => x.done && !x.claimed);
    const totalUnits = map.reduce((n, s) => n + s.units.length, 0);
    const doneUnits = map.reduce((n, s) => n + s.units.filter((u) => u.done).length, 0);
    const month = new Date().getMonth() + 1;

    let html = `
      <div class="view-head">
        <div><h1>${p.emoji} ${p.name}의 학습</h1><p>${esc(p.tag)} · 유닛 ${doneUnits}/${totalUnits} 완료</p></div>
      </div>
      <button class="quest-card" id="quest-card">
        <span class="q-ico">🎯</span>
        <span class="q-body">
          <span class="q-title">오늘의 퀘스트 ${qDone}/3 ${claimable ? "· 받을 보상이 있어요" : ""}</span>
          <span class="q-sub">${qs.every((x) => x.claimed) ? "오늘 퀘스트 모두 완료! 내일 또 만나요" : "완료하면 보석을 받아요"}</span>
          <span class="quest-mini">${qs.map((x) => `<span class="pip ${x.done ? "done" : ""}"><i style="width:${Math.round((x.value / x.def.target) * 100)}%"></i></span>`).join("")}</span>
        </span>
      </button>`;

    map.forEach((secRow, secIdx) => {
      const sec = secRow.sec;
      const unitsDone = secRow.units.filter((u) => u.done).length;
      html += `
        <div class="section-head">
          <div>
            <div class="sec-kicker">SECTION ${secRow.si + 1}</div>
            <h2>${esc(sec.title)}</h2>
            <div class="sec-sub">${esc(sec.subtitle)}</div>
          </div>
          <div class="sec-prog"><b>${unitsDone}/${secRow.units.length}</b>유닛 완료</div>
        </div>`;

      if (!secRow.unlocked) {
        html += `<div class="section-locked-note">🔒 앞 섹션을 모두 끝내면 열려요</div>`;
        return;
      }

      secRow.units.forEach((row, ui) => {
        const u = row.unit;
        html += `
          <div class="unit-banner ${row.unlocked ? "" : "locked"}" style="--c:${u.color}">
            <div class="u-main">
              <div class="u-kicker">섹션 ${secRow.si + 1}, 유닛 ${ui + 1}</div>
              <h3>${esc(u.title)}</h3>
              <div class="u-sub">${row.done ? "유닛 완료 ✓ · " : ""}${esc(u.subtitle)}</div>
            </div>
            <div class="u-right">
              ${row.unlocked ? "" : `<button class="jump-btn" data-jump="${u.id}">건너뛰기</button>`}
              <button class="guide-btn" data-guide="${u.id}" aria-label="가이드북">📒</button>
            </div>
          </div>`;

        // 노드 경로
        const offsets = [0, 46, 0, -46];
        html += `<div class="path">`;
        if (secIdx === 0 && ui === 0) {
          html += `
            <div class="float-badges">
              <button class="float-badge red" data-streak><span class="fb-em">🔥</span><span class="fb-tag">${month}월</span></button>
              <button class="float-badge purple ${claimable ? "ready" : ""}" data-quests><span class="fb-em">🎁</span><span class="fb-tag">받기</span></button>
            </div>
            <div class="path-deco" style="right:-8px;top:120px">🧙</div>
            <div class="path-deco" style="left:-10px;bottom:30px">🦉</div>`;
        }
        u.lessons.forEach((node, li) => {
          const st = nodeState(pr, node.id);
          const prevDone = li === 0 ? true : nodeState(pr, u.lessons[li - 1].id).done;
          const unlocked = row.unlocked && prevDone;
          const doneCount = (st.s1 ? 1 : 0) + (st.s2 ? 1 : 0) + (st.s3 ? 1 : 0);
          const current = unlocked && !st.done && (li === 0 || prevDone);
          let cls = "node locked";
          if (st.done) cls = "node done";
          else if (unlocked) cls = "node current";
          const icons = ["⭐", "📖", "🏆"];
          const face = st.done ? "✓" : (unlocked ? icons[li % icons.length] : "<span class=\"lock-ico\">🔒</span>");
          html += `
            <div class="path-row">
              <div class="node-wrap" style="--dx:${offsets[li % offsets.length]}px">
                ${current ? `<div class="start-bubble">시작</div>` : ""}
                <button class="${cls}" style="--p:${Math.round((doneCount / 3) * 100)}" data-node="${node.id}" aria-label="${esc(node.title)}">
                  <span class="ring"></span>${face}
                  ${doneCount > 0 && !st.done ? `<span class="stage-tag">${doneCount}/3</span>` : ""}
                </button>
              </div>
            </div>`;
        });
        html += `</div>`;

        // 레전더리 + 별 챌린지
        const legend = st_legendary(pr, u);
        html += `
          <div class="legend-wrap">
            <div class="legend-label">👑 레전더리</div>
            <button class="node legend ${legend ? "done" : ""} ${row.done ? "" : "locked"}" data-legend="${u.id}" style="--p:${legend ? 100 : 0}">
              <span class="ring"></span>${legend ? "👑" : (row.done ? "👑" : "<span class=\"lock-ico\">🔒</span>")}
            </button>
            <div class="stars-row ${legend ? "on" : ""}">${legend ? "★★★" : "☆☆☆"}</div>
            <div class="legend-locked">${legend ? "왕관 획득!" : row.done ? "도전해 보세요" : "레슨 3개를 모두 끝내면 열려요"}</div>
          </div>`;
      });
    });

    $("#view-learn").innerHTML = html;
    $("#quest-card").addEventListener("click", openQuestSheet);
    $$("#view-learn [data-node]").forEach((b) => b.addEventListener("click", () => openNodeSheet(b.dataset.node)));
    $$("#view-learn [data-legend]").forEach((b) => b.addEventListener("click", () => openLegend(b.dataset.legend)));
    $$("#view-learn [data-jump]").forEach((b) => b.addEventListener("click", () => openJump(b.dataset.jump)));
    $$("#view-learn [data-guide]").forEach((b) => b.addEventListener("click", () => openGuide(b.dataset.guide)));
    $$("#view-learn [data-streak]").forEach((b) => b.addEventListener("click", openStreak));
    $$("#view-learn [data-quests]").forEach((b) => b.addEventListener("click", openQuestSheet));
  }
  function st_legendary(pr, unit) { return !!(pr.nodes[unit.id] && pr.nodes[unit.id].legendary); }
  function shade(hex) {
    const map = { "#58cc02": "#46a302", "#1cb0f6": "#1899d6", "#ce82ff": "#a568cc", "#ff9600": "#e08600" };
    return map[hex] || "#46a302";
  }

  /* ---------------- sheets ---------------- */
  function openModal(html, dismissible) {
    const layer = $("#modal-layer");
    layer.classList.remove("hidden");
    layer.innerHTML = `<div class="sheet">${html}</div>`;
    if (dismissible !== false) layer.onclick = (e) => { if (e.target === layer) closeModal(); };
  }
  function closeModal() { const l = $("#modal-layer"); l.classList.add("hidden"); l.innerHTML = ""; l.onclick = null; }
  function toast(msg, ms) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), ms || 2200);
  }

  function openProfileSheet() {
    const rows = DATA.profiles.map((p) => {
      const pr = state.profiles[p.id];
      ensureToday(pr);
      const stages = stageCount(pr);
      return `<button class="profile-row ${p.id === state.current ? "on" : ""}" data-profile="${p.id}">
        <span class="em">${p.emoji}</span>
        <span><span class="pname">${p.name}</span><span class="ptag">${p.tag} · ${stages}단계 완료</span></span>
        <span class="pstats"><b>🔥 ${pr.streak}</b>${pr.xp} XP</span>
      </button>`;
    }).join("");
    openModal(`<h3>누구로 공부할까요?</h3><div class="sheet-sub">프로필마다 진도와 하트가 따로 저장돼요.</div>
      <div class="profile-list">${rows}</div>
      <div class="sheet-actions"><button class="btn btn-ghost btn-block" data-close="1">닫기</button></div>`);
    $$("#modal-layer [data-profile]").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.profile;
      if (id === state.current) { closeModal(); return; }
      state.current = id; save(); closeModal(); renderTop(); closeLesson(true); switchTab("learn");
      const p = prof(); toast(`${p.emoji} ${p.name} 프로필로 바뀌었어요`);
    }));
    $("#modal-layer [data-close]").onclick = closeModal;
  }

  function openNodeSheet(nodeId) {
    const p = prof(), pr = state.profiles[p.id];
    let unit, node, nodeIdx = -1;
    p.units.forEach((u) => u.lessons.forEach((l, i) => { if (l.id === nodeId) { unit = u; node = l; nodeIdx = i; } }));
    if (!node) return;
    const map = buildMap(p, pr);
    let row = null;
    map.forEach((s) => s.units.forEach((r) => { if (r.unit.id === unit.id) row = r; }));
    const prevDone = nodeIdx <= 0 || nodeState(pr, unit.lessons[nodeIdx - 1].id).done;
    if (!row || !row.unlocked || !prevDone) {
      toast("🔒 앞 레슨을 먼저 완료해야 열려요");
      return;
    }
    const st = nodeState(pr, node.id);
    const next = !st.s1 ? 1 : !st.s2 ? 2 : !st.s3 ? 3 : 0;
    const stages = [1, 2, 3].map((s) => {
      const done = st["s" + s];
      const isNext = next === s;
      return `<div class="stage-pill ${done ? "done" : ""} ${isNext ? "next" : ""} ${!done && !isNext ? "lock" : ""}">
        <b>${done ? "✓" : s}</b>${done ? "완료" : isNext ? "다음 단계" : "잠김"}</div>`;
    }).join("");
    openModal(`<h3>${st.done ? "레슨 완료 ✓" : "레슨 " + (next || 3) + "/3"}</h3>
      <div class="sheet-sub">${esc(node.title)} · ${esc(unit.title)}</div>
      <div class="stage-list">${stages}</div>
      <div class="sheet-actions">
        ${st.done
          ? `<button class="btn btn-green btn-block" data-start="${node.id}" data-stage="1">처음부터 다시 연습</button>`
          : `<button class="btn btn-green btn-block" data-start="${node.id}" data-stage="${next}">${next === 1 ? "레슨 시작하기" : next + "단계 이어서 하기"}</button>`}
        <button class="btn btn-ghost btn-block" data-close="1">닫기</button>
      </div>`);
    $$("#modal-layer [data-start]").forEach((b) => b.addEventListener("click", () => {
      closeModal();
      startStage(unit, node, Number(b.dataset.stage));
    }));
    $("#modal-layer [data-close]").onclick = closeModal;
  }

  function openLegend(unitId) {
    const p = prof(), pr = state.profiles[p.id];
    const unit = unitById(p, unitId);
    if (!unit) return;
    const done = unitDone(pr, unit), got = st_legendary(pr, unit);
    openModal(`<h3>👑 레전더리</h3>
      <div class="sheet-sub">${esc(unit.title)} 유닛의 모든 표현을 섞어 8문제에 도전해요. 왕관을 얻으면 유닛이 완전히 끝나요.</div>
      <div class="stage-list">
        <div class="stage-pill ${got ? "done" : ""}"><b>${got ? "👑" : "8"}</b>${got ? "획득" : "문제"}</div>
        <div class="stage-pill"><b>+40</b>XP</div>
        <div class="stage-pill"><b>💎20</b>보석</div>
      </div>
      <div class="sheet-actions">
        ${done ? `<button class="btn btn-purple btn-block" data-legend-start="1">${got ? "다시 도전" : "도전하기"}</button>` : `<button class="btn btn-ghost btn-block" disabled>레슨 3개를 먼저 끝내 주세요</button>`}
        <button class="btn btn-ghost btn-block" data-close="1">닫기</button>
      </div>`);
    if (done) $("#modal-layer [data-legend-start]").onclick = () => { closeModal(); startLegendary(unit); };
    $("#modal-layer [data-close]").onclick = closeModal;
  }

  function openJump(unitId) {
    const p = prof(), pr = state.profiles[p.id];
    const map = buildMap(p, pr);
    let target = null;
    map.forEach((s) => s.units.forEach((r) => { if (r.unit.id === unitId) target = { row: r, secRow: s }; }));
    if (!target || target.row.unlocked) return;
    const secUnits = sectionUnits(p, target.secRow.sec);
    const idx = secUnits.findIndex((u) => u.id === unitId);
    const prev = secUnits.slice(0, idx);
    openModal(`<h3>여기로 건너뛰기</h3>
      <div class="sheet-sub">앞 유닛 내용을 이미 알고 있다면 6문제 테스트로 한 번에 넘어갈 수 있어요. 5문제 이상 맞히면 통과예요.</div>
      <div class="stage-list">
        <div class="stage-pill"><b>6</b>문제</div>
        <div class="stage-pill"><b>5</b>개 이상</div>
        <div class="stage-pill"><b>0</b>하트</div>
      </div>
      <div class="sheet-actions">
        <button class="btn btn-blue btn-block" data-jump-start="1">테스트 시작</button>
        <button class="btn btn-ghost btn-block" data-close="1">닫기</button>
      </div>`);
    $("#modal-layer [data-jump-start]").onclick = () => { closeModal(); startJump(prev, target.row.unit, p); };
    $("#modal-layer [data-close]").onclick = closeModal;
  }

  function openGuide(unitId) {
    const p = prof();
    const unit = unitById(p, unitId);
    const cards = uniqBy(unit.lessons.flatMap((l) => l.cards), (c) => c.en).slice(0, 8);
    openModal(`<h3>📘 가이드북</h3><div class="sheet-sub">${esc(unit.title)} · 핵심 표현 ${cards.length}개</div>
      <div>${cards.map((c) => `<div class="guide-item"><div><div class="g-en">${esc(c.en)}</div><div class="g-ko">${esc(c.ko)}</div></div><button class="play" data-say="${esc(c.en)}">🔊</button></div>`).join("")}</div>
      <div class="sheet-actions"><button class="btn btn-ghost btn-block" data-close="1">닫기</button></div>`);
    $$("#modal-layer [data-say]").forEach((b) => b.addEventListener("click", () => speakText(b.dataset.say)));
    $("#modal-layer [data-close]").onclick = closeModal;
  }

  function openQuestSheet() {
    const pr = pp();
    const rows = questStatus(pr).map((x) => `<div class="quest-row ${x.done ? "done" : ""}">
      <span class="q-emoji">${x.def.emoji}</span>
      <div style="flex:1">
        <div class="q-name">${x.def.name}</div>
        <div class="q-bar"><i style="width:${Math.round((x.value / x.def.target) * 100)}%"></i></div>
      </div>
      ${x.done && !x.claimed
        ? `<button class="claim-btn" data-claim="${x.def.id}">받기 💎${x.def.gems}</button>`
        : `<div class="q-val">${x.value}/${x.def.target}<br>${x.claimed ? "받음 ✓" : "💎" + x.def.gems}</div>`}
    </div>`).join("");
    openModal(`<h3>오늘의 퀘스트</h3><div class="sheet-sub">매일 자정에 새로 시작해요. 완료한 퀘스트는 ‘받기’를 눌러 보상을 챙겨요.</div>${rows}
      <div class="sheet-actions"><button class="btn btn-ghost btn-block" data-close="1">닫기</button></div>`);
    $$("#modal-layer [data-claim]").forEach((b) => b.addEventListener("click", () => {
      const def = questDefs().find((d) => d.id === b.dataset.claim);
      const cur2 = questStatus(pp()).find((x) => x.def.id === b.dataset.claim);
      if (!def || !cur2 || !cur2.done || cur2.claimed) return;
      pp().quests.claimed.push(def.id);
      pp().gems += def.gems;
      save(); renderTop(); sfx("correct");
      toast(`🎁 ${def.name} 완료! 보석 ${def.gems}개를 받았어요`);
      openQuestSheet();
      if (currentTab === "learn") renderLearn();
    }));
    $("#modal-layer [data-close]").onclick = closeModal;
  }

  function openHearts() {
    const pr = pp();
    openModal(`<h3>❤️ 하트 ${pr.hearts}/5</h3>
      <div class="sheet-sub">문제를 틀리면 하트가 1개 줄어요. 하트가 0이 되면 그날은 연습으로만 채울 수 있어요.</div>
      <div class="sheet-actions">
        <button class="btn btn-blue btn-block" id="refill-gems" ${pr.gems < 50 || pr.hearts >= 5 ? "disabled" : ""}>💎 50개로 가득 채우기 (보유 ${pr.gems})</button>
        <button class="btn btn-ghost btn-block" id="go-practice">📖 연습해서 +1 채우기</button>
        <button class="btn btn-ghost btn-block" data-close="1">닫기</button>
      </div>`);
    $("#refill-gems").onclick = () => {
      if (pp().gems < 50 || pp().hearts >= 5) return;
      pp().gems -= 50; pp().hearts = 5; save(); renderTop(); closeModal(); toast("하트를 가득 채웠어요 ❤️ 5");
    };
    $("#go-practice").onclick = () => { closeModal(); startHeartPractice(); };
    $("#modal-layer [data-close]").onclick = closeModal;
  }

  function openStreak() {
    const pr = pp();
    openModal(`<h3>🔥 ${pr.streak}일 연속</h3>
      <div class="sheet-sub">하루에 한 스테이지만 끝내도 스트릭이 이어져요. 오늘도 가볍게 한 레슨!</div>
      <div class="stage-list">
        <div class="stage-pill"><b>${pr.streak}</b>연속일</div>
        <div class="stage-pill"><b>${pr.xp}</b>총 XP</div>
        <div class="stage-pill"><b>${stageCount(pr)}</b>스테이지</div>
      </div>
      <div class="sheet-actions"><button class="btn btn-ghost btn-block" data-close="1">닫기</button></div>`);
    $("#modal-layer [data-close]").onclick = closeModal;
  }

  /* ---------------- lesson session ---------------- */
  let S = null;
  let cur = null;

  function lessonShell(meta) {
    $("#lesson-layer").classList.remove("hidden");
    $("#lesson-layer").innerHTML = `
      <div class="lesson-head">
        <button class="icon-btn" id="lesson-close" aria-label="닫기">✕</button>
        <div class="progress"><i id="lesson-progress"></i></div>
        <div class="lesson-hearts">❤️ <span id="lesson-hearts">5</span></div>
      </div>
      <div class="lesson-stage-tag">${meta}</div>
      <div class="lesson-body" id="lesson-body"></div>
      <div class="lesson-foot"><div class="inner">
        <div class="feedback hidden" id="feedback"></div>
        <button class="btn btn-green btn-block" id="lesson-main" disabled>확인</button>
      </div></div>`;
    $("#lesson-close").onclick = confirmQuit;
    $("#lesson-main").onclick = onMain;
  }

  function startSession(cfg) {
    S = {
      mode: cfg.mode, unit: cfg.unit, node: cfg.node, stage: cfg.stage || 0,
      questions: cfg.questions, queue: cfg.questions.slice(), idx: 0,
      correctFirst: 0, initial: cfg.questions.length, combo: 0, maxCombo: 0,
      hearts: cfg.noHearts ? null : pp().hearts, noHearts: !!cfg.noHearts,
      startedAt: Date.now(), finished: false, title: cfg.title || ""
    };
    cur != null || (cur = null);
    lessonShell(cfg.label);
    renderQuestion();
  }

  function updateProgress() {
    const pct = Math.round((S.idx / S.queue.length) * 100);
    const bar = $("#lesson-progress");
    if (bar) { bar.style.width = pct + "%"; bar.classList.toggle("warn", S.hearts != null && S.hearts <= 2); }
    const h = $("#lesson-hearts");
    if (h) h.textContent = S.hearts == null ? "∞" : S.hearts;
  }

  function setMain(label, disabled, cls) {
    const b = $("#lesson-main");
    if (!b) return;
    b.textContent = label;
    b.disabled = !!disabled;
    b.className = "btn btn-block " + (cls || "btn-green");
  }
  function setCheckEnabled(on) {
    if (S && S.finished) return;
    const b = $("#lesson-main");
    if (!b || b.dataset.mode === "continue") return;
    b.disabled = !on;
  }

  function renderQuestion() {
    const q = S.queue[S.idx];
    if (!q) return finishSession();
    cur = {
      q, selected: null, answer: [], bank: q.type === "wordbank" ? q.bank.map((c) => ({ ...c, used: false })) : [],
      matched: new Set(), leftPick: null, rightPick: null, hadWrong: false, spoke: false, resolved: false, wrongShown: false
    };
    const body = $("#lesson-body");
    body.innerHTML = "";
    const fb = $("#feedback"); fb.className = "feedback hidden"; fb.innerHTML = "";
    body.scrollTop = 0;
    const wrap = document.createElement("div");
    wrap.className = "q-wrap";
    body.appendChild(wrap);

    if (q.type === "listen") renderListen(wrap, q);
    else if (q.type === "reverse") renderReverse(wrap, q);
    else if (q.type === "wordbank") renderWordBank(wrap, q);
    else if (q.type === "match") renderMatch(wrap, q);
    else if (q.type === "fill") renderFill(wrap, q);
    else if (q.type === "speak") renderSpeak(wrap, q);

    const main = $("#lesson-main");
    main.dataset.mode = "check";
    setMain("확인", true, "btn-green");
    updateProgress();
    if (q.type === "listen") setTimeout(() => speakText(q.card.en), 280);
  }

  function renderListen(body, q) {
    body.innerHTML = `
      <div class="q-kicker">듣기</div>
      <div class="q-title">듣고 알맞은 뜻을 고르세요</div>
      <div class="speak-row">
        <button class="speaker" data-say="${esc(q.card.en)}" data-rate="1">🔊</button>
        <button class="speaker slow" data-say="${esc(q.card.en)}" data-rate="slow">🐢</button>
      </div>
      <div class="options">${q.options.map((o, i) => `<button class="option" data-opt="${esc(o)}"><span class="num">${i + 1}</span>${esc(o)}</button>`).join("")}</div>`;
    $$(".speaker", body).forEach((b) => b.addEventListener("click", () => speakText(b.dataset.say, b.dataset.rate === "slow")));
    $$(".option", body).forEach((b) => b.addEventListener("click", () => {
      if (cur.resolved) return;
      cur.selected = b.dataset.opt;
      $$(".option", body).forEach((x) => x.classList.toggle("sel", x === b));
      sfx("tap"); setCheckEnabled(true);
    }));
  }

  function renderReverse(body, q) {
    body.innerHTML = `
      <div class="q-kicker">뜻 → 영어</div>
      <div class="q-title">${esc(q.card.ko)}<br><span class="hl">알맞은 영어 문장을 고르세요</span></div>
      <div class="options">${q.options.map((o, i) => `<button class="option sm" data-opt="${esc(o)}"><span class="num">${i + 1}</span>${esc(o)}</button>`).join("")}</div>`;
    $$(".option", body).forEach((b) => b.addEventListener("click", () => {
      if (cur.resolved) return;
      cur.selected = b.dataset.opt;
      $$(".option", body).forEach((x) => x.classList.toggle("sel", x === b));
      sfx("tap"); setCheckEnabled(true);
    }));
  }

  function renderWordBank(body, q) {
    body.innerHTML = `
      <div class="q-kicker">문장 만들기</div>
      <div class="q-title">단어를 눌러 문장을 완성하세요</div>
      <div class="wb-answer" id="wb-answer"></div>
      <div class="wb-bank" id="wb-bank"></div>`;
    drawBank(body);
  }
  function drawBank(body) {
    const ans = $("#wb-answer", body), bank = $("#wb-bank", body);
    ans.innerHTML = cur.answer.length
      ? cur.answer.map((c, i) => `<button class="chip placed" data-ans="${i}">${esc(c.t)}</button>`).join("")
      : `<span class="hint">아래 단어를 탭해서 문장을 만들어 보세요</span>`;
    bank.innerHTML = cur.bank.filter((c) => !c.used).map((c) => `<button class="chip" data-bank="${c.key}">${esc(c.t)}</button>`).join("");
    $$("[data-bank]", body).forEach((b) => b.addEventListener("click", () => {
      if (cur.resolved) return;
      const chip = cur.bank.find((c) => c.key === b.dataset.bank && !c.used);
      if (!chip) return;
      chip.used = true; cur.answer.push(chip);
      sfx("tap"); drawBank(body); setCheckEnabled(cur.answer.length > 0);
    }));
    $$("[data-ans]", body).forEach((b) => b.addEventListener("click", () => {
      if (cur.resolved) return;
      const i = Number(b.dataset.ans);
      const chip = cur.answer.splice(i, 1)[0];
      if (chip) chip.used = false;
      sfx("tap"); drawBank(body); setCheckEnabled(cur.answer.length > 0);
    }));
  }

  function renderMatch(body, q) {
    const left = shuffle(q.pairs.map((p, i) => ({ ...p, i })));
    const right = shuffle(q.pairs.map((p, i) => ({ ...p, i })));
    body.innerHTML = `
      <div class="q-kicker">짝 맞추기</div>
      <div class="q-title">영어와 뜻을 짝지어 보세요</div>
      <div class="match-wrap">
        <div class="match-col" id="mcol-l">${left.map((p) => `<button class="match-card" data-l="${p.i}">${esc(p.en)}</button>`).join("")}</div>
        <div class="match-col" id="mcol-r">${right.map((p) => `<button class="match-card" data-r="${p.i}">${esc(p.ko)}</button>`).join("")}</div>
      </div>`;
    $$("[data-l]", body).forEach((b) => b.addEventListener("click", () => pickMatch(body, "l", Number(b.dataset.l))));
    $$("[data-r]", body).forEach((b) => b.addEventListener("click", () => pickMatch(body, "r", Number(b.dataset.r))));
    paintMatch(body);
  }
  function paintMatch(body) {
    $$("[data-l]", body).forEach((b) => {
      const i = Number(b.dataset.l);
      b.className = "match-card" + (cur.matched.has(i) ? " ok" : cur.leftPick === i ? " sel" : "");
    });
    $$("[data-r]", body).forEach((b) => {
      const i = Number(b.dataset.r);
      b.className = "match-card" + (cur.matched.has(i) ? " ok" : cur.rightPick === i ? " sel" : "");
    });
  }
  function pickMatch(body, side, i) {
    if (cur.resolved || cur.matched.has(i)) return;
    if (side === "l") cur.leftPick = cur.leftPick === i ? null : i;
    else cur.rightPick = cur.rightPick === i ? null : i;
    if (cur.leftPick != null && cur.rightPick != null) {
      if (cur.leftPick === cur.rightPick) {
        cur.matched.add(cur.leftPick);
        cur.leftPick = null; cur.rightPick = null;
        sfx("correct"); paintMatch(body);
        if (cur.matched.size === cur.q.pairs.length) setCheckEnabled(true);
      } else {
        cur.hadWrong = true;
        const l = cur.leftPick, r = cur.rightPick;
        cur.leftPick = null; cur.rightPick = null;
        sfx("wrong");
        $$("[data-l]", body).forEach((b) => { if (Number(b.dataset.l) === l) b.classList.add("bad"); });
        $$("[data-r]", body).forEach((b) => { if (Number(b.dataset.r) === r) b.classList.add("bad"); });
        setTimeout(() => { if (!cur.resolved) paintMatch(body); else paintMatch(body); }, 420);
      }
    } else {
      sfx("tap"); paintMatch(body);
    }
  }

  function renderFill(body, q) {
    const shown = cur.selected || "____";
    body.innerHTML = `
      <div class="q-kicker">빈칸 채우기</div>
      <div class="q-title">빈칸에 알맞은 말을 고르세요</div>
      <div class="fill-sentence">${esc(q.before)} <span class="fill-blank">${esc(shown)}</span>${esc(q.punct)} ${esc(q.after)}</div>
      <div class="fill-opts">${q.options.map((o) => `<button class="chip ${cur.selected === o ? "placed" : ""}" data-opt="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
    $$("[data-opt]", body).forEach((b) => b.addEventListener("click", () => {
      if (cur.resolved) return;
      cur.selected = b.dataset.opt;
      $$("[data-opt]", body).forEach((x) => x.classList.toggle("placed", x === b));
      $(".fill-blank", body).textContent = cur.selected;
      sfx("tap"); setCheckEnabled(true);
    }));
  }

  function renderSpeak(body, q) {
    body.innerHTML = `
      <div class="q-kicker">말하기</div>
      <div class="q-title">듣고 따라 말해 보세요</div>
      <div class="speak-box">
        <div class="big">${esc(q.card.en)}</div>
        <div class="ko">${esc(q.card.ko)}</div>
        <div style="margin-top:10px"><button class="speaker" data-say="${esc(q.card.en)}" style="margin:0 auto">🔊</button></div>
      </div>
      <div style="text-align:center">
        <button class="mic" id="mic-btn">🎤</button>
        <div class="speak-status" id="speak-status">마이크를 누르고 따라 말해 보세요</div>
      </div>
      <div class="sheet-actions" style="margin-top:12px">
        <button class="btn btn-ghost btn-sm btn-block" id="speak-self">따라 말했어요 ✓</button>
      </div>`;
    $(".speaker", body).addEventListener("click", () => speakText(q.card.en));
    $("#speak-self").onclick = () => markSpoke("스스로 확인했어요. 잘했어요!");
    $("#mic-btn").onclick = () => startRecognition(q, body);
  }
  function markSpoke(msg) {
    cur.spoke = true;
    const st = $("#speak-status");
    if (st) { st.className = "speak-status ok"; st.textContent = msg || "좋아요! 확인을 눌러 주세요"; }
    setCheckEnabled(true);
  }
  function startRecognition(q, body) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const st = $("#speak-status");
    const mic = $("#mic-btn");
    if (!SR) {
      if (st) { st.className = "speak-status err"; st.textContent = "이 브라우저는 마이크 인식이 안 돼요. 아래 ‘따라 말했어요’를 눌러 주세요."; }
      return;
    }
    let rec;
    try { rec = new SR(); } catch (e) { return; }
    rec.lang = "en-US"; rec.interimResults = false; rec.maxAlternatives = 1;
    if (mic) mic.classList.add("listening");
    if (st) { st.className = "speak-status"; st.textContent = "듣고 있어요…"; }
    let done = false;
    rec.onresult = (e) => {
      done = true;
      const said = (e.results[0][0].transcript || "").trim();
      const target = norm(q.card.en).split(" ");
      const got = norm(said).split(" ");
      const hit = target.filter((w) => got.includes(w)).length;
      const score = target.length ? hit / target.length : 0;
      if (st) {
        st.className = "speak-status " + (score >= 0.6 ? "ok" : "err");
        st.innerHTML = `${score >= 0.6 ? "잘했어요!" : "조금 더 또박또박!"} <span class="speak-transcript">“${esc(said)}”</span>`;
      }
      if (score >= 0.6) markSpoke();
    };
    rec.onerror = () => {
      done = true;
      if (mic) mic.classList.remove("listening");
      if (st) { st.className = "speak-status err"; st.textContent = "마이크를 쓸 수 없어요. 아래 ‘따라 말했어요’로 확인해 주세요."; }
    };
    rec.onend = () => {
      if (mic) mic.classList.remove("listening");
      if (!done && st && !cur.spoke) { st.className = "speak-status"; st.textContent = "다시 한 번 눌러 말해 보세요."; }
    };
    try { rec.start(); } catch (e) {
      if (mic) mic.classList.remove("listening");
      if (st) { st.className = "speak-status err"; st.textContent = "마이크를 쓸 수 없어요. 아래 ‘따라 말했어요’로 확인해 주세요."; }
    }
  }

  function onMain() {
    const b = $("#lesson-main");
    if (!b) return;
    if (b.dataset.mode === "continue") { nextQuestion(); return; }
    checkAnswer();
  }

  function checkAnswer() {
    if (!cur || cur.resolved) return;
    const q = cur.q;
    let ok = false, correctText = "";
    if (q.type === "listen" || q.type === "reverse" || q.type === "fill") {
      ok = norm(cur.selected) === norm(q.answer);
      correctText = q.answer;
    } else if (q.type === "wordbank") {
      ok = norm(cur.answer.map((c) => c.t).join(" ")) === norm(q.tokens.join(" "));
      correctText = q.tokens.join(" ");
    } else if (q.type === "match") {
      ok = cur.matched.size === q.pairs.length;
      correctText = q.pairs.map((p) => p.en).join(" / ");
    } else if (q.type === "speak") {
      ok = true; correctText = q.card.en;
    }
    cur.resolved = true;
    if (ok && !cur.hadWrong) S.correctFirst++;
    if (ok) {
      S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo);
      const c = pp().cards[q.card.en] || { right: 0, wrong: 0 };
      c.right = (c.right || 0) + 1; pp().cards[q.card.en] = c;
      pp().quests.combo = Math.max(pp().quests.combo || 0, S.combo);
      sfx("correct");
      showFeedback(true, q);
      const isLast = S.idx >= S.queue.length - 1;
      setMain(isLast ? "레슨 마치기" : "계속", false, "btn-green");
    } else {
      S.combo = 0;
      const c = pp().cards[q.card.en] || { right: 0, wrong: 0 };
      c.wrong = (c.wrong || 0) + 1; pp().cards[q.card.en] = c;
      if (S.hearts != null) { S.hearts = Math.max(0, S.hearts - 1); pp().hearts = S.hearts; }
      sfx("wrong");
      // 오답은 레슨 끝에 다시 출제
      S.queue.push(Object.assign({}, q, { requeued: true }));
      showFeedback(false, q, correctText);
      const last = S.idx >= S.queue.length - 1;
      setMain(last ? "레슨 마치기" : "계속", false, "btn-red");
    }
    save(); renderTop(); updateProgress();
    const main = $("#lesson-main");
    if (main) main.dataset.mode = "continue";
  }

  function showFeedback(ok, q, correctText) {
    const fb = $("#feedback");
    if (!fb) return;
    fb.classList.remove("hidden");
    fb.className = "feedback " + (ok ? "good" : "bad");
    const praise = ["정답이에요!", "잘했어요!", "완벽해요!", "딱 맞았어요!", "최고예요!"][Math.floor(Math.random() * 5)];
    if (ok) {
      fb.innerHTML = `<div class="f-ico">✅</div><div><div class="f-title">${praise}</div>
        <div class="f-sub">${esc(q.card.en)}</div>${q.card.tip ? `<div class="f-tip">💡 ${esc(q.card.tip)}</div>` : ""}</div>`;
    } else {
      fb.innerHTML = `<div class="f-ico">❌</div><div><div class="f-title">아쉬워요</div>
        <div class="f-sub">정답은 <b>${esc(correctText)}</b>${q.type === "match" ? "" : " — " + esc(q.card.ko)}</div>
        ${q.card.tip ? `<div class="f-tip">💡 ${esc(q.card.tip)}</div>` : ""}
        <div class="f-tip" style="background:#e6f4ff;color:#1878a3">이 문제는 레슨 마지막에 한 번 더 나와요.</div></div>`;
    }
  }

  function nextQuestion() {
    if (S.hearts != null && S.hearts <= 0) { heartsOut(); return; }
    S.idx++;
    if (S.idx >= S.queue.length) { finishSession(); return; }
    cur = null;
    renderQuestion();
  }

  function finishSession() {
    if (!S || S.finished) return;
    S.finished = true;
    const pr = pp();
    const total = S.initial;
    const acc = Math.round((S.correctFirst / total) * 100);
    const secs = Math.max(1, Math.round((Date.now() - S.startedAt) / 1000));

    if (S.mode === "jump") {
      const pass = S.correctFirst >= 5;
      renderJumpResult(pass, acc);
      return;
    }

    let xp = 0, gems = 0;
    if (S.mode === "stage") {
      xp = 10 + Math.min(10, S.maxCombo * 2) + (S.stage === 3 ? 5 : 0) + (acc === 100 ? 5 : 0);
      gems = 2 + (acc === 100 ? 3 : 0);
      const n = pr.nodes[S.node.id] || {};
      n["s" + S.stage] = true;
      pr.nodes[S.node.id] = n;
      if (S.stage === 3) gems += 8;
      if (S.correctFirst === S.initial) pr.perfects = (pr.perfects || 0) + 1;
    } else if (S.mode === "legendary") {
      xp = 40; gems = 20;
      const n = pr.nodes[S.unit.id] || {};
      n.legendary = true; pr.nodes[S.unit.id] = n;
    } else if (S.mode === "practice") {
      xp = 5; gems = 1;
      if (S.rewardHearts) { pr.hearts = Math.min(5, pr.hearts + 1); }
    }
    if (S.mode !== "practice") { /* hearts already synced */ }

    pr.xp += xp; pr.weeklyXp += xp; pr.gems += gems;
    const t = dayKey();
    if (pr.lastDay !== t) {
      pr.streak = pr.lastDay && daysBetween(pr.lastDay, t) === 1 ? pr.streak + 1 : 1;
      pr.lastDay = t;
    }
    const q = pr.quests;
    const beforeDone = questStatus(pr).filter((x) => x.done).length;
    q.lessons = (q.lessons || 0) + 1;
    q.xp = (q.xp || 0) + xp;
    q.combo = Math.max(q.combo || 0, S.maxCombo);
    const afterDone = questStatus(pr).filter((x) => x.done).length;
    save(); renderTop();
    sfx("complete");
    renderComplete({ xp, gems, acc, secs, gained: 0, newQuests: afterDone > beforeDone });
  }

  function claimQuests(pr) {
    let gained = 0;
    questDefs().forEach((d) => {
      if (pr.quests.claimed.includes(d.id)) return;
      if (d.value(pr.quests) >= d.target) {
        pr.quests.claimed.push(d.id);
        pr.gems += d.gems;
        gained += d.gems;
      }
    });
    return gained;
  }

  function renderComplete(o) {
    const pr = pp();
    const stageDone = S.mode === "stage" ? S.stage : 3;
    let title = "단계 완료!", sub = `이 레슨 ${stageDone}/3 단계를 끝냈어요. 다음 단계가 열렸어요.`;
    let emoji = "🎯", cls = "";
    if (S.mode === "stage" && stageDone === 3) {
      const done = unitDone(pr, S.unit);
      emoji = "🎉"; title = "레슨 완료!";
      sub = done ? "유닛의 모든 레슨을 끝냈어요! 👑 레전더리에 도전해 보세요." : "다음 레슨이 열렸어요. 오늘도 한 걸음!";
    } else if (S.mode === "legendary") {
      emoji = "👑"; title = "레전더리 클리어!"; cls = "purple";
      sub = `${S.unit.title} 유닛의 왕관을 얻었어요.`;
    } else if (S.mode === "practice") {
      emoji = "💪"; title = "복습 완료!"; sub = S.rewardHearts ? "연습해서 하트를 1개 채웠어요 ❤️" : "약한 표현을 다시 한 번 다졌어요.";
    }
    const layer = $("#lesson-layer");
    layer.innerHTML = `<div class="complete">
      <div class="big-emoji">${emoji}</div>
      <h2 class="${cls}">${title}</h2>
      <div class="sub">${esc(sub)}</div>
      <div class="stats-grid">
        <div class="stat-box xp"><div class="k">XP</div><div class="v">+${o.xp}</div></div>
        <div class="stat-box acc"><div class="k">정확도</div><div class="v">${o.acc}%</div></div>
        <div class="stat-box time"><div class="k">시간</div><div class="v">${Math.floor(o.secs / 60)}:${pad(o.secs % 60)}</div></div>
      </div>
      <div class="combo-note">🔥 최고 콤보 ${S.maxCombo} · 💎 +${o.gems}${o.newQuests ? " · 🎁 퀘스트 달성! 받기에서 보상 챙기기" : ""}</div>
      <button class="btn btn-green btn-block" id="complete-btn">계속하기</button>
    </div>`;
    $("#complete-btn").onclick = () => {
      const wasLegend = S.mode === "legendary";
      closeLesson(true);
      renderTop(); switchTab(currentTab === "review" ? "review" : "learn");
      if (wasLegend) toast("👑 왕관을 얻었어요!");
    };
  }

  function renderJumpResult(pass, acc) {
    const pr = pp();
    if (pass) {
      S.jumpUnits.forEach((u) => {
        u.lessons.forEach((l) => { pr.nodes[l.id] = { s1: true, s2: true, s3: true, jumped: true }; });
      });
      save(); renderTop();
      sfx("complete");
    }
    $("#lesson-layer").innerHTML = `<div class="complete">
      <div class="big-emoji">${pass ? "🚀" : "😅"}</div>
      <h2 class="${pass ? "" : "purple"}">${pass ? "건너뛰기 성공!" : "조금 더 연습해요"}</h2>
      <div class="sub">${pass ? "앞 유닛을 한 번에 넘어왔어요. 이제 이 유닛부터 시작해요." : `정확도 ${acc}%. 5문제 이상 맞혀야 통과예요. 지금 유닛을 천천히 다시 해 봐요.`}</div>
      <div class="stats-grid">
        <div class="stat-box acc"><div class="k">정확도</div><div class="v">${acc}%</div></div>
        <div class="stat-box xp"><div class="k">정답</div><div class="v">${S.correctFirst}/6</div></div>
      </div>
      <button class="btn ${pass ? "btn-green" : "btn-blue"} btn-block" id="complete-btn">${pass ? "계속하기" : "돌아가기"}</button>
    </div>`;
    $("#complete-btn").onclick = () => { closeLesson(true); renderTop(); switchTab("learn"); };
  }

  function heartsOut() {
    const pr = pp();
    const layer = $("#lesson-layer");
    layer.innerHTML = `<div class="complete">
      <div class="big-emoji">💔</div>
      <h2 class="purple">하트가 다 떨어졌어요</h2>
      <div class="sub">문제를 많이 틀렸어요. 보석으로 채우거나, 복습 연습으로 하나씩 채울 수 있어요.</div>
      <div class="stats-grid">
        <div class="stat-box xp"><div class="k">보유 보석</div><div class="v">💎 ${pr.gems}</div></div>
        <div class="stat-box acc"><div class="k">하트</div><div class="v">❤️ 0</div></div>
      </div>
      <button class="btn btn-blue btn-block" id="ho-refill" ${pr.gems < 50 ? "disabled" : ""} style="margin-bottom:9px">💎 50개로 가득 채우기</button>
      <button class="btn btn-ghost btn-block" id="ho-practice" style="margin-bottom:9px">📖 연습해서 1개 채우기</button>
      <button class="btn btn-ghost btn-block" id="ho-out">학습 화면으로</button>
    </div>`;
    $("#ho-refill").onclick = () => {
      if (pp().gems < 50) return;
      pp().gems -= 50; pp().hearts = 5; save(); renderTop(); closeLesson(true); switchTab("learn");
      toast("하트를 가득 채웠어요 ❤️ 다시 도전!");
    };
    $("#ho-practice").onclick = () => { closeLesson(true); startHeartPractice(); };
    $("#ho-out").onclick = () => { closeLesson(true); switchTab("learn"); };
  }

  function confirmQuit() {
    if (!S) { closeLesson(true); return; }
    if (S.finished) { closeLesson(true); return; }
    openModal(`<h3>그만둘까요?</h3>
      <div class="sheet-sub">지금 나가면 이번 레슨 진행은 사라져요. 하트는 그대로예요.</div>
      <div class="sheet-actions">
        <button class="btn btn-red btn-block" id="quit-yes">나가기</button>
        <button class="btn btn-green btn-block" id="quit-no">계속하기</button>
      </div>`);
    $("#quit-yes").onclick = () => { closeModal(); closeLesson(true); switchTab("learn"); };
    $("#quit-no").onclick = closeModal;
  }

  function closeLesson(silent) {
    $("#lesson-layer").classList.add("hidden");
    $("#lesson-layer").innerHTML = "";
    S = null; cur = null;
    if (!silent) { renderTop(); }
  }

  /* ---------------- starters ---------------- */
  function startStage(unit, node, stage) {
    const p = prof();
    const pr = state.profiles[p.id];
    if (pr.hearts <= 0) { openHearts(); return; }
    const qs = questionsFor(node, unit, stage);
    startSession({
      mode: "stage", unit, node, stage, questions: qs,
      title: node.title,
      label: `유닛 ${unit.title} · 레슨 ${node.title} · <b>${stage}/3 단계</b>`
    });
  }
  function startLegendary(unit) {
    const p = prof(), pr = state.profiles[p.id];
    if (pr.hearts <= 0) { openHearts(); return; }
    startSession({
      mode: "legendary", unit, questions: questionsForLegendary(unit),
      label: `👑 ${unit.title} · 레전더리`
    });
  }
  function startJump(prevUnits, targetUnit, p) {
    const pool = p.units.flatMap((u) => u.lessons.flatMap((l) => l.cards));
    const qs = questionsForJump(prevUnits, pool);
    startSession({ mode: "jump", questions: qs, noHearts: true, label: `🚀 ${targetUnit.title} · 건너뛰기 테스트` });
    S.jumpUnits = prevUnits;
  }
  function startPractice(cards, opts) {
    const p = prof(), pr = state.profiles[p.id];
    cards = cards.slice(0, 6);
    if (!cards.length) { toast("복습할 표현이 아직 없어요. 먼저 레슨을 시작해요!"); return; }
    const pool = p.units.flatMap((u) => u.lessons.flatMap((l) => l.cards));
    startSession({
      mode: "practice", questions: questionsForPractice(cards, pool),
      label: opts && opts.hearts ? "❤️ 하트 회복 연습" : "📖 약점 집중 복습"
    });
    S.rewardHearts = !!(opts && opts.hearts);
  }
  function startHeartPractice() {
    const pr = pp();
    const learned = learnedCards(pr).map((en) => ALL_CARDS.find((c) => c.en === en)).filter(Boolean);
    const known = learned.length ? learned : prof().units.flatMap((u) => u.lessons.flatMap((l) => l.cards)).slice(0, 6);
    startPractice(shuffle(known), { hearts: true });
  }

  /* ---------------- review ---------------- */
  function renderReview() {
    const p = prof(), pr = state.profiles[p.id];
    ensureToday(pr);
    const learned = learnedCards(pr).map((en) => ({ card: ALL_CARDS.find((c) => c.en === en), stat: pr.cards[en] })).filter((x) => x.card);
    const weak = learned.filter((x) => x.stat.wrong > 0);
    let html = `
      <div class="view-head"><div><h1>📖 복습</h1><p>배운 표현 ${learned.length}개 · 약한 표현 ${weak.length}개</p></div></div>
      <div class="review-actions">
        <button class="btn btn-blue" id="rv-weak">🔥 약점 집중 복습</button>
        <button class="btn btn-ghost" id="rv-heart">❤️ 하트 회복 연습 (+1)</button>
      </div>`;
    if (!learned.length) {
      html += `<div class="empty"><span class="em">🌱</span>아직 배운 표현이 없어요.<br>학습 탭에서 첫 레슨을 시작해 보세요!</div>`;
      $("#view-review").innerHTML = html;
      $("#rv-weak").onclick = () => toast("아직 배운 표현이 없어요. 첫 레슨부터 시작해요!");
      $("#rv-heart").onclick = startHeartPractice;
      return;
    }
    // 유닛별 묶기
    p.units.forEach((u) => {
      const cards = uniqBy(u.lessons.flatMap((l) => l.cards), (c) => c.en).filter((c) => pr.cards[c.en]);
      if (!cards.length) return;
      html += `<div class="vocab-group"><h3>${esc(u.title)}</h3>`;
      cards.forEach((c) => {
        const st = pr.cards[c.en] || { right: 0, wrong: 0 };
        html += `<div class="vocab-item">
          <button class="play" data-say="${esc(c.en)}">🔊</button>
          <div style="min-width:0"><div class="vi-en">${esc(c.en)}</div><div class="vi-ko">${esc(c.ko)}</div></div>
          <div class="vi-stats"><span class="ok">✓ ${st.right || 0}</span> <span class="no">✗ ${st.wrong || 0}</span></div>
        </div>`;
      });
      html += `</div>`;
    });
    $("#view-review").innerHTML = html;
    $("#rv-weak").onclick = () => {
      const cards = weak.length ? weak.map((x) => x.card) : learned.map((x) => x.card);
      startPractice(shuffle(cards));
    };
    $("#rv-heart").onclick = startHeartPractice;
    $$("#view-review [data-say]").forEach((b) => b.addEventListener("click", () => speakText(b.dataset.say)));
  }

  /* ---------------- rank ---------------- */
  const BADGES = [
    { id: "first", em: "🌱", t: "첫 스테이지", d: "첫 단계 완료", test: (pr) => stageCount(pr) >= 1 },
    { id: "streak3", em: "🔥", t: "3일 연속", d: "3일 연속 학습", test: (pr) => pr.streak >= 3 },
    { id: "streak7", em: "🌟", t: "7일 연속", d: "일주일 개근", test: (pr) => pr.streak >= 7 },
    { id: "xp100", em: "⚡", t: "100 XP", d: "누적 100 XP", test: (pr) => pr.xp >= 100 },
    { id: "perfect", em: "🎯", t: "만점", d: "정확도 100%", test: (pr) => (pr.perfects || 0) >= 1 },
    { id: "words20", em: "📚", t: "단어 20개", d: "표현 20개 학습", test: (pr) => learnedCards(pr).length >= 20 },
    { id: "unit", em: "🏅", t: "유닛 완료", d: "유닛 하나 정복", test: (pr) => prof().units.some((u) => unitDone(pr, u)) },
    { id: "legend", em: "👑", t: "레전더리", d: "왕관 1개 획득", test: (pr) => Object.values(pr.nodes).some((n) => n.legendary) },
    { id: "speak10", em: "🎤", t: "말하기 10번", d: "따라 말하기 10회", test: (pr) => (pr.speaks || 0) >= 1 || stageCount(pr) >= 6 }
  ];

  function renderRank() {
    const me = state.current;
    const rows = DATA.profiles.map((p) => {
      const pr = state.profiles[p.id];
      ensureToday(pr);
      return { p, pr, xp: pr.weeklyXp };
    }).sort((a, b) => b.xp - a.xp || b.pr.xp - a.pr.xp);
    const max = Math.max(10, ...rows.map((r) => r.xp));
    const medals = ["🥇", "🥈", "🥉"];
    const board = rows.map((r, i) => `<div class="board-row ${r.p.id === me ? "me" : ""}">
      <div class="rank">${medals[i] || i + 1}</div>
      <div class="em">${r.p.emoji}</div>
      <div style="min-width:0"><div class="bname">${r.p.name}${r.p.id === me ? " (나)" : ""}</div>
        <div class="bbar"><i style="width:${Math.round((r.xp / max) * 100)}%"></i></div></div>
      <div class="bxp">${r.xp} XP</div>
    </div>`).join("");

    const pr = pp();
    const badges = BADGES.map((b) => {
      const on = pr.badges.includes(b.id) || b.test(pr);
      return `<div class="badge ${on ? "on" : ""}"><div class="bem">${on ? b.em : "🔒"}</div><div class="bt">${b.t}</div><div class="bd">${b.d}</div></div>`;
    }).join("");

    $("#view-rank").innerHTML = `
      <div class="view-head"><div><h1>🏆 랭킹 · 업적</h1><p>이번 주(월요일부터) 가족 XP 순위</p></div></div>
      <div class="card board">${board}</div>
      <div class="view-head" style="margin-bottom:10px"><div><h1 style="font-size:19px">업적</h1></div></div>
      <div class="badges">${badges}</div>
      <div style="height:20px"></div>`;
  }

  function awardBadges() {
    const pr = pp();
    const newly = [];
    BADGES.forEach((b) => {
      if (!pr.badges.includes(b.id) && b.test(pr)) { pr.badges.push(b.id); newly.push(b); pr.gems += 5; }
    });
    if (newly.length) { save(); renderTop(); toast(`🏅 새 업적: ${newly[0].t}${newly.length > 1 ? " 외 " + (newly.length - 1) + "개" : ""} (+💎)`); }
    return newly;
  }

  /* ---------------- onboarding ---------------- */
  function renderOnboarding() {
    const ob = $("#onboarding");
    ob.classList.remove("hidden");
    ob.innerHTML = `
      <div class="ob-logo">🦉</div>
      <h1>후추 잉글리시</h1>
      <div class="ob-sub">듀오링고처럼 매일 한 레슨,<br>우리 가족만의 영어 학습 앱이에요.<br>누구부터 시작할까요?</div>
      <div class="ob-list">
        ${DATA.profiles.map((p) => `<button class="ob-card" data-ob="${p.id}">
          <span class="em">${p.emoji}</span>
          <span><b>${p.name}</b><span>${p.tag} · ${esc(p.intro)}</span></span>
          <span class="go">›</span>
        </button>`).join("")}
      </div>
      <div class="ob-note">프로필마다 진도·하트·보석이 따로 저장돼요.<br>언제든 위쪽 프로필 버튼으로 바꿀 수 있어요.</div>`;
    $$("#onboarding [data-ob]").forEach((b) => b.addEventListener("click", () => {
      state.current = b.dataset.ob;
      state.onboarded = true; save();
      ob.classList.add("hidden");
      renderTop(); switchTab("learn");
      const p = prof(); toast(`${p.emoji} ${p.name} 프로필로 시작해요!`);
    }));
  }

  /* ---------------- boot ---------------- */
  function bindGlobal() {
    $$("#sidebar nav button, #bottomnav button").forEach((b) => b.addEventListener("click", () => {
      const act = b.dataset.act;
      if (act === "quests") { openQuestSheet(); return; }
      if (act === "profile") { openProfileSheet(); return; }
      if (b.dataset.tab) switchTab(b.dataset.tab);
    }));
    $("#profile-chip").addEventListener("click", openProfileSheet);
    $("#stat-hearts").addEventListener("click", openHearts);
    $("#stat-streak").addEventListener("click", openStreak);
    $("#stat-gems").addEventListener("click", () => toast("레슨을 마치거나 퀘스트를 완료하면 보석을 받아요 💎"));
    $("#btn-sound").addEventListener("click", () => {
      state.sound = !state.sound; save(); renderTop();
      if (state.sound) { sfx("tap"); toast("소리를 켰어요 🔊"); } else toast("소리를 껐어요 🔇");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!$("#modal-layer").classList.contains("hidden")) closeModal();
      }
      if ((e.key === "Enter" || e.key === " ") && S && cur && cur.resolved) {
        const b = $("#lesson-main");
        if (b && !b.disabled) { e.preventDefault(); b.click(); }
      }
    });
  }

  function renderAll() {
    renderTop();
    switchTab(currentTab);
  }

  function boot() {
    bindGlobal();
    const p = prof();
    ensureToday(state.profiles[p.id]);
    if (!state.onboarded) renderOnboarding();
    renderAll();
    save();

    if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }

    // 테스트용 훅 (?test=1)
    if (/[?&]test=1/.test(location.search)) {
      window.__hTest = {
        state: () => state,
        cur: () => (cur ? { type: cur.q.type, answer: cur.q.answer, tokens: cur.q.tokens, pairs: cur.q.pairs, card: cur.q.card, resolved: cur.resolved } : null),
        session: () => (S ? { mode: S.mode, idx: S.idx, len: S.queue.length, stage: S.stage, hearts: S.hearts, correctFirst: S.correctFirst } : null),
        startStage: (nodeId, stage) => {
          const pr = prof();
          let unit, node;
          prof().units.forEach((u) => u.lessons.forEach((l) => { if (l.id === nodeId) { unit = u; node = l; } }));
          startStage(unit, node, stage || 1);
        },
        reset: () => { localStorage.removeItem(STORE_KEY); location.reload(); }
      };
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
