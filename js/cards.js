// 一张一张的练习卡：提问、○×、填空、强度分类。课程和复习共用。每张卡做完调用 done(对不对, {guess})。
import { $, $$, esc, D, quoteHtml, chip, hear, table, yr, srcText, citeName, isCase, isLec, isDoc } from "./ui.js?v=b2580c0070";
import { askBox } from "./ai.js?v=b2580c0070";
export const TRAP = { "範囲": "把定义或适用范围改宽、改窄", "例外": "抹掉例外，或把例外当成原则", "混同": "把别的制度的规则搬过来", "創作": "条文、判例里根本没有的规则", "強度": "把义务、努力义务、“可以”互换", "主体": "把“谁决定、对谁”换掉", "結論": "把判决的结论反过来说" };
export const comboText = (q, i) => q.comboT?.[i] || q.combo[i].join("・"); // 组合题选项的写法。R5-18 印的是「正しい・誤り」
const uniq = (a) => [...new Set(a)];
const nextBtn = (el, label, f) => { const d = document.createElement("div"); d.className = "next"; d.innerHTML = `<button class="go">${label}</button>`; el.append(d); $("button", d).onclick = f; };

export function pointHtml(p) {
  return `<h3>${esc(p.t)}</h3>
    <div class="zh">${esc(p.zh)}</div>${p.tbl ? table(p.tbl) : ""}
    <ul class="terms">${p.terms.map(([j, y, z]) => `<li><button data-say="${esc(j)}"><b lang="ja">${esc(j)}</b><br><small><span lang="ja">${esc(y)}</span>　${esc(z)}</small></button></li>`).join("")}</ul>
    ${p.q.length ? `<h4 class="oh">日文原文是这样写的</h4>${p.q.map((q, i) => quoteHtml(p.qc[i], q)).join("")}` : `<div class="row">${p.a.map((c) => chip(c)).join("")}</div>`}`;
}

export function recall(el, p, { full = true, label = "下一个" } = {}, done) {
  el.innerHTML = `<div class="fade">${full ? pointHtml(p) : `<p class="muted small">${esc(p.t)}</p>`}<div class="ai-host"></div>
    <div class="ask"><p class="muted small">先不看讲义，用自己的话说出来</p><p class="q">${esc(p.ask)}</p><button class="go line" data-show>想好了，看答案</button></div></div>`;
  if (full) askBox($(".ai-host", el), () => `【讲解】${p.t}\n${p.zh}\n\n${uniq(p.a.map(srcText)).join("\n\n")}`);
  $("[data-show]", el).onclick = (e) => {
    e.currentTarget.outerHTML = `<div class="ans fade">${esc(p.ans)}</div>${full ? "" : `<div class="row">${p.a.map((c) => chip(c, p.q)).join("")}</div>`}<div class="two"><button class="go line" data-r="0">没说出来</button><button class="go" data-r="1">说出来了</button></div>`;
    $$("[data-r]", el).forEach((b) => (b.onclick = () => done(b.dataset.r === "1", {})));
  };
}

export function judge(el, it, { label = "下一个" } = {}, done) {
  const q = D.exam.find((x) => x.id === it.src), ask = q.ask, big = q.big;
  const ctx = big ? q.ctx : "";
  el.innerHTML = `<div class="fade"><p class="muted small">${yr(q.y)}問${q.n}　${/\d/.test(it.lab) ? "肢" + it.lab : it.lab}</p>
    ${big ? `<details${it.lab === "1" || it.lab === "ア" ? " open" : ""}><summary>${esc(q.big)}</summary><div class="ctx" lang="ja">${esc(ctx)}${q.ref ? "\n\n" + esc(q.ref) : ""}</div></details>` : ""}
    ${ask ? `<p><b>${esc(ask[0])}</b><span class="muted">　○＝${esc(ask[1])}　×＝${esc(ask[2])}</span></p>` : ""}
    <p class="stmt" lang="ja">${esc(it.text)}</p><div>${hear(it.text)}</div>
    <div class="two ox"><button data-v="1">○<small>${ask ? esc(ask[1]) : "对"}</small></button><button data-v="0">×<small>${ask ? esc(ask[2]) : "错"}</small></button></div><div class="out"></div></div>`;
  $$(".ox button", el).forEach((b) => (b.onclick = () => {
    const pick = b.dataset.v === "1", ok = pick === it.ok; $$(".ox button", el).forEach((x) => { x.disabled = true; if ((x.dataset.v === "1") === it.ok) x.classList.add("right"); else if (x === b) x.classList.add("wrong"); });
    $(".out", el).innerHTML = `<div class="fade"><p class="verdict ${ok ? "ok" : "no"}">${ok ? "判断对了" : "判断错了"}，这一肢是 ${it.ok ? "○" : "×"}</p>
      <p>${esc(it.why)}</p>${it.trap ? `<p class="tag">陷阱：<b>${esc(it.trap)}</b>（${esc(TRAP[it.trap])}）</p>` : ""}
      ${it.cite.map((c, i) => quoteHtml(c, it.quote[i])).join("")}
      <p class="small muted">${q.official ? `官方正解：${q.combo ? `${q.ans}（${comboText(q, q.ans - 1)}）${q.wrong ? "（本题选不对的组合）" : ""}` : `肢${q.ans}${q.wrong ? "（本题选不对的一肢）" : ""}`}。理由是按下面的出处写的。` : q.free ? esc(q.free) : "R8 的官方正解还没公布，这里按下面的出处判断。"}</p>
      <div class="ai-host"></div>${ok ? `<label class="chk"><input type="checkbox"> 其实是猜的，明天再问我</label>` : `<p class="small muted">明天的复习会再出现一次。</p>`}</div>`;
    askBox($(".ai-host", el), () => `【真题选项】${it.text}\n【判断】${it.ok ? "○" : "×"}\n【理由】${it.why}\n\n${uniq(it.cite.map(srcText)).join("\n\n")}`);
    nextBtn($(".out", el), label, () => done(ok, { guess: !!$(".chk input", el)?.checked }));
    $(".verdict", el).scrollIntoView({ block: "nearest" });
  }));
}

// 填空：点词放进空格。parts = ["文字", {l: 显示名, a: 正解}, …]
const shuffle = (a, seed) => { let x = [...seed].reduce((n, c) => (n * 31 + c.codePointAt(0)) >>> 0, 7); const o = [...a]; for (let i = o.length - 1; i > 0; i--) { x = (x * 1664525 + 1013904223) >>> 0; const j = x % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
export function clozeOf(key) {
  if (key.startsWith("t:")) { const t = D.tashi.find((x) => x.id === key.slice(2)); return { head: `${yr(t.y)}問${t.n}　${t.n > 40 && t.n < 44 ? "多肢選択式" : "空欄の組合せ"}（真题）`, parts: t.body.split(/(⟦[アイウエオカⅠ-Ⅴ]⟧)/).filter(Boolean).map((x) => (x[0] === "⟦" ? { l: x[1], a: t.opts[t.ans[x[1]] - 1] } : x)), opts: t.opts, note: t.official ? (t.n > 40 && t.n < 44 ? "官方正解。每空 2 分，一题 8 分。" : "官方正解。考场上是从 5 组里选一组，这里拆开练。") : "官方正解还没公布，这里按条文和判决原文判断。" }; }
  const [n, i] = key.slice(2).split("-").map(Number), c = D.lessons[n - 1].cloze[i], ca = isCase(c.a); let k = 0;
  const parts = c.s.split(/(\[\[.+?\]\])/).filter(Boolean).map((x) => (x.startsWith("[[") ? { l: "アイウエ"[k++], a: x.slice(2, -2) } : x));
  return { head: `${isDoc(c.a) ? "原句填空" : ca ? "判决原句填空" : isLec(c.a) ? "讲义原句填空" : "条文填空"}　${citeName(c.a)}`, cite: c.a, parts, opts: shuffle(uniq([...parts.filter((x) => x.a).map((x) => x.a), ...c.d]), c.s), note: `${isDoc(c.a) ? "资料" : ca ? "判决" : isLec(c.a) ? "讲义" : "条文"}原句挖空，不是真题。` };
}
export function cloze(el, key, { label = "下一个" } = {}, done) {
  const C = clozeOf(key), ls = uniq(C.parts.filter((x) => x.a).map((x) => x.l)), ans = Object.fromEntries(C.parts.filter((x) => x.a).map((x) => [x.l, x.a])), val = {}; let cur = ls[0], shown = false;
  const reuse = new Set(Object.values(ans)).size < ls.length; // 真题里有同一个词填两格的
  const draw = () => {
    el.innerHTML = `<div><p class="muted small">${esc(C.head)}</p><p class="stmt" lang="ja">${C.parts.map((x) => (x.a ? `<button class="blank ${shown ? (val[x.l] === x.a ? "ok" : "no") : x.l === cur ? "cur" : ""}" data-b="${x.l}">${esc(val[x.l] || x.l)}</button>` : esc(x))).join("")}</p>
      ${shown ? "" : `<p class="small muted">点下面的词，放进「${esc(cur)}」。点错了就再点一次那个空格。${reuse ? "同一个词可以放进两格。" : ""}</p><div class="pool">${C.opts.map((o) => `<button lang="ja" data-o="${esc(o)}"${!reuse && Object.values(val).includes(o) ? " disabled" : ""}>${esc(o)}</button>`).join("")}</div><button class="go" data-ck${ls.every((l) => val[l]) ? "" : " disabled"}>对答案</button>`}<div class="out"></div></div>`;
    $$("[data-b]", el).forEach((b) => (b.onclick = () => { if (shown) return; cur = b.dataset.b; delete val[cur]; draw(); }));
    $$("[data-o]", el).forEach((b) => (b.onclick = () => { val[cur] = b.dataset.o; cur = ls.find((l) => !val[l]) || cur; draw(); }));
    const ck = $("[data-ck]", el); if (ck) ck.onclick = () => { shown = true; draw(); fin(); };
  };
  const fin = () => {
    const bad = ls.filter((l) => val[l] !== ans[l]), full = C.parts.map((x) => (x.a ? x.a : x)).join("");
    $(".out", el).innerHTML = `<div class="fade"><p class="verdict ${bad.length ? "no" : "ok"}">${bad.length ? `${ls.length} 个空错了 ${bad.length} 个` : "全对"}</p>${bad.map((l) => `<p>${l}：你填「<span class="ja">${esc(val[l])}</span>」，正确是「<b class="ja">${esc(ans[l])}</b>」</p>`).join("")}<div class="row">${C.cite ? chip(C.cite, [full]) : ""}${hear(full)}</div><p class="small muted">${esc(C.note)}</p></div>`;
    nextBtn($(".out", el), label, () => done(!bad.length, {}));
  };
  draw();
}

const KIND = [["義務", "法的义务"], ["努力", "努力义务"], ["可以", "可以做，由对方决定"]];
export function sort(el, [c, s, v], { label = "下一个" } = {}, done) {
  el.innerHTML = `<div class="fade"><p class="muted small">这一句是哪一种？</p><p class="stmt" lang="ja">${esc(s)}</p><div class="combo">${KIND.map(([k, z]) => `<button data-k="${k}">${z}</button>`).join("")}</div><div class="out"></div></div>`;
  $$("[data-k]", el).forEach((b) => (b.onclick = () => {
    const ok = b.dataset.k === v; $$("[data-k]", el).forEach((x) => (x.disabled = true)); b.classList.add("on");
    $(".out", el).innerHTML = `<div class="fade"><p class="verdict ${ok ? "ok" : "no"}">${ok ? "对了" : "不对"}，是${KIND.find((x) => x[0] === v)[1]}</p><div class="row">${chip(c, [s])}${hear(s)}</div></div>`; nextBtn($(".out", el), label, () => done(ok, {}));
  }));
}
export function flash(el, { t, q, a, extra = "" }, done) {
  el.innerHTML = `<div class="fade"><p class="muted small">${esc(t)}</p><div class="ask" style="border:0;margin-top:0"><p class="q ja" lang="ja">${esc(q)}</p><button class="go line" data-show>想好了，看答案</button></div></div>`;
  $("[data-show]", el).onclick = (e) => { e.currentTarget.outerHTML = `<div class="ans ja fade" lang="ja">${esc(a)}</div>${extra}<div class="two"><button class="go line" data-r="0">没说出来</button><button class="go" data-r="1">说出来了</button></div>`; $$("[data-r]", el).forEach((b) => (b.onclick = () => done(b.dataset.r === "1", {}))); };
}
// 阅读练习：排序、填空、插入。正解就是原文
export function reading(el, r, { label = "下一个" } = {}, done) {
  const ASK = { "並べ替え": "ア以下的句子，按原文顺序排列", "空欄": "放进空格的词，哪一组对", "挿入": "被抽掉的句子，原来在哪个位置" };
  el.innerHTML = `<div class="fade"><p class="muted small"><span class="ja">${esc(r.kind)}</span>　练习，不是真题</p>${r.take ? `<div class="ctx"><span class="small muted">被抽掉的句子</span><br><span lang="ja">${esc(r.take)}</span></div>` : ""}<p class="stmt" lang="ja">${esc(r.pre).replace(/［ [Ⅰ-Ⅴ] ］/g, (x) => `<span class="ib">${x}</span>`)}</p>${(r.items || []).map(([l, t]) => `<div class="opt"><span class="n">${l}</span><span lang="ja">${esc(t)}</span></div>`).join("")}${r.post ? `<p class="stmt" lang="ja">${esc(r.post)}</p>` : ""}
    <p><b>${ASK[r.kind]}？</b>${r.take ? `<br><span class="small muted" lang="ja">「${esc(r.take)}」</span>` : ""}</p>${r.kind === "挿入" ? `<div class="combo">${r.opts.map((o, i) => `<button data-v="${i + 1}">${o}</button>`).join("")}</div>` : r.opts.map((o, i) => `<button class="opt" data-v="${i + 1}"><span class="n">${i + 1}</span><span lang="ja">${o.split("　").map((x) => `<span class="ib">${esc(x)}</span>`).join("　")}</span></button>`).join("")}<div class="out"></div></div>`;
  $$("[data-v]", el).forEach((b) => (b.onclick = () => {
    const ok = +b.dataset.v === r.ans; $$("[data-v]", el).forEach((x) => (x.disabled = true)); b.classList.add("on");
    $(".out", el).innerHTML = `<div class="fade"><p class="verdict ${ok ? "ok" : "no"}">${ok ? "对了" : `不对，是 ${r.kind === "挿入" ? "" : r.ans + "　"}${esc(r.opts[r.ans - 1])}`}</p><p>${esc(r.why)}</p><ul class="clue">${r.clue.map(([q, z]) => `<li><span lang="ja">「${esc(q)}」</span>　${esc(z)}</li>`).join("")}</ul><details><summary>看原文这一段</summary><div class="ctx" lang="ja">${esc(r.full)}</div></details><div class="row">${chip(r.x, [r.full])}${hear(r.full)}</div>${ok ? "" : `<p class="small muted">明天的复习会再出现一次。</p>`}</div>`;
    nextBtn($(".out", el), label, () => done(ok, {})); $(".verdict", el).scrollIntoView({ block: "nearest" });
  }));
}
