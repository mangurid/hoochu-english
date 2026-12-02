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

  /* ---------------- 그림 상자 (SVG) ---------------- */
  const ART = {
    bag: () => `<path d="M22 40h56a4 4 0 0 1 4 4v40a7 7 0 0 1-7 7H25a7 7 0 0 1-7-7V44a4 4 0 0 1 4-4z" fill="#e8423f"/><path d="M37 41v-9a13 13 0 0 1 26 0v9" fill="none" stroke="#e8423f" stroke-width="7" stroke-linecap="round"/><path d="M18 40h64v10H18z" fill="#c73a37" opacity=".45"/>`,
    red: () => `<path d="M16 62c-5-13 5-27 19-27 6 0 9 3 14 3 6 0 8-6 16-6 12 0 19 12 15 23-3 8-12 10-16 15-5 6-9 10-17 10-11 0-26-9-31-18z" fill="#ff4b4b"/><g transform="rotate(-16 64 60)"><rect x="48" y="34" width="34" height="50" rx="4" fill="#f4f4f4"/><rect x="48" y="54" width="34" height="11" fill="#ff4b4b"/><rect x="48" y="34" width="34" height="50" rx="4" fill="none" stroke="#dcdcdc" stroke-width="2"/></g><circle cx="26" cy="84" r="4" fill="#ff4b4b"/>`,
    green: () => `<path d="M16 62c-5-13 5-27 19-27 6 0 9 3 14 3 6 0 8-6 16-6 12 0 19 12 15 23-3 8-12 10-16 15-5 6-9 10-17 10-11 0-26-9-31-18z" fill="#63c800"/><g transform="rotate(-16 64 60)"><rect x="48" y="34" width="34" height="50" rx="4" fill="#f4f4f4"/><rect x="48" y="54" width="34" height="11" fill="#63c800"/><rect x="48" y="34" width="34" height="50" rx="4" fill="none" stroke="#dcdcdc" stroke-width="2"/></g><circle cx="26" cy="84" r="4" fill="#63c800"/>`,
    skirt: () => `<path d="M31 38h38l13 42c2 6-2 8-6 8H24c-4 0-8-2-6-8z" fill="#2eb7ea"/><path d="M31 26h38v13H31z" fill="#1e9dd3"/><circle cx="50" cy="32" r="4.2" fill="#ffc800"/><path d="M42 46c3 12 2 26 0 38M58 46c-3 12-2 26 0 38" stroke="#1e9dd3" stroke-width="3" fill="none" opacity=".7"/>`,
    apple: () => `<path d="M50 34c-16 0-28 12-28 28 0 16 12 28 28 28s28-12 28-28c0-16-12-28-28-28z" fill="#ff4b4b"/><path d="M50 34c-4-8 0-16 6-20" stroke="#7a5230" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M56 24c10-8 22-4 22 6-10 4-18 2-22-6z" fill="#58cc02"/><ellipse cx="38" cy="52" rx="7" ry="10" fill="#fff" opacity=".35"/>`,
    cat: () => `<path d="M26 44 L24 16 L50 32 Z" fill="#ffa63d"/><path d="M74 44 L76 16 L50 32 Z" fill="#ffa63d"/><ellipse cx="50" cy="56" rx="30" ry="26" fill="#ffb85c"/><ellipse cx="39" cy="52" rx="6" ry="7" fill="#fff"/><circle cx="39" cy="53" r="3" fill="#22303a"/><ellipse cx="61" cy="52" rx="6" ry="7" fill="#fff"/><circle cx="61" cy="53" r="3" fill="#22303a"/><path d="M50 62l-4 4h8z" fill="#ff7a9c"/><path d="M50 66v4m0 0c-3 4-8 4-10 0m10 0c3 4 8 4 10 0" stroke="#7a4a22" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M20 56h12M20 62h12M80 56H68M80 62H68" stroke="#e08a3a" stroke-width="3" stroke-linecap="round"/>`,
    dog: () => `<ellipse cx="50" cy="50" rx="28" ry="26" fill="#c78a58"/><path d="M22 36c-8 4-10 16-4 24 8 0 12-8 12-16z" fill="#8f5f37"/><path d="M78 36c8 4 10 16 4 24-8 0-12-8-12-16z" fill="#8f5f37"/><ellipse cx="50" cy="58" rx="15" ry="12" fill="#f4dfc4"/><ellipse cx="50" cy="54" rx="5" ry="4" fill="#3a2a1e"/><circle cx="40" cy="44" r="4" fill="#22303a"/><circle cx="60" cy="44" r="4" fill="#22303a"/><path d="M50 58v3c-2 3-6 3-7 0m7 0c2 3 6 3 7 0" stroke="#3a2a1e" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
    book: () => `<path d="M14 24h30c4 0 6 3 6 6v46c-2-2-6-4-10-4H14z" fill="#1cb0f6"/><path d="M86 24H56c-4 0-6 3-6 6v46c2-2 6-4 10-4h26z" fill="#1899d6"/><path d="M50 30v46" stroke="#0f6f9e" stroke-width="3"/><path d="M22 38h16M22 48h16M22 58h12M62 38h16M62 48h16M62 58h12" stroke="#e8f6ff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`,
    pencil: () => `<g transform="rotate(-38 50 50)"><rect x="40" y="10" width="20" height="56" rx="3" fill="#ffc800"/><rect x="40" y="10" width="20" height="10" rx="3" fill="#ff7b9c"/><path d="M40 66h20l-10 16z" fill="#f0d3a8"/><path d="M46 74h8l-4 8z" fill="#3a3a3a"/><rect x="40" y="30" width="20" height="6" fill="#e0ab00"/></g>`,
    pizza: () => `<path d="M50 16 L84 78c2 4-1 6-5 5L50 72 21 83c-4 1-7-1-5-5z" fill="#ffb02e"/><path d="M21 83c-4 1-7-1-5-5l10-19c6 10 16 16 24 13z" fill="#e08a00" opacity=".5"/><circle cx="45" cy="46" r="5" fill="#e8423f"/><circle cx="58" cy="60" r="5" fill="#e8423f"/><circle cx="40" cy="66" r="4.5" fill="#e8423f"/><circle cx="64" cy="42" r="4" fill="#e8423f"/>`,
    sun: () => `<circle cx="50" cy="50" r="20" fill="#ffc800"/>${Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;const x1=50+Math.cos(a)*26,y1=50+Math.sin(a)*26,x2=50+Math.cos(a)*36,y2=50+Math.sin(a)*36;return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#ffc800" stroke-width="6" stroke-linecap="round"/>`}).join("")}<circle cx="43" cy="45" r="2.5" fill="#a07c00"/><circle cx="57" cy="45" r="2.5" fill="#a07c00"/><path d="M42 56c4 4 12 4 16 0" stroke="#a07c00" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    cloud: () => `<path d="M26 68c-8 0-14-6-14-13s6-13 14-13c2-10 11-17 21-17 11 0 20 8 21 18 2-1 4-2 6-2 8 0 14 6 14 13s-6 14-14 14z" fill="#bfe4f7"/><path d="M30 80l6-8 6 8zM56 84l7-9 7 9z" fill="#7ec8ea"/>`,
    ball: () => `<circle cx="50" cy="50" r="32" fill="#ff7a3d"/><path d="M50 18v64M18 50h64" stroke="#d95a1f" stroke-width="3" opacity=".55"/><path d="M50 30l12 9-4 14H42l-4-14z" fill="#ffd9c2" opacity=".9"/>`,
    hat: () => `<path d="M28 58c0-14 10-24 22-24s22 10 22 24z" fill="#1cb0f6"/><path d="M14 58h72c4 0 6 3 6 6s-2 6-6 6H14c-4 0-6-3-6-6s2-6 6-6z" fill="#1899d6"/><circle cx="50" cy="34" r="4" fill="#fff"/><path d="M50 34h18" stroke="#fff" stroke-width="3"/>`,
    shoes: () => `<path d="M14 54h20c2 0 4 2 5 5 2 5 6 8 12 10 5 2 8 5 8 9 0 3-2 5-6 5H18c-4 0-6-2-6-6z" fill="#1cb0f6"/><path d="M14 54h20c2 0 4 2 5 5l1 3H12v-2c0-4 1-6 2-6z" fill="#1899d6"/><rect x="12" y="74" width="47" height="6" rx="3" fill="#fff" opacity=".85"/><path d="M52 58h16c3 0 5 2 6 5 2 5 6 8 11 10 5 2 7 5 7 9 0 3-2 5-6 5H52z" fill="#35c6f4"/><rect x="52" y="78" width="40" height="6" rx="3" fill="#fff" opacity=".8"/>`,
    water: () => `<path d="M32 18h36l-4 62c0 4-3 6-7 6H43c-4 0-7-2-7-6z" fill="#dff1fb" opacity=".28"/><path d="M34 40l4 40c0 3 2 4 5 4h16c3 0 5-1 5-4l4-40z" fill="#3fc0f0"/><path d="M32 18h36l-1 12H33z" fill="#bfe4f7"/><ellipse cx="50" cy="44" rx="14" ry="4" fill="#8fe1ff"/>`,
    icecream: () => `<path d="M32 48h36l-16 40c-1 3-3 3-4 0z" fill="#e8b06a"/><circle cx="50" cy="34" r="18" fill="#ff9ec4"/><circle cx="38" cy="44" r="12" fill="#ffd166"/><circle cx="62" cy="44" r="12" fill="#ffd166"/><circle cx="44" cy="26" r="3" fill="#e8423f"/><circle cx="58" cy="32" r="3" fill="#e8423f"/>`,
    tree: () => `<rect x="44" y="56" width="12" height="30" rx="3" fill="#8a5a34"/><circle cx="50" cy="40" r="22" fill="#58cc02"/><circle cx="32" cy="52" r="14" fill="#46a302"/><circle cx="68" cy="52" r="14" fill="#46a302"/><circle cx="50" cy="28" r="13" fill="#6fdc16"/>`,
    car: () => `<path d="M14 62c0-6 4-8 10-8h4l8-12c2-3 5-4 8-4h14c3 0 6 1 8 4l8 12h4c6 0 10 2 10 8v8c0 4-2 6-6 6H20c-4 0-6-2-6-6z" fill="#1cb0f6"/><path d="M36 54l7-10c1-2 2-2 4-2h8c2 0 3 0 4 2l7 10z" fill="#cdf0ff"/><circle cx="30" cy="78" r="9" fill="#22303a"/><circle cx="30" cy="78" r="4" fill="#8fa3ad"/><circle cx="72" cy="78" r="9" fill="#22303a"/><circle cx="72" cy="78" r="4" fill="#8fa3ad"/>`,
    house: () => `<path d="M50 16 88 50H12z" fill="#e8423f"/><path d="M22 48h56v36c0 4-2 6-6 6H28c-4 0-6-2-6-6z" fill="#ffd9b0"/><rect x="42" y="62" width="16" height="28" rx="2" fill="#8a5a34"/><rect x="26" y="56" width="12" height="12" rx="2" fill="#7ec8ea"/><rect x="62" y="56" width="12" height="12" rx="2" fill="#7ec8ea"/>`,
    store: () => `<rect x="16" y="40" width="68" height="48" rx="4" fill="#ffd9a8"/><rect x="10" y="28" width="80" height="15" rx="5" fill="#c98a3c"/><rect x="18" y="43" width="64" height="6" fill="#e8b06a"/><circle cx="50" cy="48" r="10" fill="#58cc02"/><circle cx="50" cy="48" r="5" fill="#46a302"/><rect x="42" y="58" width="14" height="30" fill="#7ec8ea"/><rect x="22" y="60" width="13" height="13" rx="2" fill="#7ec8ea"/><rect x="64" y="60" width="13" height="13" rx="2" fill="#7ec8ea"/><rect x="22" y="78" width="13" height="10" rx="2" fill="#c98a3c"/><rect x="64" y="78" width="13" height="10" rx="2" fill="#c98a3c"/><ellipse cx="26" cy="88" rx="9" ry="5" fill="#58cc02"/><ellipse cx="74" cy="88" rx="9" ry="5" fill="#58cc02"/>`,
    jacket: () => `<path d="M50 18l-9 7-13 3-14 22 10 7 8-10v42h36V47l8 10 10-7-14-22-13-3z" fill="#4fbe06"/><path d="M50 18l-9 7 9 10 9-10z" fill="#3d9b00"/><path d="M50 35l9-10 9 3 14 22-10 7-8-10v42H46V47l-8 10-10-7 14-22 9-3z" fill="#58cc02"/><path d="M50 18l-9 7 9 10 9-10z" fill="#2f7d00"/><rect x="47" y="34" width="7" height="50" fill="#3d9b00"/><circle cx="50.5" cy="45" r="2.4" fill="#2f7d00"/><circle cx="50.5" cy="55" r="2.4" fill="#2f7d00"/><circle cx="50.5" cy="65" r="2.4" fill="#2f7d00"/><circle cx="50.5" cy="75" r="2.4" fill="#2f7d00"/><rect x="32" y="56" width="11" height="8" rx="2" fill="#6fdc16"/><rect x="58" y="56" width="11" height="8" rx="2" fill="#6fdc16"/><path d="M28 76l-6 4 4 6 6-4zM72 76l6 4-4 6-6-4z" fill="#3d9b00"/>`
  };

  function artHtml(kind) {
    const fn = ART[kind] || ART.ball;
    return `<svg viewBox="0 0 100 100" role="img" aria-hidden="true">${fn()}</svg>`;
  }

  /* ---------------- 캐릭터 (SVG) ---------------- */
  function charSvg(kind) {
    const shadow = `<ellipse cx="110" cy="248" rx="66" ry="11" fill="#0a1317" opacity=".55"/>`;
    if (kind === "fox") {
      return `<svg viewBox="0 0 220 260" aria-hidden="true">${shadow}
        <path d="M66 86 56 30 106 62Z" fill="#e8792b"/><path d="M66 80 62 46 92 64Z" fill="#ffd9c2"/>
        <path d="M154 86 164 30 114 62Z" fill="#e8792b"/><path d="M154 80 158 46 128 64Z" fill="#ffd9c2"/>
        <path d="M58 164c0-24 22-36 52-36s52 12 52 36v44c0 14-10 22-24 22H82c-14 0-24-8-24-22z" fill="#f0913c"/>
        <ellipse cx="110" cy="196" rx="30" ry="32" fill="#ffe3cf"/>
        <ellipse cx="110" cy="106" rx="54" ry="48" fill="#f8a04c"/>
        <path d="M110 118c-32 0-48 12-48 30 0 18 20 30 48 30s48-12 48-30c0-18-16-30-48-30z" fill="#fff1e6"/>
        <ellipse cx="88" cy="96" rx="12" ry="14" fill="#fff"/><circle cx="88" cy="98" r="6" fill="#22303a"/><circle cx="90" cy="95" r="1.8" fill="#fff"/>
        <ellipse cx="132" cy="96" rx="12" ry="14" fill="#fff"/><circle cx="132" cy="98" r="6" fill="#22303a"/><circle cx="134" cy="95" r="1.8" fill="#fff"/>
        <ellipse cx="110" cy="132" rx="9" ry="7" fill="#3a2a1e"/>
        <path d="M110 139v5m0 0c-4 5-10 5-13 1m13-1c4 5 10 5 13 1" stroke="#3a2a1e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <path d="M96 150h28" stroke="#f8a04c" stroke-width="3" opacity=".4"/>
      </svg>`;
    }
    if (kind === "human") {
      return `<svg viewBox="0 0 220 260" aria-hidden="true">${shadow}
        <path d="M58 166c0-24 22-34 52-34s52 10 52 34v44c0 14-10 22-24 22H82c-14 0-24-8-24-22z" fill="#1cb0f6"/>
        <path d="M110 142c-14 0-24 8-24 24l10 50h28l10-50c0-16-10-24-24-24z" fill="#3ecbf5" opacity=".55"/>
        <path d="M74 92c-4-30 14-52 40-52 24 0 40 18 38 44-2 22-16 34-38 34-20 0-38-10-40-26z" fill="#3b2b25"/>
        <circle cx="110" cy="44" r="20" fill="#2f221d"/>
        <ellipse cx="110" cy="102" rx="44" ry="42" fill="#ffd3b0"/>
        <path d="M66 84c6-20 22-30 44-30s38 10 44 28c-10-4-24-6-44-6s-34 2-44 8z" fill="#3b2b25"/>
        <circle cx="94" cy="102" r="5.5" fill="#22303a"/><circle cx="126" cy="102" r="5.5" fill="#22303a"/>
        <circle cx="82" cy="116" r="7" fill="#ff9c9c" opacity=".5"/><circle cx="138" cy="116" r="7" fill="#ff9c9c" opacity=".5"/>
        <path d="M100 122c4 5 16 5 20 0" stroke="#a4523c" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M60 190c-8 6-12 20-8 30 10 2 18-8 20-20z" fill="#1899d6"/>
        <path d="M160 190c8 6 12 20 8 30-10 2-18-8-20-20z" fill="#1899d6"/>
      </svg>`;
    }
    if (kind === "owl") {
      return `<svg viewBox="0 0 220 260" aria-hidden="true">${shadow}
        <path d="M64 70 78 34l26 22z" fill="#58cc02"/><path d="M156 70 142 34l-26 22z" fill="#58cc02"/>
        <ellipse cx="110" cy="146" rx="66" ry="82" fill="#58cc02"/>
        <ellipse cx="110" cy="168" rx="44" ry="54" fill="#a9e77a"/>
        <circle cx="84" cy="100" r="30" fill="#f1f7fb"/><circle cx="136" cy="100" r="30" fill="#f1f7fb"/>
        <circle cx="84" cy="102" r="14" fill="#22303a"/><circle cx="136" cy="102" r="14" fill="#22303a"/>
        <circle cx="89" cy="96" r="4.5" fill="#fff"/><circle cx="141" cy="96" r="4.5" fill="#fff"/>
        <path d="M110 106l16 18h-32z" fill="#ff9600"/>
        <path d="M78 214l-4 26M142 214l4 26" stroke="#ff9600" stroke-width="9" stroke-linecap="round"/>
        <path d="M52 132c-14 10-18 34-8 48 12-2 20-18 18-34z" fill="#46a302"/>
        <path d="M168 132c14 10 18 34 8 48-12-2-20-18-18-34z" fill="#46a302"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 220 260" aria-hidden="true">${shadow}
      <path d="M60 120c-10 6-14 24-8 36 12 2 20-8 22-22z" fill="#8f5f37"/>
      <path d="M160 120c10 6 14 24 8 36-12 2-20-8-22-22z" fill="#8f5f37"/>
      <path d="M58 164c0-24 22-36 52-36s52 12 52 36v44c0 14-10 22-24 22H82c-14 0-24-8-24-22z" fill="#b07a4c"/>
      <ellipse cx="110" cy="200" rx="32" ry="30" fill="#e8c8a4" opacity=".6"/>
      <path d="M62 150c14 12 82 12 96 0l6 16c-18 12-90 12-108 0z" fill="#2ec6d8"/>
      <path d="M96 166c-2 16 2 26 14 26s16-10 14-26z" fill="#25b3c4"/>
      <ellipse cx="110" cy="104" rx="56" ry="52" fill="#c78a58"/>
      <ellipse cx="88" cy="94" rx="13" ry="15" fill="#fff"/><circle cx="88" cy="96" r="6.5" fill="#22303a"/><circle cx="90" cy="93" r="2" fill="#fff"/>
      <ellipse cx="132" cy="94" rx="13" ry="15" fill="#fff"/><circle cx="132" cy="96" r="6.5" fill="#22303a"/><circle cx="134" cy="93" r="2" fill="#fff"/>
      <ellipse cx="110" cy="126" rx="26" ry="19" fill="#f4dfc4"/>
      <ellipse cx="110" cy="118" rx="9" ry="7" fill="#3a2a1e"/>
      <path d="M110 126v5m0 0c-4 6-12 6-14 1m14-1c4 6 12 6 14 1" stroke="#3a2a1e" stroke-width="4" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  function charName(kind) { return (DATA.chars && DATA.chars[kind] && DATA.chars[kind].name) || "후추"; }
  function myCharKind() {
    const p = prof();
    return (DATA.profileChar && DATA.profileChar[p.id]) || "dog";
  }
  function costumeById(id) { return (DATA.costumes || []).find((c) => c.id === id) || null; }
  function costumeFigure(emoji, costume, cls) {
    const c = costume || { suit: "#37464f", trim: "#8fa3ad", hat: "", badge: "★" };
    return `<div class="costume-fig ${cls || ""}" style="--suit:${c.suit};--trim:${c.trim}">
      <div class="cf-hat">${c.hat || ""}</div>
      <div class="cf-head">${emoji}</div>
      <div class="cf-body"><span class="cf-badge">${c.badge || "★"}</span><i class="cf-belt"></i></div>
    </div>`;
  }

  /* ---------------- state ---------------- */
  function freshProfile() {
    return {
      xp: 0, gems: 100, hearts: 5, streak: 0, lastDay: null,
      weeklyXp: 0, weekKey: "", bestCombo: 0, speaks: 0, perfects: 0,
      nodes: {}, cards: {}, badges: [],
      quests: { day: "", lessons: 0, xp: 0, combo: 0, claimed: [] },
      party: { key: "", claimed: [], worn: null },
      daily: { key: "", day: 0, last: "" }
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
          party: Object.assign({ key: "", claimed: [], worn: null }, sp.party || {}),
          daily: Object.assign({ key: "", day: 0, last: "" }, sp.daily || {}),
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

  /* ---------------- party / daily reward state ---------------- */
  function partyToday() {
    const P = DATA.party;
    if (!P) return 0;
    const now = new Date();
    if (now.getFullYear() !== Number(P.key.slice(0, 4)) || now.getMonth() + 1 !== P.month) return 0;
    return clamp(now.getDate() - (P.startDay - 1), 0, P.days.length);
  }
  function syncParty(pr) {
    const P = DATA.party;
    if (!P) return 0;
    if (!pr.party) pr.party = { key: "", claimed: [], worn: null };
    if (pr.party.key !== P.key) { pr.party.key = P.key; pr.party.claimed = []; }
    const P2 = pr.party;
    const today = partyToday();
    let gained = 0;
    P.days.forEach((d) => {
      if (d.day < today && P2.claimed.indexOf(d.day) < 0) {
        P2.claimed.push(d.day);
        if (d.type === "gems") gained += d.amount || 0;
        if (d.type === "chest") gained += d.gems || 0;
      }
    });
    if (gained) { pr.gems += gained; save(); renderTop(); }
    return gained;
  }
  function partyReady(pr) {
    const today = partyToday();
    return today > 0 && pr.party.claimed.indexOf(today) < 0;
  }
  function claimPartyDay(pr, day) {
    const P = DATA.party;
    const d = P.days.find((x) => x.day === day);
    if (!d || pr.party.claimed.indexOf(day) >= 0) return null;
    pr.party.claimed.push(day);
    if (d.type === "gems") pr.gems += d.amount || 0;
    if (d.type === "chest") pr.gems += d.gems || 0;
    save(); renderTop();
    return d;
  }
  function weekDaysLeft() {
    const idx = (new Date().getDay() + 6) % 7;
    return 7 - idx;
  }
  function dailyState(pr) {
    const wk = weekKey();
    if (!pr.daily) pr.daily = { key: wk, day: 0, last: "" };
    if (pr.daily.key !== wk) { pr.daily = { key: wk, day: 0, last: "" }; }
    const total = (DATA.daily || []).length;
    const claimedToday = pr.daily.last === dayKey();
    const claimedDay = pr.daily.day || 0;
    return { claimedToday, claimedDay, nextDay: Math.min(claimedDay + 1, total), done: claimedDay >= total };
  }
  function claimDaily(pr) {
    const st = dailyState(pr);
    if (st.claimedToday || st.done) return null;
    const d = DATA.daily[st.nextDay - 1];
    if (!d) return null;
    pr.daily.day = st.nextDay;
    pr.daily.last = dayKey();
    if (d.type === "gems") pr.gems += d.amount || 0;
    else if (d.type === "chest") pr.gems += d.gems || 0;
    else if (d.type === "boost") pr.xp += d.amount || 0;
    save(); renderTop();
    return d;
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
  /* ---------------- audio: 준비된 mp3 1순위 → 음성합성 폴백 ----------------
     iOS Safari 는 제스처 없이 소리를 막기 때문에, 첫 터치에서 AudioContext 를 깨워 두고
     그 뒤에는 mp3 를 디코딩해 재생한다. 실패하면 speechSynthesis 로 넘어간다. */
  const AUDIO = window.HOOCHU_AUDIO || {};
  const AUDIO_DIR = "assets/audio/";
  const SILENT_WAV = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=";
  let playCtx = null, bufCache = new Map(), curSrc = null, curEl = null;
  let audioTouched = false, audioWarned = false;

  function audioBadge(msg) {
    const b = $("#audio-badge");
    if (!b || audioWarned) return;
    audioWarned = true;
    b.textContent = msg || "🔇 무음 모드를 끄면 소리가 나요";
    b.classList.remove("hidden");
    setTimeout(() => b.classList.add("hidden"), 9000);
  }
  function ensureCtx() {
    if (!playCtx) {
      try { playCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { playCtx = null; }
    }
    if (playCtx && playCtx.state === "suspended") { try { playCtx.resume(); } catch (e) {} }
    return playCtx;
  }
  function unlockAudio() {
    audioTouched = true;
    const c = ensureCtx();
    if (c) {
      try {
        const b = c.createBuffer(1, 1, 22050);
        const s = c.createBufferSource();
        s.buffer = b; s.connect(c.destination); s.start(0);
      } catch (e) {}
    }
    if (!curEl) { try { curEl = new Audio(); curEl.preload = "auto"; } catch (e) { curEl = null; } }
    if (curEl && !curEl.dataset.primed) {
      curEl.dataset.primed = "1";
      try { curEl.src = SILENT_WAV; curEl.play().then(() => curEl.pause()).catch(() => {}); } catch (e) {}
    }
    if ("speechSynthesis" in window) { try { window.speechSynthesis.getVoices(); } catch (e) {} }
  }
  ["pointerdown", "touchstart", "keydown"].forEach((ev) =>
    document.addEventListener(ev, unlockAudio, { once: true, capture: true, passive: true }));

  function stopAudio() {
    if (curSrc) { try { curSrc.stop(0); } catch (e) {} curSrc = null; }
    if (curEl) { try { curEl.pause(); curEl.currentTime = 0; } catch (e) {} }
    if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }
  function playBuffer(file, rate) {
    const c = ensureCtx();
    if (!c) return Promise.reject(new Error("no-ctx"));
    return c.resume()
      .then(() => fetch(AUDIO_DIR + file, { cache: "force-cache" }))
      .then((r) => { if (!r.ok) throw new Error("http " + r.status); return r.arrayBuffer(); })
      .then((ab) => {
        const key = file + "|" + ab.byteLength;
        const hit = bufCache.get(key);
        if (hit) return hit;
        return new Promise((ok, no) => { try { c.decodeAudioData(ab, ok, no); } catch (e) { no(e); } })
          .then((buf) => { bufCache.set(key, buf); return buf; });
      })
      .then((buf) => {
        if (c.state !== "running") return Promise.reject(new Error("ctx-" + c.state));
        const src = c.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = rate || 1;
        src.connect(c.destination);
        src.onended = () => { if (curSrc === src) curSrc = null; };
        curSrc = src;
        src.start(0);
        return true;
      });
  }
  function playElement(file, rate) {
    if (!curEl) return Promise.reject(new Error("no-el"));
    return new Promise((ok, no) => {
      try {
        curEl.onerror = () => no(new Error("el-error"));
        curEl.src = AUDIO_DIR + file;
        curEl.playbackRate = rate || 1;
        const p = curEl.play();
        if (p && p.then) p.then(() => ok(true)).catch(no); else ok(true);
      } catch (e) { no(e); }
    });
  }
  function speakText(text, slow) {
    if (!state.sound) return;
    const rate = slow ? 0.78 : 1;
    const file = AUDIO[text];
    stopAudio();
    if (!file) { speechFallback(text, slow); return; }
    playBuffer(file, rate)
      .catch(() => playElement(file, rate))
      .catch(() => speechFallback(text, slow));
  }
  function speechFallback(text, slow) {
    if (!("speechSynthesis" in window)) { audioBadge("이 브라우저에서는 소리를 낼 수 없어요"); return; }
    try {
      window.speechSynthesis.cancel();
      setTimeout(() => {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "en-US"; u.rate = slow ? 0.58 : 0.86; u.pitch = 1.03; u.volume = 1;
        const voices = window.speechSynthesis.getVoices() || [];
        const v = voices.find((x) => /en[-_]US/i.test(x.lang) && /samantha|google|natural|aria|ava/i.test(x.name)) || voices.find((x) => /en[-_]US/i.test(x.lang)) || voices.find((x) => /^en/i.test(x.lang));
        if (v) u.voice = v;
        u.onerror = () => audioBadge();
        window.speechSynthesis.speak(u);
        setTimeout(() => { if (window.speechSynthesis.paused) window.speechSynthesis.resume(); }, 150);
        setTimeout(() => {
          const ss = window.speechSynthesis;
          if (!ss.speaking && !ss.pending && !curSrc) audioBadge();
        }, 1800);
      }, 60);
    } catch (e) { audioBadge(); }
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
  function splitKo(ko) {
    return String(ko || "").replace(/[.!?]+$/, "").trim().split(/\s+/).filter(Boolean);
  }
  function focusWord(en) {
    const ws = String(en).split(/\s+/);
    let idx = -1;
    ws.forEach((w, i) => {
      if (idx >= 0) return;
      const m = w.match(/^([A-Za-z']+)/);
      if (!m) return;
      const wl = m[1].toLowerCase();
      if (wl.length >= 3 && !STOP.has(wl)) idx = i;
    });
    return idx >= 0 ? idx : Math.max(0, ws.length - 1);
  }
  function otherKoTokens(card, pool, n) {
    const mine = new Set(splitKo(card.ko));
    const cands = [];
    pool.concat(ALL_CARDS).forEach((c) => splitKo(c.ko).forEach((t) => {
      if (mine.has(t) || t.length < 1 || t.length > 6) return;
      cands.push(t);
    }));
    return shuffle(uniqBy(cands, (x) => x)).slice(0, n);
  }
  function buildWordBank(card, pool) {
    const tokens = splitKo(card.ko);
    const dis = otherKoTokens(card, pool, 2);
    const bank = shuffle(tokens.map((t, i) => ({ t, key: "t" + i })).concat(dis.map((t, i) => ({ t, key: "d" + i }))));
    return { type: "wordbank", card, tokens, bank, answer: card.ko, focus: focusWord(card.en) };
  }
  function buildImage() {
    const pics = DATA.pictures || [];
    const right = pics[Math.floor(Math.random() * pics.length)];
    const others = shuffle(pics.filter((p) => p.en !== right.en)).slice(0, 3);
    return { type: "image", card: { en: right.en, ko: right.ko }, picture: right, answer: right.en, options: shuffle([right].concat(others)) };
  }
  function buildPattern() {
    const list = DATA.patterns || [];
    const pat = list[Math.floor(Math.random() * list.length)];
    const last = pat.rows[2];
    const en = (last.pre + pat.answer + last.post).replace(/\s+/g, " ").trim();
    return { type: "pattern", card: { en, ko: pat.unit + " 패턴" }, pattern: pat, answer: pat.answer, options: pat.options };
  }
  function buildPicFill() {
    const list = DATA.picSentences || [];
    const item = list[Math.floor(Math.random() * list.length)];
    const options = shuffle([item.answer].concat(item.options)).slice(0, 4);
    const en = (item.before + " " + item.answer + item.after).replace(/\s+/g, " ").trim();
    return { type: "picfill", card: { en, ko: "그림에 맞는 단어를 넣어요" }, pick: item, answer: item.answer, options };
  }
  function buildFlash() {
    const pics = DATA.pictures || [];
    const pick = pics[Math.floor(Math.random() * pics.length)];
    return { type: "flashcard", card: { en: pick.en, ko: pick.ko }, pick, answer: pick.en, options: [] };
  }
  function buildBubble(card, pool) {
    return { type: "bubble", card, options: enOptions(card, pool), answer: card.en };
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
    const shortKo = () => {
      const arr = focus.concat(shuffle(pool));
      const pick = arr.find((c) => splitKo(c.ko).join(" ").length <= 12) || arr[0];
      return pick;
    };
    types.forEach((t) => {
      const card = nextCard();
      if (t === "listen") qs.push(buildListen(card, pool));
      else if (t === "reverse") qs.push(buildReverse(card, pool));
      else if (t === "wordbank") qs.push(buildWordBank(card, pool));
      else if (t === "fill") qs.push(buildFill(card, pool));
      else if (t === "speak") qs.push(buildSpeak(card));
      else if (t === "match") qs.push(buildMatch(focus, pool));
      else if (t === "image") qs.push(buildImage());
      else if (t === "pattern") qs.push(buildPattern());
      else if (t === "picfill") qs.push(buildPicFill());
      else if (t === "flashcard") qs.push(buildFlash());
      else if (t === "bubble") qs.push(buildBubble(shortKo(), pool));
    });
    return qs;
  }

  const STAGE_TYPES = {
    1: ["image", "listen", "flashcard", "wordbank", "match", "fill", "speak"],
    2: ["pattern", "listen", "picfill", "wordbank", "bubble", "flashcard", "fill", "speak"],
    3: ["image", "listen", "wordbank", "pattern", "picfill", "flashcard", "fill", "bubble", "speak"]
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
    return makeQuestions(pool, pool, ["image", "listen", "wordbank", "pattern", "fill", "reverse", "bubble", "speak"]);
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
    const cos = costumeById(pr.party && pr.party.worn);
    $("#pc-emoji").textContent = cos ? cos.hat : p.emoji;
    $("#profile-chip").style.background = cos ? cos.suit : "";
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
    const dSt = dailyState(pr);
    const pToday = partyToday();
    const pClaimed = pr.party && pr.party.claimed.indexOf(pToday) >= 0;
    const partyTag = DATA.party ? DATA.party.day + "일" : "";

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
              <button class="float-badge red ${pToday > 0 && !pClaimed ? "ready" : ""}" data-party aria-label="월간 파티 로드맵"><span class="fb-em">🎉</span><span class="fb-tag">${partyTag || month + "월"}</span></button>
              <button class="float-badge purple ${!dSt.claimedToday && !dSt.done ? "ready" : ""}" data-daily aria-label="일일 보상"><span class="fb-em">🎁</span><span class="fb-tag">${dSt.claimedToday ? "완료" : "받기"}</span></button>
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
    $$("#view-learn [data-node]").forEach((b) => b.addEventListener("click", () => openNodeBubble(b.dataset.node)));
    $$("#view-learn [data-legend]").forEach((b) => b.addEventListener("click", () => openLegend(b.dataset.legend)));
    $$("#view-learn [data-jump]").forEach((b) => b.addEventListener("click", () => openJump(b.dataset.jump)));
    $$("#view-learn [data-guide]").forEach((b) => b.addEventListener("click", () => openGuide(b.dataset.guide)));
    $$("#view-learn [data-streak]").forEach((b) => b.addEventListener("click", openStreak));
    $$("#view-learn [data-party]").forEach((b) => b.addEventListener("click", openParty));
    $$("#view-learn [data-daily]").forEach((b) => b.addEventListener("click", openDailyIntro));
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

  /* 활성 노드 말풍선 팝오버 — 하단 시트 대신 노드 바로 아래에 위쪽 꼬리가 달린 카드 */
  let popEl = null, popBack = null;
  function closeNodeBubble() {
    if (popEl && popEl.parentNode) popEl.parentNode.removeChild(popEl);
    if (popBack && popBack.parentNode) popBack.parentNode.removeChild(popBack);
    popEl = null; popBack = null;
    window.removeEventListener("scroll", closeNodeBubble, true);
  }
  function openNodeBubble(nodeId) {
    closeNodeBubble();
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
    const next = !st.s1 ? 1 : !st.s2 ? 2 : !st.s3 ? 3 : 1;
    const btn = document.querySelector('[data-node="' + node.id + '"]');
    if (!btn) return;
    const r = btn.getBoundingClientRect();

    popBack = document.createElement("div");
    popBack.className = "pop-back";
    popBack.addEventListener("click", closeNodeBubble);

    popEl = document.createElement("div");
    popEl.className = "node-pop";
    popEl.style.setProperty("--c", unit.color || "#1cb0f6");
    popEl.innerHTML = `<div class="np-card">
      <div class="np-title">${esc(unit.title)}</div>
      <div class="np-sub">레슨 ${nodeIdx + 1}/${unit.lessons.length}${st.done ? " · 완료 ✓" : ""}</div>
      <div class="np-dots">${[1, 2, 3].map((s) => `<i class="${st["s" + s] ? "on" : ""}"></i>`).join("")}</div>
      <button class="np-start" data-np-start="1">${st.done ? "다시 연습" : next === 1 ? "시작" : "이어서"} +25 XP</button>
    </div>`;

    document.body.appendChild(popBack);
    document.body.appendChild(popEl);
    const w = Math.min(340, window.innerWidth - 32);
    popEl.style.width = w + "px";
    const h = popEl.getBoundingClientRect().height;
    let left = clamp(r.left + r.width / 2 - w / 2, 12, window.innerWidth - w - 12);
    let top = r.bottom + 14;
    let flip = false;
    if (top + h > window.innerHeight - 16) {
      top = r.top - h - 14;
      flip = true;
    }
    popEl.style.left = left + "px";
    popEl.style.top = Math.max(12, top) + "px";
    popEl.style.setProperty("--tail", clamp(r.left + r.width / 2 - left, 24, w - 24) + "px");
    popEl.classList.toggle("flip", flip);

    popEl.querySelector("[data-np-start]").addEventListener("click", () => {
      closeNodeBubble();
      startStage(unit, node, st.done ? 1 : next);
    });
    window.addEventListener("scroll", closeNodeBubble, true);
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

  /* ---------------- full screen overlay: 월간 파티 · 일일 보상 ---------------- */
  function openScreen(html) {
    const l = $("#screen-layer");
    l.classList.remove("hidden");
    l.innerHTML = html;
    l.scrollTop = 0;
  }
  function closeScreen() {
    const l = $("#screen-layer");
    l.classList.add("hidden"); l.innerHTML = "";
    renderTop();
    if (currentTab === "learn") renderLearn();
  }
  function bindBack() {
    $$("#screen-layer [data-back]").forEach((b) => b.addEventListener("click", closeScreen));
  }

  let uid = 0;
  function chestSvg(tier) {
    const pal = tier === "blue" ? { base: "#1cb0f6", lid: "#0d8ecb" } : tier === "purple" ? { base: "#9b5de5", lid: "#7a3fc0" } : { base: "#ff5b47", lid: "#d9412f" };
    const gold = "#ffc800";
    const id = "lid" + (++uid);
    return `<svg viewBox="0 0 140 110" aria-hidden="true">
      <defs><clipPath id="${id}"><path d="M12 52c0-24 26-36 58-36s58 12 58 36z"/></clipPath></defs>
      <rect x="12" y="46" width="116" height="52" rx="10" fill="${pal.base}"/>
      <path d="M12 52c0-24 26-36 58-36s58 12 58 36z" fill="${pal.lid}"/>
      <g clip-path="url(#${id})"><rect x="30" y="12" width="13" height="42" fill="${gold}" opacity=".92"/><rect x="64" y="10" width="13" height="44" fill="${gold}" opacity=".92"/><rect x="98" y="12" width="13" height="42" fill="${gold}" opacity=".92"/></g>
      <rect x="12" y="44" width="116" height="13" rx="5" fill="${gold}"/>
      <rect x="62" y="44" width="16" height="30" rx="6" fill="${gold}"/>
      <circle cx="70" cy="59" r="7" fill="#fff8e1"/>
      <rect x="18" y="90" width="104" height="8" rx="4" fill="rgba(0,0,0,.2)"/>
    </svg>`;
  }
  function gemPile() {
    const g = (x, y, s, c, o) => `<path d="M${x} ${y - s} L${x + s * 0.95} ${y - s * 0.3} L${x} ${y + s * 0.75} L${x - s * 0.95} ${y - s * 0.3} Z" fill="${c}" opacity="${o || 1}"/>`;
    return `<svg viewBox="0 0 160 110" aria-hidden="true">
      <ellipse cx="80" cy="96" rx="58" ry="10" fill="#0a1317" opacity=".45"/>
      ${g(48, 72, 21, "#35c6f4")}${g(84, 66, 23, "#2aa7d6")}${g(118, 74, 18, "#4dd3ff")}
      ${g(66, 90, 18, "#7fe0ff")}${g(100, 92, 20, "#35c6f4")}${g(34, 90, 15, "#2aa7d6")}${g(130, 92, 14, "#7fe0ff")}
    </svg>`;
  }
  function gemSvg(big) {
    return `<svg viewBox="0 0 100 100" aria-hidden="true" class="${big ? "gem-big" : "gem-ico"}">
      <polygon points="50,8 84,44 50,94 16,44" fill="#2aa7d6"/>
      <polygon points="50,8 84,44 50,94" fill="#35c6f4"/>
      <polygon points="50,8 64,44 50,94 36,44" fill="#7fe0ff"/>
      <polygon points="50,8 84,44 64,44" fill="#1e88b8"/>
      <polygon points="50,8 36,44 16,44" fill="#4dd3ff"/>
    </svg>`;
  }
  function tierKind(t) { return t === "rare" ? "blue" : t === "epic" ? "purple" : "red"; }
  function dayArt(d) {
    if (!d) return "";
    if (d.type === "costume") return costumeFigure(prof().emoji, costumeById(d.costume), "sm");
    if (d.type === "gems") return `<span class="art-art">${gemPile()}</span>`;
    if (d.type === "boost") return `<span class="art-emoji">🧪</span>`;
    return `<span class="art-art">${chestSvg(tierKind(d.tier))}</span>`;
  }
  function chestStack() {
    return `<div class="chest-stack">
      <div class="cs-gems">${gemPile()}</div>
      <div class="cs-row">
        <span class="cs c-purple">${chestSvg("purple")}</span>
        <span class="cs c-red">${chestSvg("red")}</span>
        <span class="cs c-blue">${chestSvg("blue")}</span>
      </div>
    </div>`;
  }

  /* ---- 월간 파티 로드맵 ---- */
  function openParty() {
    const pr = pp();
    syncParty(pr);
    const P = DATA.party;
    if (!P) return;
    const today = partyToday();
    const rows = P.days.map((d) => {
      const claimed = pr.party.claimed.indexOf(d.day) >= 0;
      const isToday = d.day === today && !claimed;
      let action = "";
      if (isToday) action = `<button class="claim-mini" data-claim-day="${d.day}">받기</button>`;
      else if (claimed && d.type === "costume") action = `<button class="tl-link" data-wear="${d.costume}">보기</button>`;
      else if (claimed) action = `<span class="tl-got">받음 ✓</span>`;
      return `<div class="tl-row ${claimed ? "done" : "lock"} ${d.day === today ? "today" : ""}">
        <div class="tl-rail"><span class="tl-dot">${claimed ? "✓" : ""}</span></div>
        <div class="tl-art">${dayArt(d)}</div>
        <div class="tl-main"><div class="tl-day">${d.day}일</div><div class="tl-name">${d.name}</div>${action}</div>
      </div>`;
    }).join("");
    const left = Math.max(0, P.day - new Date().getDate());
    openScreen(`
      <div class="party-top">
        <div class="screen-head on-color">
          <button class="icon-btn light" data-back aria-label="닫기">✕</button>
          <div class="sh-center"><div class="sh-title">${esc(P.title)}</div><div class="sh-sub">⏱ ${P.day}일</div></div>
          <span class="sh-spacer"></span>
        </div>
        <div class="party-banner">
          <span class="pb-cloud c1"></span><span class="pb-cloud c2"></span><span class="pb-cloud c3"></span>
          <span class="pb-confetti">🎊</span>
          <div class="pb-chars">
            <span class="pb-char ch1">${charSvg("owl")}</span>
            <span class="pb-char ch2">${charSvg(myCharKind())}</span>
            <span class="pb-char ch3">${charSvg("fox")}</span>
            <span class="pb-char ch4">${charSvg("human")}</span>
          </div>
        </div>
      </div>
      <div class="screen-body"><div class="timeline">${rows}</div></div>`);
    bindBack();
    $$("#screen-layer [data-claim-day]").forEach((b) => b.addEventListener("click", () => {
      const d = claimPartyDay(pr, Number(b.dataset.claimDay));
      if (!d) return;
      sfx("correct");
      if (d.type === "costume") { openParty(); openCostumeView(d.costume); }
      else openRewardCelebration(d, "party");
    }));
    $$("#screen-layer [data-wear]").forEach((b) => b.addEventListener("click", () => openCostumeView(b.dataset.wear)));
  }

  function openCostumeView(costumeId) {
    const c = costumeById(costumeId);
    if (!c) return;
    const pr = pp();
    const worn = pr.party.worn === c.id;
    openModal(`<h3>${esc(c.name)}</h3>
      <div class="sheet-sub">파티에서 받은 코스튬이에요. 입으면 맵 위 내 캐릭터가 이 모습으로 바뀌어요.</div>
      <div class="costume-stage">${costumeFigure(prof().emoji, c, "lg")}</div>
      <div class="sheet-actions">
        <button class="btn ${worn ? "btn-ghost" : "btn-purple"} btn-block" id="wear-btn">${worn ? "입고 있어요 ✓" : "입어 보기"}</button>
        <button class="btn btn-ghost btn-block" data-close="1">닫기</button>
      </div>`);
    $("#wear-btn").onclick = () => {
      pr.party.worn = worn ? null : c.id;
      save(); renderTop(); closeModal(); sfx("tap");
      toast(worn ? "코스튬을 벗었어요" : `✨ ${c.name}를 입었어요!`);
      if (!$("#screen-layer").classList.contains("hidden")) openParty();
    };
    $("#modal-layer [data-close]").onclick = closeModal;
  }

  /* ---- 일일 보상 ---- */
  function openDailyIntro() {
    const pr = pp();
    const st = dailyState(pr);
    if (st.claimedToday || st.done) { openDailyTimeline(); return; }
    openScreen(`
      <div class="screen daily-intro">
        <button class="icon-btn light di-close" data-back aria-label="닫기">✕</button>
        <div class="di-art">${chestStack()}</div>
        <div class="di-text">이번 주에 매일 돌아와서<br>보상을 획득하세요!</div>
        <div class="di-foot"><button class="btn btn-blue btn-block" id="di-go">계속하기</button></div>
      </div>`);
    bindBack();
    $("#di-go").onclick = () => { sfx("tap"); openDailyTimeline(); };
  }
  function openDailyTimeline() {
    const pr = pp();
    const st = dailyState(pr);
    const rows = DATA.daily.map((d) => {
      const claimed = d.day <= st.claimedDay;
      const isNext = d.day === st.nextDay && !st.claimedToday && !st.done;
      return `<div class="tl-row ${claimed ? "done" : "lock"} ${isNext ? "today" : ""}">
        <div class="tl-rail"><span class="tl-dot">${claimed ? "✓" : ""}</span></div>
        <div class="tl-art">${dayArt(d)}</div>
        <div class="tl-main"><div class="tl-name">${d.name}</div>${d.type === "boost" ? '<div class="tl-day">10분 동안 XP 2배</div>' : ""}</div>
        ${isNext ? `<button class="claim-mini" id="daily-claim">받기</button>` : claimed ? `<span class="tl-got">받음 ✓</span>` : ""}
      </div>`;
    }).join("");
    openScreen(`
      <div class="daily-top">
        <div class="screen-head on-color">
          <button class="icon-btn light" data-back aria-label="닫기">✕</button>
          <div class="sh-center"><div class="sh-title">일일 보상</div><div class="sh-sub">⏱ ${weekDaysLeft()}일</div></div>
          <span class="sh-spacer"></span>
        </div>
        <div class="daily-hero">${chestStack()}</div>
      </div>
      <div class="screen-body"><div class="timeline">${rows}</div></div>`);
    bindBack();
    const b = $("#daily-claim");
    if (b) b.addEventListener("click", () => {
      const d = claimDaily(pr);
      if (d) { sfx("correct"); openRewardCelebration(d, "daily"); }
    });
  }

  function openRewardCelebration(d, back) {
    const pr = pp();
    const amount = d.type === "gems" ? d.amount : d.type === "chest" ? d.gems || 0 : 0;
    const isBoost = d.type === "boost";
    const title = isBoost ? `XP +${d.amount}` : `보석 +${amount}개`;
    const text = isBoost
      ? `XP ${d.amount}을 받았어요! 오늘 레슨을 하면 XP가 두 배로 쌓여요.`
      : `<b>보석 ${amount}개</b>를 획득했습니다! 내일 다시 와서 더 많은 보상을 받아가세요.`;
    openScreen(`
      <div class="screen gem-celebrate">
        <div class="gc-balance">${gemSvg()}<b>${pr.gems}</b></div>
        <div class="gc-body">
          <div class="gc-title">${title}</div>
          <div class="gc-art">${isBoost ? '<span class="gc-emoji">🧪</span>' : d.type === "chest" ? chestSvg(tierKind(d.tier)) : gemPile()}</div>
          <div class="gc-text">${text}</div>
        </div>
        <div class="di-foot"><button class="btn btn-blue btn-block" id="gc-go">계속하기</button></div>
      </div>`);
    $("#gc-go").onclick = () => {
      sfx("tap");
      closeScreen();
      if (back === "daily") openDailyTimeline();
      else if (back === "party") openParty();
    };
  }

  /* ---------------- lesson session ---------------- */
  let S = null;
  let cur = null;

  function lessonShell(meta) {
    $("#lesson-layer").classList.remove("hidden");
    $("#lesson-layer").innerHTML = `
      <div class="lesson-head">
        <button class="icon-btn" id="lesson-close" aria-label="닫기">✕</button>
        <div class="progress-wrap">
          <div class="combo-tag hidden" id="combo-tag">콤보 x0</div>
          <div class="progress"><i id="lesson-progress"></i></div>
        </div>
        <div class="lesson-hearts">❤️ <span id="lesson-hearts">5</span></div>
      </div>
      <div class="lesson-stage-tag">${meta}</div>
      <div class="lesson-body" id="lesson-body"></div>
      <div class="lesson-foot" id="lesson-foot"><div class="inner">
        <div class="feedback hidden" id="feedback"></div>
        <button class="btn btn-explain btn-block hidden" id="lesson-explain">정답 해설</button>
        <button class="btn btn-green btn-block" id="lesson-main" disabled>확인</button>
      </div></div>`;
    $("#lesson-close").onclick = confirmQuit;
    $("#lesson-main").onclick = onMain;
    $("#lesson-explain").onclick = () => openExplain(cur && cur.q);
  }

  function startSession(cfg) {
    const qs = cfg.questions.slice();
    // 하드 모드: 레슨(스테이지·레전더리)에서만, 진행률 70% 지점부터
    const allowHard = cfg.mode === "stage" || cfg.mode === "legendary";
    const hardAt = allowHard && qs.length >= 6 ? Math.max(3, Math.ceil(qs.length * 0.72)) : qs.length;
    if (allowHard && qs.length >= 4) {
      const n = qs.length >= 7 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        let i = qs.length - 1 - k;
        if (i < 0) continue;
        if (qs[i].type === "speak" && k === 0) i -= 1;
        if (i < 1) continue;
        qs[i] = Object.assign(buildBubble(qs[i].card, []), { hard: true });
      }
      if (qs[qs.length - 1].type !== "speak") qs[qs.length - 1] = Object.assign(buildSpeak(qs[qs.length - 1].card), { hard: true });
      for (let i = hardAt; i < qs.length; i++) qs[i].hard = true;
    }
    S = {
      mode: cfg.mode, unit: cfg.unit, node: cfg.node, stage: cfg.stage || 0,
      questions: cfg.questions, queue: qs, idx: 0,
      correctFirst: 0, initial: cfg.questions.length, combo: 0, maxCombo: 0,
      hearts: cfg.noHearts ? null : pp().hearts, noHearts: !!cfg.noHearts,
      startedAt: Date.now(), finished: false, title: cfg.title || "",
      hardAt: allowHard && qs.length >= 6 ? hardAt : null, hardShown: false, speakXp: 0
    };
    cur = null;
    lessonShell(cfg.label);
    renderQuestion();
  }

  function updateProgress() {
    if (!S) return;
    const pct = Math.round((S.idx / S.queue.length) * 100);
    const bar = $("#lesson-progress");
    const hardZone = S.hardAt != null && S.idx >= S.hardAt;
    const comboOn = S.combo >= 5 || hardZone;
    if (bar) {
      bar.style.width = pct + "%";
      bar.classList.toggle("warn", S.hearts != null && S.hearts <= 2 && !comboOn);
      bar.classList.toggle("combo", comboOn);
    }
    const ct = $("#combo-tag");
    if (ct) {
      ct.textContent = "콤보 x" + S.combo;
      ct.classList.toggle("hidden", !comboOn);
    }
    const h = $("#lesson-hearts");
    if (h) h.textContent = S.hearts == null ? "∞" : S.hearts;
  }

  function setMain(label, disabled, cls) {
    const b = $("#lesson-main");
    if (!b) return;
    const hid = b.classList.contains("hidden");
    b.textContent = label;
    b.disabled = !!disabled;
    b.className = "btn btn-block " + (cls || "btn-green") + (hid ? " hidden" : "");
  }
  function setCheckEnabled(on) {
    if (S && S.finished) return;
    const b = $("#lesson-main");
    if (!b || b.dataset.mode === "continue") return;
    b.disabled = !on;
  }

  function renderHardIntro() {
    const body = $("#lesson-body");
    body.innerHTML = `<div class="hard-screen">
      <div class="hard-bubble">하드 모드에 도전할 준비가 됐어요!<br>시작해요오오오!</div>
      <div class="hard-char">${charSvg(myCharKind())}</div>
    </div>`;
    const fb = $("#feedback"); if (fb) fb.classList.add("hidden");
    const ex = $("#lesson-explain"); if (ex) ex.classList.add("hidden");
    const bar = $("#lesson-progress"); if (bar) bar.classList.add("combo");
    const b = $("#lesson-main");
    b.dataset.mode = "hard";
    setMain("계속하기", false, "btn-green");
    updateProgress();
    sfx("complete");
  }

  function renderQuestion() {
    if (S && S.hardAt != null && S.idx === S.hardAt && !S.hardShown) {
      S.hardShown = true;
      cur = null;
      renderHardIntro();
      return;
    }
    const q = S.queue[S.idx];
    if (!q) return finishSession();
    cur = {
      q, selected: null, answer: [], bank: q.type === "wordbank" ? q.bank.map((c) => ({ ...c, used: false })) : [],
      matched: new Set(), leftPick: null, rightPick: null, hadWrong: false, spoke: false, resolved: false, wrongShown: false, flashTries: 0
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
    else if (q.type === "image") renderImage(wrap, q);
    else if (q.type === "bubble") renderBubble(wrap, q);
    else if (q.type === "pattern") renderPattern(wrap, q);
    else if (q.type === "picfill") renderPicFill(wrap, q);
    else if (q.type === "flashcard") renderFlashcard(wrap, q);

    if (q.hard) wrap.insertAdjacentHTML("afterbegin", `<div class="hard-chip">🔥 하드 모드</div>`);

    const main = $("#lesson-main");
    main.dataset.mode = "check";
    setMain("확인", true, "btn-green");
    const foot = $("#lesson-foot");
    if (foot) foot.className = "lesson-foot";
    const ex = $("#lesson-explain");
    if (ex) ex.classList.add("hidden");
    updateProgress();
    if (q.type === "listen") setTimeout(() => speakText(q.card.en), 260);
    if (q.type === "image") setTimeout(() => speakText(q.answer), 260);
  }

  function renderListen(body, q) {
    body.innerHTML = `
      <div class="q-kicker">듣기</div>
      <div class="q-title">듣고 알맞은 뜻을 고르세요</div>
      <div class="speak-row">
        <button class="speaker" data-say="${esc(q.card.en)}" data-rate="1">🔊</button>
        <button class="speaker slow" data-say="${esc(q.card.en)}" data-rate="slow">🐢</button>
      </div>
      <div class="options">${q.options.map((o, i) => `<button class="option" data-opt="${esc(o)}"><span class="num">${i + 1}</span>${esc(o)}</button>`).join("")}</div>
      ${S.soundHintShown ? "" : `<div class="sound-hint">🔈 소리가 안 들리면 아이폰 무음 모드를 꺼 주세요</div>`}`;
    S.soundHintShown = true;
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

  /* 캐릭터 + 스피커 말풍선 (새 단어는 보라 점선 밑줄) */
  function dottedWords(en, focus) {
    const ws = String(en).split(" ");
    const f = focus == null ? focusWord(en) : focus;
    return ws.map((w, i) => `<span class="dw${i === f ? " kw" : ""}">${esc(w)}</span>`).join(" ");
  }
  function promptScene(q) {
    return `<div class="prompt-scene">
      <div class="prompt-char">${charSvg(myCharKind())}</div>
      <button class="prompt-bubble" id="prompt-say"><span class="pb-spk">🔊</span><span class="pb-text">${dottedWords(q.card.en, q.focus)}</span></button>
    </div>`;
  }

  function renderWordBank(body, q) {
    body.innerHTML = `
      <div class="q-badge">✨ 새로운 단어</div>
      <div class="q-title">다음 문장을 번역하세요</div>
      ${promptScene(q)}
      <div class="wb-lines">
        <div class="wb-line" id="wb-answer"></div>
        <div class="wb-line blank"></div>
      </div>
      <div class="wb-bank" id="wb-bank"></div>`;
    drawBank(body);
    const say = $("#prompt-say", body);
    if (say) say.addEventListener("click", () => speakText(q.card.en));
  }
  function drawBank(body) {
    const ans = $("#wb-answer", body), bank = $("#wb-bank", body);
    ans.innerHTML = cur.answer.length
      ? cur.answer.map((c, i) => `<button class="chip placed" data-ans="${i}">${esc(c.t)}</button>`).join("")
      : "";
    bank.innerHTML = cur.bank.map((c) => c.used
      ? `<span class="chip ghost" style="width:${Math.max(44, c.t.length * 15 + 16)}px" aria-hidden="true"></span>`
      : `<button class="chip" data-bank="${c.key}">${esc(c.t)}</button>`).join("");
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

  /* 2×2 그림 선택 */
  function renderImage(body, q) {
    body.innerHTML = `
      <div class="q-badge">✨ 새로운 단어</div>
      <div class="q-title">올바른 이미지를 선택하세요</div>
      <div class="word-prompt">
        <button class="speaker sm" aria-label="다시 듣기">🔊</button>
        <span class="dotted-word">${esc(q.answer)}</span>
      </div>
      <div class="img-grid">
        ${q.options.map((o) => `<button class="img-card" data-opt="${esc(o.en)}">
          <span class="img-art">${artHtml(o.art)}</span>
          <span class="img-label">${esc(o.ko)}</span>
        </button>`).join("")}
      </div>`;
    $(".speaker", body).addEventListener("click", () => speakText(q.answer));
    $$(".img-card", body).forEach((b) => b.addEventListener("click", () => {
      if (cur.resolved) return;
      cur.selected = b.dataset.opt;
      $$(".img-card", body).forEach((x) => x.classList.toggle("sel", x === b));
      sfx("tap"); setCheckEnabled(true);
    }));
  }

  /* 캐릭터 말풍선 번역 (한국어 → 영어) */
  function renderBubble(body, q) {
    const kind = myCharKind();
    body.innerHTML = `
      <div class="q-badge">✨ 새로운 단어</div>
      <div class="q-title">올바른 번역을 선택하세요</div>
      <div class="prompt-scene">
        <div class="prompt-char">${charSvg(kind)}</div>
        <div class="prompt-bubble quiet"><span class="pb-text ko">${esc(q.card.ko)}</span></div>
      </div>
      <div class="options">${q.options.map((o) => `<button class="option" data-opt="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
    $$(".option", body).forEach((b) => b.addEventListener("click", () => {
      if (cur.resolved) return;
      cur.selected = b.dataset.opt;
      $$(".option", body).forEach((x) => x.classList.toggle("sel", x === b));
      sfx("tap"); setCheckEnabled(true);
    }));
  }

  /* 3줄 빈칸 '새로운 패턴' */
  function renderPattern(body, q) {
    const pat = q.pattern;
    const rows = pat.rows.map((r, i) => `<div class="pat-row">
      <div class="pat-line">${esc(r.pre)}${r.kw ? `<b class="kw">${esc(r.kw)}</b>` : ""}${i === 2 ? `<span class="pat-blank" id="pat-blank">${cur.selected ? esc(cur.selected) : ""}</span>` : ""}${esc(r.post)}</div>
    </div>`).join("");
    body.innerHTML = `
      <div class="q-badge">✨ 새로운 패턴</div>
      <div class="q-title">빈칸에 알맞은 단어를 선택하세요</div>
      <div class="pat-card">${rows}</div>
      <div class="options">${q.options.map((o) => `<button class="option pat-opt" data-opt="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
    $$(".pat-opt", body).forEach((b) => b.addEventListener("click", () => {
      if (cur.resolved) return;
      cur.selected = b.dataset.opt;
      $$(".pat-opt", body).forEach((x) => x.classList.toggle("sel", x === b));
      const blank = $("#pat-blank", body);
      if (blank) blank.textContent = cur.selected;
      sfx("tap"); setCheckEnabled(true);
    }));
  }

  /* 그림 보고 문장 빈칸 완성 */
  function renderPicFill(body, q) {
    const it = q.pick;
    const words = it.before.split(" ");
    body.innerHTML = `
      <div class="q-title">문장을 완성하세요</div>
      <div class="pic-art">${artHtml(it.art)}</div>
      <div class="pf-sentence" id="pf-sentence">
        ${words.map((w) => `<span class="dw">${esc(w)}</span>`).join(" ")}
        <span class="pf-slot${cur.selected ? " filled" : ""}" id="pf-slot">${cur.selected ? esc(cur.selected) : ""}</span><span class="dw">${esc(it.after)}</span>
      </div>
      <div class="pf-bank" id="pf-bank">${picBankHtml(q)}</div>`;
    $$("#pf-bank [data-pf]").forEach((b) => b.addEventListener("click", () => {
      if (cur.resolved) return;
      cur.selected = b.dataset.pf;
      $("#pf-slot").textContent = cur.selected;
      $("#pf-slot").classList.add("filled");
      $("#pf-bank").innerHTML = picBankHtml(q);
      $$("#pf-bank [data-pf]").forEach((x) => x.addEventListener("click", () => {
        if (cur.resolved) return;
        cur.selected = x.dataset.pf;
        $("#pf-slot").textContent = cur.selected;
        $("#pf-bank").innerHTML = picBankHtml(q);
        sfx("tap");
      }));
      sfx("tap"); setCheckEnabled(true);
    }));
  }
  function picBankHtml(q) {
    return q.options.map((o) => cur.selected === o
      ? `<span class="chip ghost" style="width:${Math.max(52, o.length * 15 + 18)}px" aria-hidden="true"></span>`
      : `<button class="chip" data-pf="${esc(o)}">${esc(o)}</button>`).join("");
  }

  /* 플래시카드 단어 말하기 */
  function renderFlashcard(body, q) {
    body.innerHTML = `
      <div class="q-title flash-title">영어로 다음 단어를 말하세요</div>
      <div class="flash-deck">
        <div class="flash-card">
          <div class="flash-art">${artHtml(q.pick.art)}</div>
          <div class="flash-ko">${esc(q.card.ko)}</div>
        </div>
      </div>
      <div class="speak-status" id="speak-status">마이크를 누르고 영어로 말해 보세요</div>
      <div class="flash-actions">
        <button class="mic3d" id="mic-btn" aria-label="영어로 말하기">🎙️</button>
        <button class="flash-refresh" id="flash-refresh" aria-label="다른 단어">🔄</button>
      </div>`;
    const mb = $("#lesson-main"); if (mb) mb.classList.add("hidden");
    $("#mic-btn").onclick = () => startRecognition(q, body);
    $("#flash-refresh").onclick = () => {
      if (cur.resolved) return;
      cur.flashTries = (cur.flashTries || 0) + 1;
      if (cur.flashTries >= 2) {
        markSpoke("다음에 다시 말해 봐요");
        checkAnswer();
        return;
      }
      const next = buildFlash();
      q.pick = next.pick; q.card = next.card; q.answer = next.answer;
      sfx("tap");
      renderFlashcard(body, q);
      setCheckEnabled(false);
    };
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
    const kind = myCharKind();
    body.innerHTML = `
      <div class="q-title speak-title">${esc(charName(kind))}의 말을 듣고 따라하세요</div>
      <button class="prompt-bubble speak-bubble" id="speak-say">
        <span class="pb-spk">🔊</span><span class="pb-text">${dottedWords(q.card.en)}</span>
      </button>
      <div class="speak-char">${charSvg(kind)}</div>
      <div class="speak-mic-row">
        <button class="mic3d" id="mic-btn" aria-label="따라 말하기">🎙️</button>
        <div class="speak-status" id="speak-status">마이크를 누르고 따라 말해 보세요</div>
      </div>
      <button class="skip-link" id="speak-skip">지금 말할 수 없어요</button>`;
    $("#speak-say").addEventListener("click", () => speakText(q.card.en));
    $("#speak-skip").onclick = () => {
      if (cur.resolved) return;
      markSpoke("괜찮아요! 다음에 다시 해 봐요");
      checkAnswer();
    };
    $("#mic-btn").onclick = () => startRecognition(q, body);
    const mb2 = $("#lesson-main"); if (mb2) mb2.classList.add("hidden");
    setTimeout(() => speakText(q.card.en), 320);
  }
  function markSpeakSuccess() {
    const ch = $(".speak-char") || $(".flash-deck");
    if (ch && !$(".speak-badge")) {
      ch.insertAdjacentHTML("beforeend", `<div class="speak-badge"><b>완벽해요</b><span>+2 XP</span></div>`);
    }
    const bubble = $(".speak-bubble");
    if (bubble) bubble.classList.add("said");
    const mic = $("#mic-btn");
    if (mic) mic.classList.add("done");
  }
  function markSpoke(msg) {
    cur.spoke = true;
    const mb = $("#lesson-main"); if (mb) mb.classList.remove("hidden");
    const st = $("#speak-status");
    if (st) { st.className = "speak-status ok"; st.textContent = msg || "좋아요! 확인을 눌러 주세요"; }
    setCheckEnabled(true);
  }
  function startRecognition(q, body) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const st = $("#speak-status");
    const mic = $("#mic-btn");
    if (!SR) {
      if (st) { st.className = "speak-status err"; st.textContent = "이 브라우저는 마이크 인식이 안 돼요. ‘지금 말할 수 없어요’를 눌러 주세요."; }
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
      if (st) { st.className = "speak-status err"; st.textContent = "마이크를 쓸 수 없어요. ‘지금 말할 수 없어요’로 넘어가요."; }
    };
    rec.onend = () => {
      if (mic) mic.classList.remove("listening");
      if (!done && st && !cur.spoke) { st.className = "speak-status"; st.textContent = "다시 한 번 눌러 말해 보세요."; }
    };
    try { rec.start(); } catch (e) {
      if (mic) mic.classList.remove("listening");
      if (st) { st.className = "speak-status err"; st.textContent = "마이크를 쓸 수 없어요. ‘지금 말할 수 없어요’로 넘어가요."; }
    }
  }

  function onMain() {
    const b = $("#lesson-main");
    if (!b) return;
    if (b.dataset.mode === "hard") { renderQuestion(); return; }
    if (b.dataset.mode === "continue") { nextQuestion(); return; }
    checkAnswer();
  }

  function checkAnswer() {
    if (!cur || cur.resolved) return;
    const q = cur.q;
    let ok = false, correctText = "";
    if (q.type === "listen" || q.type === "reverse" || q.type === "fill" || q.type === "bubble" || q.type === "image" || q.type === "pattern") {
      ok = norm(cur.selected) === norm(q.answer);
      correctText = q.answer;
    } else if (q.type === "wordbank") {
      ok = norm(cur.answer.map((c) => c.t).join(" ")) === norm(q.answer);
      correctText = q.answer;
    } else if (q.type === "match") {
      ok = cur.matched.size === q.pairs.length;
      correctText = q.pairs.map((p) => p.en).join(" / ");
    } else if (q.type === "speak" || q.type === "flashcard") {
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
      if (q.type === "speak" || q.type === "flashcard") {
        const pr2 = pp();
        pr2.xp += 2; pr2.weeklyXp += 2; pr2.quests.xp = (pr2.quests.xp || 0) + 2;
        S.speakXp = (S.speakXp || 0) + 2;
        markSpeakSuccess();
        showFeedback(true, q, q.card.en, { title: "영어로 말했어요!", sub: q.card.ko });
      } else {
        showFeedback(true, q);
      }
      const isLast = S.idx >= S.queue.length - 1;
      const mb = $("#lesson-main"); if (mb) mb.classList.remove("hidden");
      setMain(isLast ? "레슨 마치기" : "계속하기", false, "btn-green");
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
      setMain(last ? "레슨 마치기" : "계속하기", false, "btn-red");
    }
    if (ok) {
      $$("#lesson-body .chip.placed").forEach((c) => c.classList.add("ok"));
      const slot = $("#pf-slot"); if (slot) slot.classList.add("ok");
      const pb = $(".speak-bubble"); if (pb) pb.classList.add("said");
    }
    save(); renderTop(); updateProgress();
    const main = $("#lesson-main");
    if (main) main.dataset.mode = "continue";
  }

  function showFeedback(ok, q, correctText, opts) {
    const fb = $("#feedback");
    if (!fb) return;
    const foot = $("#lesson-foot");
    fb.classList.remove("hidden");
    fb.className = "feedback " + (ok ? "good" : "bad");
    if (foot) foot.className = "lesson-foot " + (ok ? "good" : "bad");
    const praise = ["참 잘했어요!", "정답이에요!", "완벽해요!", "딱 맞았어요!", "최고야!"][Math.floor(Math.random() * 5)];
    if (ok) {
      const tt = (opts && opts.title) || praise;
      const ss = (opts && opts.sub) || (q.card.en + " · " + q.card.ko);
      fb.innerHTML = `<div class="f-ico">✓</div><div class="f-main"><div class="f-title">${esc(tt)}</div><div class="f-sub">${esc(ss)}</div></div>`;
    } else {
      fb.innerHTML = `<div class="f-ico">✕</div><div class="f-main"><div class="f-title">아쉬워요</div>
        <div class="f-sub">정답은 <b>${esc(correctText)}</b>${q.type === "match" ? "" : " — " + esc(q.card.ko)}</div>
        <div class="f-sub dim">이 문제는 레슨 마지막에 한 번 더 나와요.</div></div>`;
    }
    const ex = $("#lesson-explain");
    if (ex) ex.classList.remove("hidden");
  }

  /* 정답 해설 — 문법·발음 팁과 천천히 듣기 */
  const PRON_NOTES = [
    { re: /th/i, note: "th 소리는 혀끝을 윗니 사이에 살짝 내밀고 바람을 내보내요." },
    { re: /v/i, note: "v 소리는 윗니를 아랫입술에 살짝 대고 소리 내요. b 와는 다르게 바람이 새요." },
    { re: /r|l/i, note: "r 은 혀를 입천장에 붙이지 않고 말고, l 은 혀끝을 윗니 뒤에 붙여요." },
    { re: /w/i, note: "w 소리는 입술을 동그랗게 모으고 시작해요." },
    { re: /f/i, note: "f 소리는 윗니를 아랫입술에 대고 바람만 내보내요." }
  ];
  function genericTip(en) {
    if (/^(I am|I'm)\b/i.test(en)) return "I am 뒤에는 기분·상태를 나타내는 말이 와요. (I am happy / I am hungry)";
    if (/\bcan\b/i.test(en)) return "can 뒤에는 동사 원형이 와요. (I can swim)";
    if (/don't/i.test(en)) return "don't 는 do not 의 줄임말로 '~하지 않아요'예요.";
    if (/\bbecause\b/i.test(en)) return "because 뒤에 이유를 붙이면 문장이 길어져요.";
    if (/\b(it's|is it)\b/i.test(en)) return "It's 는 It is 의 줄임말이에요. 날씨·색깔을 말할 때 자주 써요.";
    if (/\?$/.test(en)) return "질문은 주어와 동사를 바꿔 말해요. (You are → Are you?)";
    return "영어는 [누가 + 무엇을 한다] 순서예요. 문장을 통째로 익히면 말이 빨라져요.";
  }
  function pronTip(en) {
    const hit = PRON_NOTES.find((x) => x.re.test(en));
    return hit ? hit.note : "";
  }
  function openExplain(q) {
    if (!q) return;
    const c = q.card || {};
    const en = c.en || "";
    const tip = (q.pattern && q.pattern.tip) || c.tip || genericTip(en);
    const pron = pronTip(en);
    openModal(`<h3>정답 해설</h3>
      <div class="ex-en">${esc(en)}</div>
      <div class="ex-ko">${esc(c.ko || "")}</div>
      <div class="ex-say">
        <button class="play" id="ex-play" aria-label="듣기">🔊</button>
        <button class="play slow" id="ex-slow" aria-label="천천히 듣기">🐢</button>
        <span>천천히 한 번 더 듣고 따라 말해 보세요</span>
      </div>
      <div class="ex-block"><b>문법</b><p>${esc(tip)}</p></div>
      ${pron ? `<div class="ex-block"><b>발음</b><p>${esc(pron)}</p></div>` : ""}
      <div class="sheet-actions"><button class="btn btn-ghost btn-block" data-close="1">닫기</button></div>`);
    $("#ex-play").onclick = () => speakText(en);
    $("#ex-slow").onclick = () => speakText(en, true);
    $("#modal-layer [data-close]").onclick = closeModal;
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
      xp = 25 + Math.min(10, S.maxCombo * 2) + (S.stage === 3 ? 5 : 0) + (acc === 100 ? 5 : 0);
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
    renderComplete({ xp: xp + (S.speakXp || 0), gems, acc, secs, gained: 0, newQuests: afterDone > beforeDone });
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
        reset: () => { localStorage.removeItem(STORE_KEY); location.reload(); },
        audio: () => ({ ctx: playCtx && playCtx.state, src: !!curSrc, voices: ("speechSynthesis" in window ? (window.speechSynthesis.getVoices() || []).length : -1) }),
        say: (t) => speakText(t),
        openParty: () => openParty(),
        openDaily: () => openDailyIntro(),
        openDailyList: () => openDailyTimeline(),
        party: () => ({ today: partyToday(), claimed: pp().party.claimed.slice(), worn: pp().party.worn }),
        daily: () => dailyState(pp()),
        demo: (type) => {
          const p = prof();
          const unit = p.units[0];
          const node = unit.lessons[0];
          const pool = unit.lessons.flatMap((l) => l.cards);
          let q;
          if (type === "image") q = buildImage();
          else if (type === "pattern") q = buildPattern();
          else if (type === "picfill") q = buildPicFill();
          else if (type === "flashcard") q = buildFlash();
          else if (type === "bubble") q = buildBubble(node.cards[0], pool);
          else if (type === "wordbank") q = buildWordBank(node.cards[1], pool);
          else if (type === "speak") q = buildSpeak(node.cards[0]);
          else q = buildListen(node.cards[0], pool);
          startSession({ mode: "practice", questions: [q], label: "미리보기 · " + type });
          return type;
        },
        speakSuccess: () => { if (cur) { markSpoke(); checkAnswer(); } },
        hardIntro: () => {
          const p = prof();
          const unit = p.units[0];
          const node = unit.lessons[0];
          const pool = unit.lessons.flatMap((l) => l.cards);
          const qs = makeQuestions(node.cards, pool, ["listen", "wordbank", "fill", "match", "listen", "speak"]);
          startSession({ mode: "stage", unit, node, stage: 1, questions: qs, label: "하드 모드" });
          S.hardShown = false; S.idx = S.hardAt || 4;
          renderQuestion();
        }
      };
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
