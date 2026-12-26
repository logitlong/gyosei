// 記述：数要点 → 写关键词 → 写进 45 格 → 逐块对照。不打分。
import { $, $$, esc, D, nk, yr, src, srcId, citeName, hear, chip } from "./ui.js?v=791f8a7448";
import { S, draft, save, saveLocal, grade } from "./store.js?v=791f8a7448";
import { ai, compare, aiErr, aiHtml, askBox } from "./ai.js?v=791f8a7448";
export function kijW(id) { const k = D.kij.find((x) => x.id === id); return { ...k, official: true, key: "k:" + id, title: `${yr(k.y)}問${k.n}`, sub: k.th }; }
export function lesW(n) { const w = D.lessons[n - 1].write; return { id: "L" + n, key: "x:" + n, official: false, title: "改写练习（不是真题）", sub: w.a.map(citeName).join("・"), q: w.ask, models: [{ s: w.model, c: w.c }], pts: w.pts, laws: w.a.filter((c, i) => w.a.findIndex((x) => srcId(x) === srcId(c)) === i).map((c) => { const s = src(c); return s.a ? { law: s.law.name, t: s.a.t, c: s.c, x: s.x } : { law: "", t: s.t, c: "　" + s.c, x: s.x }; }) }; }
const len = (s) => [...s.replace(/\s/g, "")].length;

export function write(el, W, { label = "完成", onDone } = {}) {
  const d = (draft[W.id] ||= { kw: [], text: "", st: 0 }), labels = W.pts.length ? W.pts.map((p) => p[0]) : W.ask3, N = labels.length, last = S.w[W.id]?.at(-1);
  el.innerHTML = `<div class="fade"><p class="muted small">${esc(W.title)}${d.st >= 1 ? "　" + esc(W.sub) : ""}</p><p class="stmt" lang="ja" style="white-space:pre-line">${esc(W.q)}</p>
    ${W.ref ? `<details><summary>参照条文（题目附的）</summary><div class="ctx" lang="ja">${esc(W.ref)}</div></details>` : ""}<div class="row">${hear(W.q)}</div>
    ${last && !d.st ? `<p class="small muted">上次写过（${new Date(last.at).toLocaleDateString("zh-CN")}）：<span class="ja">${esc(last.text)}</span></p>` : ""}
    <section data-s="0" class="ask"><p class="q">题目一共问了几件事？</p><p class="small muted">考场上先做这一步。漏掉一件，那一块就空着。</p><div class="combo">${[2, 3, 4].map((n) => `<button data-n="${n}">${n} 件</button>`).join("")}</div><div class="o0"></div></section>
    <section data-s="1" class="ask" hidden><p class="q">每一块先写关键词</p><div class="kw">${labels.map((l, i) => `<label><b lang="ja">${esc(l)}</b><input type="text" id="kw-${esc(W.id)}-${i}" lang="ja" autocomplete="off" value="${esc(d.kw[i] || "")}"></label>`).join("")}</div><button class="go line" data-k>写进格子</button></section>
    <section data-s="2" class="ask" hidden><p class="q">连成一句，45 格以内</p>${W.head ? `<p class="ja">${esc(W.head)}<span class="small muted">（答题纸上已经印好，不占格）</span></p>` : ""}<div class="sheet45" aria-hidden="true"></div>
      <label for="tx-${esc(W.id)}" class="small muted">在这里输入（日文，句号和逗号也算一格）</label><textarea id="tx-${esc(W.id)}" rows="3" lang="ja">${esc(d.text)}</textarea>
      <div class="row"><span class="cnt num" role="status"></span><button class="act" data-join>把关键词接过来</button></div><button class="go" data-c>${W.models.length ? "对照答案" : "写好了，存起来"}</button></section>
    <section data-s="3" class="ask" hidden></section></div>`;
  const sec = (n) => $(`[data-s="${n}"]`, el), ta = $("textarea", sec(2)), keep = () => saveLocal();
  const show = (n) => { d.st = Math.max(d.st, n); for (let i = 1; i <= Math.min(2, d.st); i++) sec(i).hidden = false; keep(); };
  const count = (n) => { $(".o0", el).innerHTML = `<p>${n == null ? "" : n === N ? "对。" : `我拆成 ${N} 件，再看一遍题目最后一句。`}这一题拆成：${labels.map((l) => `<b class="ja">${esc(l)}</b>`).join("、")}。</p>${W.tip && W.pts.length ? `<p class="small muted">${esc(W.tip)}</p>` : ""}<p class="small muted">拆法是我按题目的问法和${W.official && W.models.length ? "官方正解例" : "条文、判决"}整理的。</p>`; $$("[data-n]", el).forEach((b) => { b.classList.toggle("on", +b.dataset.n === N); b.disabled = true; }); show(1); };
  $$("[data-n]", el).forEach((b) => (b.onclick = () => count(+b.dataset.n)));
  $$(".kw input", el).forEach((x, i) => (x.oninput = () => { d.kw[i] = x.value; keep(); }));
  const grid = () => { const c = [...ta.value.replace(/\s/g, "")], n = Math.max(45, Math.ceil(c.length / 15) * 15); $(".sheet45", el).innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i >= 45 ? "over" : ""}${i === c.length ? " cur" : ""}">${esc(c[i] || "")}</i>`).join(""); const k = $(".cnt", el); k.textContent = c.length > 45 ? `${c.length} 字，超了 ${c.length - 45} 格` : `${c.length} / 45 字`; k.classList.toggle("bad", c.length > 45); };
  $("[data-k]", el).onclick = () => { show(2); grid(); ta.focus(); };
  $(".sheet45", el).onclick = () => ta.focus();
  $("[data-join]", el).onclick = () => { ta.value += d.kw.filter(Boolean).join("、"); ta.dispatchEvent(new Event("input")); ta.focus(); };
  ta.oninput = () => { d.text = ta.value; grid(); keep(); };
  $("[data-c]", el).onclick = () => { if (!len(ta.value)) { ta.focus(); $(".cnt", el).textContent = "先写几个字再对照"; return; } result(); };

  function result() {
    const text = ta.value.replace(/\s/g, ""), rec = { at: Date.now(), text, hit: [] };
    const store = () => { S.w[W.id] = [...(S.w[W.id] || []).filter((x) => x.at !== rec.at), structuredClone(rec)].slice(-5); save(); };
    const box = sec(3); box.hidden = false; $("[data-c]", el).hidden = true; store();
    const laws = `<details><summary>${W.official ? "相关条文" : "依据"}</summary>${W.laws.map((l) => `<p class="small muted">${esc(l.law)} ${esc(l.t)}${esc(l.c || "")}</p><div class="art" lang="ja">${esc(l.x)}</div>`).join("")}${W.official ? `<p class="small muted">条文是我按题目找的，取自 e-Gov（经 shiho 的法条库）。</p>` : ""}</details>${W.hj ? `<p class="small muted">相关判例（写完再看）</p><div class="row">${W.hj.map((c) => chip(c)).join("")}</div>` : ""}`;
    const end = () => { delete draft[W.id]; save(); onDone?.(rec); };
    if (!W.models.length) { box.innerHTML = `<p class="q">已存好</p><p>R8 的官方正解例还没公布，所以这里不给对错。公布以后再来对照。</p>${laws}<div class="next"><button class="go">${label}</button></div>`; $(".go", box).onclick = end; return; }
    const t = nk((W.head || "") + text); rec.hit = W.pts.map(([, p]) => (t.includes(nk(p)) ? 1 : 0)); const auto = [...rec.hit];
    box.innerHTML = `<p class="q">${W.official ? "官方正解例" : "参考答案（按条文、判决压缩）"}</p>${W.models.map((m, i) => `<p class="model" lang="ja">${W.models.length > 1 ? `<span class="small muted">例${i + 1}　</span>` : ""}${W.head ? `<span class="muted">${esc(W.head)}</span>` : ""}${esc(m.s)}<span class="small muted num">（${m.c}字）</span></p>`).join("")}<div class="row">${hear((W.head || "") + W.models[0].s)}</div>
      <p class="q" style="margin-top:18px">你的答案，逐块看</p><p class="ja">${esc((W.head || "") + text)}<span class="small muted num">（${len(text)}字）</span></p>
      <div class="pts">${W.pts.map(([l, p], i) => `<div class="pt" data-p="${i}"><span class="small muted" lang="ja">${esc(l)}</span><div class="jw" lang="ja">${esc(p)}</div>${auto[i] ? `<p class="small muted">你的答案里有这几个字。</p>` : ""}<div class="aiout"></div><span class="seg"><button data-h="1">写到了</button><button data-h="0">没写到</button></span></div>`).join("")}</div>
      <div class="row"><button class="go line" data-ai hidden>让 AI 逐块对照</button></div><div class="extra"></div>
      <p class="small muted">这里不打分。${W.official ? "一题 20 分，但官方没有公布每一块给几分。" : "这是练习句，不是官方答案；意思对、关键词对就行。"}没写到的块，明天会再问你一次。</p>${laws}<div class="next"><button class="go">${label}</button></div>`;
    const paint = () => $$(".pt", box).forEach((x, i) => $$("[data-h]", x).forEach((b) => b.classList.toggle("on", +b.dataset.h === rec.hit[i])));
    paint(); $$(".pt", box).forEach((x, i) => $$("[data-h]", x).forEach((b) => (b.onclick = () => { rec.hit[i] = +b.dataset.h; paint(); store(); })));
    const btn = $("[data-ai]", box); ai().then((s) => { btn.hidden = !s; });
    btn.onclick = async () => {
      btn.disabled = true; btn.textContent = "对照中，可能要半分钟…";
      try { const r = await compare(W, text); r.points.forEach((p, i) => { $(`[data-p="${i}"] .aiout`, box).innerHTML = aiHtml(p); if (p.r) rec.hit[i] = p.r === "有" ? 1 : 0; }); $(".extra", box).innerHTML = r.extra.length ? `<p class="ai"><b>还要注意：</b>${r.extra.map(esc).join("<br>")}</p>` : ""; paint(); store(); btn.textContent = "再对照一次"; }
      catch (e) { $(".extra", box).innerHTML = `<p class="ai">${esc(aiErr(e))}</p>`; btn.textContent = "让 AI 逐块对照"; }
      btn.disabled = false;
    };
    $(".next .go", box).onclick = () => { rec.hit.forEach((h, i) => { const k = `${W.key}-${i}`; if (!h || S.r[k]) grade(k, !!h); }); store(); end(); };
    box.scrollIntoView({ block: "start" });
  }
  if (d.st >= 1) count(null); if (d.st >= 2) { show(2); } grid();
}
