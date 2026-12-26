// 小工具：转义、日期、朗读、条文弹层
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (day, n) => { const [y, m, d] = day.split("-").map(Number); return today(new Date(y, m - 1, d + n)); };
export const daysTo = (a, b) => { const p = (s) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((p(b) - p(a)) / 864e5); };
export const nk = (s) => String(s || "").normalize("NFKC").replace(/\s+/g, "");
export const D = {}; // 数据：exam, items, tashi, kij, blocks, lessons, law, cases
export const ymd = (d) => (d || "").replace(/-/g, "/"); // 视频的上传日期；只知道月份的原样写
export const yr = (y) => `R${y}（${2018 + y}）`;

// ---- 朗读：用浏览器自带的日语语音 ----
let voices = [];
const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
const loadV = () => { try { voices = synth?.getVoices() || []; } catch { voices = []; } };
loadV(); try { synth?.addEventListener?.("voiceschanged", loadV); } catch {}
let speaking = "";
export async function speak(text) {
  const t = String(text).replace(/[\[\]⟦⟧]/g, "").slice(0, 1800);
  const same = speaking === t; stopSpeak(); if (same) return; speaking = t; loadV();
  const v = voices.find((x) => /^ja/i.test(x.lang));
  const browser = () => new Promise((r) => { const u = new SpeechSynthesisUtterance(t); u.lang = "ja-JP"; u.rate = .92; if (v) u.voice = v; u.onend = u.onerror = r; synth.speak(u); });
  try {
    if (synth) await browser();
  } catch {} finally { if (speaking === t) speaking = ""; }
}
export function stopSpeak() { speaking = ""; try { synth?.cancel(); } catch {} }
export const hear = (t) => `<button class="act" data-say="${esc(t)}">听日语</button>`;

// ---- 出处：条文（"7条"＝行政手続法，"地方自治法234条2項"＝别的法律）和判例（"判:s56-1-27"），以及讲座笔记（"講24@24:56"）----
export const G = "行政手続法";
export const artKey = (c) => { const m = String(c).match(/^[^\d]*(\d+)条((?:の\d+)*)/); return m ? m[1] + m[2].replace(/の/g, "_") : ""; };
export const lawOf = (c) => String(c).match(/^[^\d]*/)[0] || G;
export const isCase = (c) => String(c).startsWith("判:"), isLec = (c) => String(c).startsWith("講"), isDoc = (c) => String(c).startsWith("文:");
// 全文在 text.json，后台最后读；要用时等它
let TP, textFrom; export const setText = (f) => { textFrom = f; };
export const needText = () => (TP ||= textFrom().then((t) => {
  for (const l of D.law) for (const a of l.arts) a.x ??= t[`${l.name}/${a.k}`];
  for (const h of D.cases) h.x ??= t["判:" + h.k]; for (const o of [...D.lec, ...D.texts]) o.x ??= t[o.k];
}).catch((e) => { TP = null; throw e; }));
export function src(c) {
  if (isDoc(c)) { const d = D.texts.find((x) => x.k === c); return d && { id: c, d, t: d.by, c: d.n, x: d.x }; }
  if (isLec(c)) { const l = D.lec.find((x) => x.k === c); return l && { id: c, l, t: `讲座笔记 ${l.s}第${l.n}讲`, c: l.c, x: l.x }; }
  if (isCase(c)) { const h = D.cases.find((x) => x.k === c.slice(2)); return h && { id: c, h, t: h.court, c: h.name, x: h.x }; }
  const law = D.law.find((l) => l.name === lawOf(c)), k = artKey(c), a = law?.arts.find((x) => x.k === k);
  return a && { id: `${law.name}/${k}`, law, a, t: (law.name === G ? "" : law.name) + a.t, c: a.c, x: a.x };
}
export const srcId = (c) => (isCase(c) || isLec(c) || isDoc(c) ? c : `${lawOf(c)}/${artKey(c)}`);
export const citeName = (c) => (isDoc(c) ? `${src(c)?.d.by}「${src(c)?.d.n}」` : isCase(c) ? src(c)?.h.court || c : isLec(c) ? `讲座笔记（${src(c)?.l.s || ""}第${c.match(/\d+/)[0]}讲）` : c);
export const srcText = (c) => { const s = src(c); return !s ? "" : s.d ? `【资料】${s.d.by}「${s.d.n}」\n${s.x}`.slice(0, 5000) : s.l ? `【讲座笔记】${s.l.s}第${s.l.n}讲 ${s.l.t}　${s.l.c}\n${s.l.x}` : s.h ? `【判例】${s.h.court}　${s.h.name}\n案情（中文概括）：${s.h.f}\n判决原文摘录：${s.h.x}`.slice(0, 5000) : `${s.law.name}${s.a.t}${s.a.c}\n${s.a.x}`.slice(0, 5000); };
export const hit = (text, quotes = []) => { let h = esc(text); for (const q of quotes) { const e = esc(q); if (e.length > 3) h = h.split(e).join(`<mark>${e}</mark>`); } return h; };
function waitText(cite, quotes, s) {
  const el = $("#sheet"), me = (el.dataset.w = cite + Date.now()), head = `<div class="cl"><h3 class="ja">${esc(s.a ? s.t + s.c : s.c)}</h3><button class="act" data-close>关闭</button></div>`, mine = () => el.open && el.dataset.w === me;
  el.innerHTML = head + `<p class="muted">正在读原文…</p>`; if (!el.open) el.showModal(); el.scrollTop = 0;
  needText().then(() => { if (mine()) openArt(cite, quotes); }, () => { if (!mine()) return; el.innerHTML = head + `<p>原文没读出来，可能是网络断了一下。</p><div class="row"><button class="act" data-again>再读一次</button></div>`; $("[data-again]", el).onclick = () => waitText(cite, quotes, s); });
}
export function openArt(cite, quotes = []) {
  const s = src(cite); if (!s) return;
  if (s.x === undefined) return waitText(cite, quotes, s);
  const n = D.items.filter((i) => i.cite.some((c) => srcId(c) === s.id)), ys = [...new Set(n.map((i) => +i.src[1]))].sort();
  const wd = s.d ? "这份资料" : s.l ? "这段讲义" : s.h ? "这个判例" : "这一条", el = $("#sheet"), cnt = n.length ? `真题里有 ${n.length} 个选项以${wd}判断（${ys.map((y) => "R" + y).join("、")}）。` : `已做成课的真题里，没有选项直接以${wd}判断。`;
  el.innerHTML = s.d ? `<div class="cl"><h3 class="ja">${esc(s.d.n)}</h3><button class="act" data-close>关闭</button></div>
    <p class="small muted ja" lang="ja">${esc(s.d.by)}</p><div class="art" lang="ja">${hit(s.x, quotes)}</div>
    <div class="row">${hear(quotes[0] || s.x)}<a class="act" href="${esc(s.d.u)}">看原文</a></div>
    <p class="small muted">${/aozora/.test(s.d.u) ? "著作权已过期的公版文章，取自青空文庫。" : cnt}${s.d.d ? `${esc(s.d.d)} 取得。` : ""}</p>`
  : s.l ? `<div class="cl"><h3 class="ja">${esc(s.l.c)}</h3><button class="act" data-close>关闭</button></div>
    <p class="small muted">司法試験予備試験的${esc(s.l.s)}讲座，第 ${s.l.n} 讲 ${esc(s.l.t)}</p><div class="art" lang="ja">${hit(s.x, quotes)}</div>
    <div class="row">${hear(quotes[0] || s.x)}</div>
    <p class="small muted">${cnt}日文是你司法学习站里整理的笔记，不是条文，也不是判决。</p>`
  : s.h ? `<div class="cl"><h3 class="ja">${esc(s.h.name)}</h3><button class="act" data-close>关闭</button></div>
    <p class="small muted ja" lang="ja">${esc(s.h.full)}</p><div class="zh">${esc(s.h.f)}</div>
    <div class="art" lang="ja">${hit(s.x, quotes)}</div>
    <div class="row">${hear(quotes[0] || s.x)}${s.h.u ? `<a class="act" href="${esc(s.h.u)}">${esc(s.h.ul || "裁判所网站的全文")}</a>` : ""}</div>
    <p class="small muted">${cnt}日文是判决原文的摘录，「……」是省略；中文案情是我概括的。</p>`
  : `<div class="cl"><h3 class="ja">${esc(s.t)}${esc(s.c)}</h3><button class="act" data-close>关闭</button></div>
    <div class="art" lang="ja">${hit(s.x, quotes)}</div>
    <div class="row">${hear(s.x)}<a class="act" href="${esc(s.law.url)}">e-Gov 原文</a></div>
    <p class="small muted">${cnt}条文取自 e-Gov（${esc(s.law.fetched)}）。</p>`;
  delete el.dataset.w; if (!el.open) el.showModal(); el.scrollTop = 0;
  $("mark", el)?.scrollIntoView({ block: "center" });
}
export const chip = (c, q = []) => `<button class="act" data-art="${esc(c)}" data-q="${esc(JSON.stringify(q))}">${esc(citeName(c))}</button>`;
export const quoteHtml = (cite, q) => `<blockquote class="quote"><p lang="ja">${esc(q)}</p><div class="src">${chip(cite, [q])}${hear(q)}</div></blockquote>`;
export const table = (rows) => `<table><thead><tr>${rows[0].map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-say],[data-art],[data-close]"); if (!b) { if (e.target.id === "sheet") e.target.close(); return; }
  if (b.dataset.say) speak(b.dataset.say);
  else if (b.dataset.art) openArt(b.dataset.art, JSON.parse(b.dataset.q || "[]"));
  else { stopSpeak(); $("#sheet").close(); }
});
