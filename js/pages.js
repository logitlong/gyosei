// 今天・课・复习・真题・記述・条文・考点
import { $, $$, esc, D, G, today, addDays, daysTo, yr, openArt, artKey, src, srcId, citeName, isCase, isLec, isDoc, stopSpeak, chip } from "./ui.js?v=b862fcad48";
import { S, save, lesOf, lesMs, answer, grade, dueAll, dueToday, revDone, revCount, dayMin, CAP, status, cloud } from "./store.js?v=b862fcad48";
import { recall, judge, cloze, sort, flash, reading, TRAP, comboText } from "./cards.js?v=b862fcad48";
import { write, kijW, lesW } from "./write.js?v=b862fcad48";
import { route, secList, secOf, seen, whole, crumb, stageOf, frame } from "./path.js?v=b862fcad48";
export const EXAM_DAY = "2027-11-14";
const app = () => $("#app");
export const go = (h) => { if (location.hash === "#" + h) dispatchEvent(new HashChangeEvent("hashchange")); else location.hash = h; };
const readOf = (id) => D.lessons.flatMap((l) => l.read || []).find((r) => r.id === id);
export const top = () => scrollTo(0, 0), blk = (n) => D.blocks.find((b) => n >= b.from && n <= b.to), inB = (b) => D.lessons.filter((l) => blk(l.n) === b);
export const done = (n) => !!S.les[n]?.done, cur = () => D.lessons.find((l) => !done(l.n));

// ---------- 今天该做什么 ----------
const ready = (q) => q.les.every(done);
const exLeft = () => D.exam.filter((q) => ready(q) && !(S.q[q.id] || []).length);
const exToday = () => Object.values(S.q).flat().filter((x) => today(new Date(x.at)) === today()).length;
function plan() {
  const L = cur(), rv = dueToday(), sun = new Date().getDay() === 0, ex = exLeft(), out = [];
  if (!seen("start")) out.push({ k: "start", t: "先看全貌", s: "这个考试考什么、按什么顺序学、法条怎么读", h: "start", todo: true });
  if (rv.length || revDone()) out.push({ k: "review", t: "复习", s: rv.length ? `还有 ${rv.length} 条${dueAll().length > rv.length ? `（每天最多 ${CAP} 条，多的顺延）` : ""}` : `今天做了 ${revDone()} 条`, h: "review", todo: rv.length > 0 });
  if ((sun || !L) && (ex.length || exToday())) { const need = Math.max(0, Math.min(ex.length, 3 - exToday())); out.push({ k: "exam", t: "整题真题", s: need ? `还有 ${need} 题，按考试的样子做` : `今天做了 ${exToday()} 题`, h: ex[0] ? "q-" + ex[0].id.toLowerCase() : "exam", todo: need > 0 }); }
  const td = D.lessons.filter((l) => S.les[l.n]?.done === today());
  if (td.length) out.push({ k: "les", t: `第 ${td.at(-1).n} 课 ${td.at(-1).t}`, s: "今天学完了", h: `lesson-${td.at(-1).n}`, todo: false });
  const sm = D.blocks.find((b) => whole(b) && !seen("sum:" + b.id)); if (sm) out.push({ k: "sum", t: `收拢：${sm.zh}`, s: "这一章的课学完了。不看书，把整章说一遍", h: "sum-" + sm.id, todo: true });
  if (L && blk(L.n).from === L.n && !seen("in:" + blk(L.n).id) && !S.les[L.n]?.step && !S.les[L.n]?.i) out.push({ k: "in", t: `新的一章：${blk(L.n).zh}`, s: blk(L.n).path.ask, h: "ch-" + blk(L.n).id, todo: !td.length, more: !!td.length });
  if (L) { const p = S.les[L.n]; out.push({ k: "les", t: `第 ${L.n} 课 ${L.t}`, s: p?.t ? `上次停在：${blk(L.n).step[p.step]} 第 ${p.i + 1} 个` : secOf(L.n).g.t + "　" + L.ja, h: `lesson-${L.n}`, todo: !td.length, more: !!td.length }); }
  return out;
}
export const goNext = () => { const n = plan().find((x) => x.todo); go(n ? n.h : "today"); };
const srcOf = (L) => [...new Set([...L.items.map((i) => i.split("-").slice(0, 2).join("-")), ...(L.tashi || []).filter((x) => !/-4[123]$/.test(x))])];
function pace() {
  const t = today(), B = blk(cur()?.n || D.lessons.length), fin = D.lessons.filter((l) => done(l.n) && lesMs(l.n) > 60), left = inB(B).filter((l) => !done(l.n)).length;
  const first = Object.keys(S.days).sort()[0], n = first ? Math.min(14, daysTo(first, t)) : 0, act = Array.from({ length: n }, (_, i) => dayMin(addDays(t, -1 - i))), on = act.filter((x) => x >= 5).length;
  if (!left) return "做好的课都学完了。";
  if (fin.length < 3 || on < 3) return `学完日期先不预测：要有 3 课的用时和 3 天的记录才算得准（现在 ${fin.length} 课、${on} 天）。`;
  const per = fin.map((l) => lesMs(l.n) / 60).sort((a, b) => a - b)[fin.length >> 1], avg = act.reduce((a, b) => a + b, 0) / n, days = Math.ceil((per * left) / Math.max(avg, .5));
  return `最近 ${n} 天平均每天 ${Math.round(avg)} 分钟，你一课大约 ${Math.round(per)} 分钟。照这个速度，「${B.zh}」约在 ${addDays(t, days).replaceAll("-", "/")} 学完。`;
}
export const row = (L) => {
  const p = S.les[L.n], a = L.items.map((i) => S.ans[i]).filter(Boolean), qs = srcOf(L), ta = (L.tashi || []).filter((x) => /-4[123]$/.test(x)).length, k = L.kid ? `記述 ${L.kid.length} 题` : "";
  return `<li><a href="#lesson-${L.n}"><span class="muted num">${L.n}</span><span class="t">${esc(L.t)}</span><span class="st ${p?.done ? "ok" : p?.t ? "now" : ""}">${p?.done ? `✓ ○×对 ${a.filter((x) => x.f).length}/${a.length || 0}`.replace(/ ○×对 0\/0/, "") : p?.t ? `第 ${p.step + 1} 步` : ""}</span><span class="s"><span class="ja">${esc(L.ja)}</span>　${qs.length || ta || k ? [qs.length ? `真题 ${qs.length} 题有它` : "", ta ? `多肢 ${ta} 题` : "", k].filter(Boolean).join("、") : esc(L.none || "")}</span></a></li>`;
};
export function vToday() {
  const P = plan(), next = P.find((x) => x.todo), d = daysTo(today(), EXAM_DAY), m = Math.round(dayMin(today())), B = blk(cur()?.n || D.lessons.length), nd = D.lessons.filter((l) => done(l.n)).length;
  app().innerHTML = `<div class="day"><h1>今天</h1><span class="muted small num">${d > 0 ? `离考试约 ${d} 天（按 2027/11/14 推算，官方未公布）` : ""}</span></div>
    <button class="go" data-go>${next ? "▶ 开始今天" : "今天的做完了"}</button>
    <ol class="plan">${P.map((x) => `<li><span class="${x.todo || x.more ? "muted" : "d"}">${x.todo || x.more ? "○" : "✓"}</span><span><b>${esc(x.t)}</b><br><span class="small muted">${esc(x.s)}</span></span><a class="act" href="#${x.h}">${x.todo ? "去做" : x.more ? "接着学" : "再看"}</a></li>`).join("")}</ol>
    <p class="small muted">今天学了 ${m} 分钟。${esc(pace())}</p>
    <h2>你在这里：${esc(stageOf(B).name)} › ${esc(B.zh)}</h2><p>${esc(B.path.ask)}　<a href="#ch-${B.id}">看这一章的路线图</a></p>${secList(B)}
    <h2>全部路线</h2><p class="small muted">六段，${D.lessons.length} 课${nd ? `，学完 ${nd} 课` : ""}。从上往下学。<a href="#start">先看全貌</a></p>${route()}`;
  $("[data-go]").onclick = () => (next ? goNext() : go("exam")); $("[data-go]").disabled = !next && !exLeft().length; if (!next && exLeft().length) $("[data-go]").textContent = "今天的做完了。还想练，做整题真题";
}

// ---------- 课 ----------
const seq = (L, s) => s === 0 ? L.pts.map((p, i) => ["p", i]) : s === 1 ? (L.sort ? L.sort.map((x, i) => ["s", i]) : [...L.items.map((i) => ["j", i]), ...(L.read || []).map((r) => ["r", r.id])]) : s === 2 ? [...(L.tashi || []).map((t) => ["t", t]), ...L.cloze.map((c, i) => ["c", i])] : [...(L.kid || []).map((k) => ["k", k]), ...(L.write ? [["x", L.n]] : [])];
export function vLesson(n, step, idx) {
  const L = D.lessons[n - 1]; if (!L) return go("today"); const R = lesOf(n), STEP = blk(n).step;
  const has = [0, 1, 2, 3].filter((x) => seq(L, x).length), s = has.find((x) => x >= (step ?? R.step ?? 0)) ?? 0, nx = has[has.indexOf(s) + 1], Q = seq(L, s), /* 没有选项的课跳过那一步 */ i = Math.min(idx ?? (s === R.step ? R.i : 0), Q.length - 1), [k, v] = Q[i];
  if (R.step !== s || R.i !== i || !R.t) { Object.assign(R, { step: s, i, t: Date.now() }); save(); }
  app().innerHTML = `${s || i ? `<p class="lh">第 ${n} 课　${esc(L.t)}</p>` : `${crumb(n)}<p class="small muted" style="margin:0">第 ${n} 课</p><h1>${esc(L.t)}</h1><p class="small muted"><span class="ja">${esc(L.ja)}</span>${L.arts ? "　" + esc(L.arts) : ""}</p>`}
    <div class="steps">${has.map((j, x) => `<button data-st="${j}" class="${j === s ? "on" : ""} ${(R.seen || []).includes(j) ? "ok" : ""}">${x + 1} ${STEP[j]}</button>`).join("")}</div>
    <div class="bar"><span class="num">${i + 1} / ${Q.length}</span>${i ? `<button data-back>上一个</button>` : ""}</div>${s || i ? "" : `<p class="lead">${esc(L.b)}</p>`}<div id="card"></div>`;
  $$("[data-st]").forEach((b) => (b.onclick = () => { vLesson(n, +b.dataset.st, 0); top(); }));
  if (i) $("[data-back]").onclick = () => { vLesson(n, s, i - 1); top(); };
  const el = $("#card"), lastQ = i === Q.length - 1, label = !lastQ ? "下一个" : nx ? `进入第 ${has.indexOf(nx) + 1} 步：${STEP[nx]}` : "学完这一课";
  const fwd = () => { stopSpeak(); if (!lastQ) vLesson(n, s, i + 1); else { const N = lesOf(n); /* 重新取：同步会换掉旧对象 */ N.seen = [...new Set([...(N.seen || []), s])].sort(); if (nx) vLesson(n, nx, 0); else { N.done ||= today(); N.t = Date.now(); save(); vDone(n); } } top(); };
  const rate = (key, ok, o) => { grade(key, ok, o); save(); fwd(); };
  if (k === "p") recall(el, L.pts[v], {}, (ok) => rate(`p:${n}-${v}`, ok, { start: 2 }));
  if (k === "j") judge(el, D.items.find((x) => x.id === v), { label }, (ok, o) => { answer(v, ok); rate("j:" + v, ok, o); });
  if (k === "r") reading(el, readOf(v), { label }, (ok) => rate("r:" + v, ok));
  if (k === "s") sort(el, L.sort[v], { label }, (ok) => rate(`s:${n}-${v}`, ok));
  if (k === "c") cloze(el, `c:${n}-${v}`, { label }, (ok) => rate(`c:${n}-${v}`, ok));
  if (k === "t") cloze(el, "t:" + v, { label }, (ok) => rate("t:" + v, ok));
  if (k === "k") write(el, kijW(v), { label, onDone: fwd });
  if (k === "x") write(el, lesW(v), { label, onDone: fwd });
}
function vDone(n) {
  const L = D.lessons[n - 1], a = L.items.map((i) => [i, S.ans[i]]).filter((x) => x[1]), bad = a.filter((x) => !x[1].f), miss = Object.entries(S.r).filter(([k, r]) => r.due === addDays(today(), 1) && r.b === 0).length;
  const tr = {}; bad.forEach(([i]) => { const t = D.items.find((x) => x.id === i).trap; if (t) tr[t] = (tr[t] || 0) + 1; });
  const { b, g, i: gi } = secOf(n), nl = D.lessons[n], end = whole(b) && !seen("sum:" + b.id), nb = nl && blk(nl.n) !== b, ns = nl && !nb && n === g.to ? b.path.g[gi + 1] : null;
  app().innerHTML = `${crumb(n)}<h1>第 ${n} 课学完了</h1><details class="take"><summary>这一课用一句话说，是什么？想好了点开</summary><p class="big">${esc(L.k)}</p></details>
    <p>${n === g.to ? `「${esc(g.t)}」这一节完了。` : `「${esc(g.t)}」这一节，还有 ${g.to - n} 课。`}${end ? "这一章的课也全部学完了，接下来把整章收拢。" : ns ? `下一节是「${esc(ns.t)}」：${esc(ns.s)}。` : ""}</p>${nl && !nb && !end ? `<p><b>接下来</b>　${esc(nl.b)}</p>` : ""}${a.length ? `<p>逐肢判断第一次就对：<b class="num">${a.length - bad.length} / ${a.length}</b></p>` : ""}${Object.keys(tr).length ? `<p>判断错的肢，陷阱是：${Object.entries(tr).sort((x, y) => y[1] - x[1]).map(([t, c]) => `<b>${esc(t)}</b> ${c} 个（${esc(TRAP[t])}）`).join("；")}。</p>` : ""}
    <p>明天的复习里有 ${miss} 条，是今天没说出来、答错或猜的。</p><p class="small muted">这一课用了约 ${Math.max(1, Math.round(lesMs(n) / 60))} 分钟。</p>
    <div class="next"><button class="go" data-a>${end ? "收拢这一章" : "回到今天"}</button></div>${!end && cur() ? `<p><button class="act" data-b>还有精神，接着学第 ${cur().n} 课</button></p>` : ""}`;
  $("[data-a]").onclick = () => go(end ? "sum-" + b.id : "today"); if ($("[data-b]")) $("[data-b]").onclick = () => { const c = cur(), B = blk(c.n); go(B.from === c.n && !seen("in:" + B.id) ? "ch-" + B.id : "lesson-" + c.n); };
}

// ---------- 复习 ----------
// 复习按章归拢：先说整章的框架，再按课的顺序过细节
const lesNo = (key) => { const k = key[0], v = key.slice(2), [a, b] = v.split("-"); return k === "m" ? D.blocks.find((x) => x.id === a)?.from - 1 + b / 100 : k === "j" ? D.items.find((x) => x.id === v)?.lesson : k === "t" ? D.lessons.find((l) => (l.tashi || []).includes(v))?.n : k === "k" ? D.kij.find((x) => x.id === v.replace(/-\d$/, ""))?.les : k === "r" ? D.lessons.find((l) => (l.read || []).some((r) => r.id === v))?.n : +a; };
export function vReview() {
  const Q = dueToday().map((k) => [lesNo(k) || 0, k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  if (!Q.length) { app().innerHTML = `<h1>复习做完了</h1><p>${revDone() ? `今天复习了 ${revDone()} 条。` : "今天没有到期的。"}${dueAll().length ? `还有 ${dueAll().length} 条顺延到明天。` : ""}</p><div class="next"><button class="go">下一件</button></div>`; $(".go").onclick = goNext; return; }
  const key = Q[0], [k, v] = [key[0], key.slice(2)];
  const at = Math.ceil(lesNo(key) || 1), wh = k === "m" ? D.blocks.find((x) => x.id === v.split("-")[0]) : null;
  app().innerHTML = `<h1>复习</h1><div class="bar"><span>还有 ${Q.length} 条</span></div>${wh ? `<p class="crumb"><a href="#ch-${wh.id}">${esc(stageOf(wh).name)} › ${esc(wh.zh)}</a></p>` : `${crumb(at)}<p class="small muted" style="margin:0 0 6px">第 ${at} 课　${esc(D.lessons[at - 1].t)}</p>`}<div id="card"></div>`; const el = $("#card");
  const f = (ok, o = {}) => { if (k === "j") answer(v, ok); grade(key, ok, o); revCount(); save(); stopSpeak(); vReview(); top(); }, skip = () => { delete S.r[key]; save(); vReview(); };
  const [a, b] = v.split("-");
  if (k === "m") return wh?.path.g[b - 1] || b === "0" ? frame(el, a, +b, "", f) : skip();
  if (k === "p") { const p = D.lessons[a - 1]?.pts[b]; return p ? recall(el, p, { full: false }, f) : skip(); }
  if (k === "j") { const it = D.items.find((x) => x.id === v); return it ? judge(el, it, {}, f) : skip(); }
  if (k === "c" || k === "t") { try { return cloze(el, key, {}, f); } catch { return skip(); } }
  if (k === "r") { const x = readOf(v); return x ? reading(el, x, {}, f) : skip(); }
  if (k === "s") { const x = D.lessons[a - 1]?.sort?.[b]; return x ? sort(el, x, {}, f) : skip(); }
  if (k === "x") { const w = D.lessons[a - 1]?.write; return w?.pts[b] ? flash(el, { t: `改写练习　${w.a.map(citeName).join("・")}`, q: `${w.ask}\n→ ${w.pts[b][0]}`, a: w.pts[b][1] }, f) : skip(); }
  if (k === "k") { const m = v.match(/^(R\d-\d+)-(\d)$/), w = m && kijW(m[1]); return w?.pts[m[2]] ? flash(el, { t: `${w.title}　${w.th}`, q: `${w.q}\n→ ${w.pts[m[2]][0]}`, a: w.pts[m[2]][1] }, f) : skip(); }
  skip();
}

// ---------- 真题 ----------
const stat = (id) => { const h = S.q[id]; return h?.length ? (h.at(-1).ok ? `<span class="st" style="color:var(--ok)">✓ 对</span>` : `<span class="st" style="color:var(--accent)">错过</span>`) : ""; };
export function vExam(id) {
  const now = D.blocks.find((b) => b.id === id) || blk(cur()?.n || D.lessons.length);
  app().innerHTML = `<h1>真题</h1><p class="small muted">R2–R8，按考试的 5 选 1 做。建议学完对应的课再做。R8 的官方正解还没公布，按条文和判例判断。</p>
    ${D.blocks.map((b) => { const Q = D.exam.filter((q) => q.b === b.id), nd = Q.filter((q) => S.q[q.id]?.length).length; return !Q.length && !b.hold ? "" : `<details class="blk"${b === now ? " open" : ""}><summary><h2><span class="ja">${esc(b.name)}</span></h2><span class="small muted">${Q.length} 题${nd ? `，做过 ${nd}` : ""}</span></summary>${b.hold ? `<p class="small muted">${esc(b.hold)}</p>` : ""}${[8, 7, 6, 5, 4, 3, 2].map((y) => { const q = Q.filter((x) => x.y === y); return q.length ? `<h3>${yr(y)}</h3><ul class="qs">${q.map((x) => `<li><a href="#q-${x.id.toLowerCase()}"><span class="num">問${x.n}</span><span><span class="ja">${esc(x.topic)}</span><br><span class="small muted">第 ${x.les.join("、")} 课</span></span>${stat(x.id)}</a></li>`).join("")}</ul>` : ""; }).join("")}</details>`; }).join("")}`;
}
export function vQ(id) {
  const q = D.exam.find((x) => x.id.toLowerCase() === id); if (!q) return go("exam"); const its = q.items.map((i) => D.items.find((x) => x.id === i)), t0 = Date.now(); let pick = 0;
  app().innerHTML = `<p class="small muted"><a class="act" href="#exam">真题</a>　${yr(q.y)}問${q.n}</p><p class="stmt" lang="ja" style="white-space:pre-line">${esc(q.stem)}</p>${q.ref ? `<details><summary>参考条文（题目附的）</summary><div class="ctx" lang="ja">${esc(q.ref)}</div></details>` : ""}
    <div>${its.map((it) => `<${q.combo ? "div" : "button"} class="opt" data-o="${it.lab}"><span class="n">${it.lab}</span><span lang="ja">${esc(it.text)}</span></${q.combo ? "div" : "button"}>`).join("")}</div>
    ${q.combo ? `<div class="combo">${q.combo.map((c, i) => `<button data-o="${i + 1}">${i + 1}　${comboText(q, i)}</button>`).join("")}</div>` : ""}${q.rows ? q.rows.map((c, i) => `<button class="opt" data-o="${i + 1}"><span class="n">${i + 1}</span><span lang="ja">${c.map((x, j) => `<span class="ib">${(q.ls || "アイウエオカ")[j]} ${esc(x)}</span>`).join("　")}</span></button>`).join("") : ""}<div class="next"><button class="go" data-ok disabled>${q.wrong ? q.combo ? "这题选不对的组合" : "这题选不对的那一肢" : "选一个"}</button></div><div id="res"></div>`;
  const B = $$("button[data-o]"), ok = $("[data-ok]");
  B.forEach((b) => (b.onclick = () => { pick = +b.dataset.o; B.forEach((x) => x.classList.toggle("on", x === b)); ok.disabled = false; ok.textContent = `选 ${pick}，对答案`; }));
  ok.onclick = () => {
    const right = q.any ? q.any.includes(pick) : pick === q.ans; B.forEach((b) => (b.disabled = true)); ok.parentElement.remove();
    S.q[q.id] = [...(S.q[q.id] || []), { at: Date.now(), pick, ok: right ? 1 : 0, sec: Math.min(3600, Math.round((Date.now() - t0) / 1000)) }].slice(-5);
    const cnt = q.count, chosen = q.combo ? q.combo[pick - 1] : [String(pick)], ans = q.combo ? q.combo[q.ans - 1] : (q.any || [q.ans]).map(String), its2 = q.any && !right ? its.filter((i) => i.lab === String(pick)) : its;
    if (!right && !cnt) its2.filter((i) => chosen.includes(i.lab) !== ans.includes(i.lab)).forEach((i) => grade("j:" + i.id, false)); save();
    $("#res").innerHTML = `<p class="verdict ${right ? "ok" : "no"}">${right ? "对了" : `不对，${q.any ? `按判例 ${q.any.join("、")} 都对` : `正解是 ${q.ans}`}${q.combo ? `（${comboText(q, q.ans - 1)}）` : ""}`}</p><p class="small muted">${q.free ? esc(q.free) : q.official ? "正解来自官方。" : `官方正解未公布，这是按${blk(q.les[0]).src.replaceAll("・", "和")}判断的。`}${right || q.rows ? "" : cnt ? "这题只问个数，看看下面哪一肢和你想的不一样。" : "判断错的肢明天复习。"}</p>${q.rows ? `<div class="res"><p>${esc(q.why)}</p><div class="row">${q.cite.map((c) => chip(c)).join("")}</div></div>` : ""}
      ${its.map((i) => `<div class="res"><p class="h">${i.lab}　${i.ok ? "○" : "×"}${i.trap ? `<span class="tag">　陷阱：${esc(i.trap)}</span>` : ""}</p><p>${esc(i.why)}</p><div class="row">${i.cite.map((c, j) => chip(c, [i.quote[j]])).join("")}</div></div>`).join("")}<div class="next"><button class="go">下一件</button></div>`;
    $("#res .go").onclick = goNext; $("#res").scrollIntoView({ block: "start" });
  };
}

// ---------- 記述 ----------
export function vWrite() {
  const row = (k) => { const h = S.w[k.id]?.at(-1); return `<li><a href="#w-${k.id.toLowerCase()}"><span class="num">R${k.y} 問${k.n}</span><span>${esc(k.th)}${k.les ? `<br><span class="small muted">第 ${k.les} 课会练到</span>` : ""}</span><span class="small muted">${h ? (k.pts.length ? `${h.hit.filter(Boolean).length}/${k.pts.length} 块` : "写过") : ""}</span></a></li>`; };
  app().innerHTML = `<h1>記述工坊</h1><p>每年 3 题 60 分：问44 行政法，问45・46 民法。练法固定四步：数清题目问了几件事 → 写关键词 → 写进 45 格 → 和官方正解例逐块对照。</p>
    <h2>行政法（问44）</h2><ul class="qs">${D.kij.filter((k) => k.n === 44).reverse().map(row).join("")}</ul>
    <h2>民法（问45・46）</h2><ul class="qs">${D.kij.filter((k) => k.n > 44).reverse().map(row).join("")}</ul><p class="small muted">正解例来自官方网站。R8 的还没公布。</p>`;
}
export function vW(id) { const k = D.kij.find((x) => x.id.toLowerCase() === id); if (!k) return go("write"); app().innerHTML = `<p class="small muted"><a class="act" href="#write">記述工坊</a></p><div id="card"></div>`; write($("#card"), kijW(k.id), { label: "回到記述工坊", onDone: () => { go("write"); top(); } }); }

// ---------- 条文・判例 ----------
const BIGL = 12; // 用到这么多条以上的法律单独列一栏
export function vLaw(k) {
  const cnt = {}; D.items.forEach((i) => new Set(i.cite.map(srcId)).forEach((a) => (cnt[a] = (cnt[a] || 0) + 1)));
  const main = D.law.find((l) => l.name === G), heads = Object.fromEntries(main.toc.filter((t) => t.lv === 2).map((t) => [t.a, t.t])), other = D.law.filter((l) => l !== main);
  const no = (k) => k.replace("_", "条の").replace(/_/g, "の") + (k.includes("_") ? "" : "条"), li = (cite, a, b, n) => `<li><button data-art="${esc(cite)}"><span class="ja">${esc(a)}</span><span class="ja">${esc(b)}</span><span class="num ${n ? "" : "muted"}">${n || ""}</span></button></li>`;
  const arts = (l) => l.arts.map((a) => `${l === main && heads[a.k] ? `<li><h3 class="ja">${esc(heads[a.k])}</h3></li>` : ""}${li((l === main ? "" : l.name) + no(a.k), a.t, (a.c || "").replace(/[（）]/g, "") || (l === main ? "処分等の求め" : (a.s || a.x.replace(/\s+/g, "").slice(0, 22)) + "…"), cnt[`${l.name}/${a.k}`])}`).join("");
  app().innerHTML = `<h1>条文和判例</h1><p class="small muted">右边的数字，是真题里以它判断的选项个数。</p>
    <details class="blk"${k || !D.cases.length ? " open" : ""}><summary><h2 class="ja">行政手続法</h2><span class="small muted">全 46 条加枝番</span></summary><p class="small muted">取自 <a href="${esc(main.url)}">e-Gov</a>（${esc(main.fetched)}）。</p><ul class="lawl">${arts(main)}</ul></details>
    ${D.cases.length ? `<details class="blk"${k ? "" : " open"}><summary><h2>判例</h2><span class="small muted">${D.cases.length} 个，只收课里用到的</span></summary><ul class="lawl case">${[...D.cases].sort((a, b) => (cnt["判:" + b.k] || 0) - (cnt["判:" + a.k] || 0)).map((h) => li("判:" + h.k, h.name, h.court, cnt["判:" + h.k])).join("")}</ul></details>` : ""}
    ${other.filter((l) => l.arts.length >= BIGL).map((l) => `<details class="blk"><summary><h2 class="ja">${esc(l.name)}</h2><span class="small muted">${l.arts.length} 条，只收用到的</span></summary><p class="small muted">全文在 <a href="${esc(l.url)}">e-Gov</a>。</p><ul class="lawl">${arts(l)}</ul></details>`).join("")}
    ${other.length ? `<details class="blk"><summary><h2>别的法律</h2><span class="small muted">${other.filter((l) => l.arts.length < BIGL).length} 部，只收用到的条</span></summary>${other.filter((l) => l.arts.length < BIGL).map((l) => `<h3 class="ja"><a href="${esc(l.url)}">${esc(l.name)}</a></h3><ul class="lawl">${arts(l)}</ul>`).join("")}<p class="small muted">点法律名可以看 e-Gov 全文。</p></details>` : ""}`;
  if (k) openArt(no(k.replace(/-/g, "_")));
}

// ---------- 考点 ----------
export const SUBJ = [["行政法", 112, "问8–26、42・43（多肢）、44（記述）"], ["民法", 76, "问27–35、45・46（記述）"], ["基礎知識", 56, "问47–60。这里不到 24 分，直接不合格"], ["憲法", 28, "问3–7、41（多肢）"], ["商法・会社法", 20, "问36–40"], ["基礎法学", 8, "问1–2"]];
export function vMap() {
  const now = blk(cur()?.n || D.lessons.length), Y = [2, 3, 4, 5, 6, 7, 8], of = (b) => D.items.filter((i) => blk(i.lesson) === b);
  const rowsOf = (b) => { const c = {}; of(b).forEach((i) => new Set(i.cite.map(srcId)).forEach((a) => { (c[a] ||= { n: 0, y: {}, c: i.cite.find((x) => srcId(x) === a) }).n++; c[a].y[+i.src[1]] = (c[a].y[+i.src[1]] || 0) + 1; })); return Object.values(c).sort((a, b) => Object.keys(b.y).length - Object.keys(a.y).length || b.n - a.n); };
  const label = (c, b) => { const x = src(c); return isDoc(c) ? `<b class="ja">${esc(x.c)}</b><br><span class="ja small muted">${esc(x.t)}</span>` : isLec(c) ? `<b>老师讲义</b><br><span class="ja small muted">${esc(x.c)}</span>` : isCase(c) ? `<b class="ja">${esc(x.h.name)}</b><br><span class="ja small muted">${esc(x.h.court)}</span>` : `<b>${b && b.name !== G && x.law.name === G ? G : ""}${esc(x.t.replace(/^第/, "").replace(/第(?=\d)/, ""))}</b> <span class="ja small muted">${esc((x.c || (x.law.name === G ? "処分等の求め" : "")).replace(/[（）]/g, ""))}</span>`; };
  const mx = (R, h, b) => `<table class="mx"><thead><tr><th>${h}</th>${Y.map((y) => `<th>R${y}</th>`).join("")}<th>计</th></tr></thead><tbody>${R.map((v) => `<tr><td><button data-art="${esc(v.c)}">${label(v.c, b)}</button></td>${Y.map((y) => (v.y[y] ? `<td class="num">${v.y[y]}</td>` : `<td class="z">·</td>`)).join("")}<td class="tot num">${v.n}</td></tr>`).join("")}</tbody></table>`;
  const X = D.items.filter((i) => !i.ok), tr = Object.keys(TRAP).map((t) => [t, X.filter((i) => i.trap === t)]).filter((x) => x[1].length).sort((a, b) => b[1].length - a[1].length), mt = tr[0][1].length;
  app().innerHTML = `<h1>考点到底在哪</h1><p><a class="go line" href="#toc">看全科目目录（19 章，照 2027 年版教材）</a></p><p>满分 300，合格要 180。行政法和民法合起来 188 分，所以先学这两科。</p>
    ${SUBJ.map(([s, p, w]) => `<div class="hb ${p > 70 ? "hot" : ""}"><span class="ja">${s}</span><span class="b"><i style="width:${(p / 112) * 100}%"></i></span><span class="v num">${p} 分</span><span class="x">${w}</span></div>`).join("")}
    <p class="small muted">另外两条最低线：法令等科目 244 分里至少 122 分，基礎知識 56 分里至少 24 分。</p>
    ${D.blocks.filter((b) => of(b).length).map((b) => { const R = rowsOf(b), top = R.slice(0, 12), h = b.src; return `<details class="blk"${b === now ? " open" : ""}><summary><h2><span class="ja">${esc(b.name)}</span></h2><span class="small muted">${esc(b.ask)}</span></summary><p>${D.exam.filter((q) => q.b === b.id).length} 题拆成 ${of(b).length} 个选项。下面是“靠哪${h === "条文" ? "一条" : "个判例或条文"}判断对错”的次数，出现年数多的排前面。</p>${mx(top, h, b)}${R.length > 12 ? `<details><summary>其余 ${R.length - 12} 个</summary>${mx(R.slice(12), h, b)}</details>` : ""}</details>`; }).join("")}
    <h2>错误选项是怎么造出来的</h2><p>${D.items.length} 个选项里有 ${X.length} 个是错的，我把手法归成${"零一二三四五六七八九"[tr.length]}种。</p>
    ${tr.map(([t, L], i) => `<div class="hb ${i < 2 ? "hot" : ""}"><span class="ja"><b>${t}</b></span><span class="b"><i style="width:${(L.length / mt) * 100}%"></i></span><span class="v num">${L.length} 个</span><span class="x">${esc(TRAP[t])}</span></div><details><summary>看 ${Math.min(3, L.length)} 个例子</summary>${L.slice(0, 3).map((i) => `<div class="res"><p class="small muted">${yr(+i.src[1])}問${i.src.split("-")[1]}　${/\d/.test(i.lab) ? "肢" + i.lab : i.lab}</p><p class="ja" lang="ja">${esc(i.text)}</p><p>${esc(i.why)}</p></div>`).join("")}</details>`).join("")}
    <h2>記述式 7 年考了什么</h2><table><thead><tr><th></th><th>问44</th><th>问45</th><th>问46</th></tr></thead><tbody>${[8, 7, 6, 5, 4, 3, 2].map((y) => `<tr><td class="num">R${y}</td>${[44, 45, 46].map((n) => { const k = D.kij.find((x) => x.y === y && x.n === n); return `<td><a href="#w-${k.id.toLowerCase()}">${esc(k.th.replace(/^.*?：/, ""))}</a></td>`; }).join("")}</tr>`).join("")}</tbody></table>
    <p class="small muted">题目和正解来自行政書士試験研究センター。“靠哪一条判断”“陷阱种类”“記述主题”是我归的类，不是官方分类。这里只统计了已经做成课的部分，别的科目等做到那一块再统计。</p>`;
}
// ---------- 全科目目录 ----------
export function vToc() {
  const { syl, books } = D.syl, yrs = (q) => { const c = {}; q.forEach((x) => (c[x[1]] = (c[x[1]] || 0) + 1)); return Object.keys(c).sort().map((y) => `R${y}${c[y] > 1 ? "×" + c[y] : ""}`).join(" "); }, mx = Math.max(...syl.map((c) => c.avg)), ST = { done: syl.every((c) => c.st === "done") ? "" : "已做成课", next: "下一块" };
  app().innerHTML = `<p class="small muted"><a class="act" href="#map">考点</a></p><h1>全科目目录</h1><p>章的分法照 2027 年版教材。顺序是我排的：先学分多的行政法和民法，后面要用到的概念先学。分数是 R2–R8 平均每年出的分。点开能看每一节考过几次。</p>
    <div class="toc">${syl.map((c) => `<details><summary><span class="num muted">${c.o}</span><span class="tt"><b class="ja" lang="ja">${esc(c.ch)}</b>${c.st ? `<em class="${c.st}">${ST[c.st]}</em>` : ""}<br><span class="small muted">${esc(c.zh)}</span></span><span class="num av">${c.avg} 分</span><span class="b"><i style="width:${(c.avg / mx) * 100}%"></i></span></summary>
      <table><tbody>${c.t.map((t) => `<tr><td><span class="ja" lang="ja">${esc(t.ja)}</span>${t.zh ? `<br><span class="small muted" style="font-weight:400">${esc(t.zh)}</span>` : ""}</td><td class="num small">${t.q.length ? `<b>${t.q.length} 题</b><br><span class="muted">${c.ch === "文章理解" ? "每年 3 题" : yrs(t.q)}</span>` : `<span class="muted">0 题</span>`}</td></tr>`).join("")}</tbody></table>
      <p class="small muted">教材篇幅：みんなが欲しかった！${c.a} 节（全 88），スッキリ ${c.b} 个 CASE（全 274）。${c.from ? "基礎知識从 R6 换了出题范围，平均分只算 R6–R8。" : ""}${c.st === "done" ? `${esc(D.blocks.find((b) => (b.ch || b.name) === c.ch)?.hold || "")} <a href="#today">去学</a>` : ""}</p></details>`).join("")}</div>
    <h2>参考了哪几本</h2>${books.map((b) => `<div class="res"><p class="h" lang="ja"><a href="${esc(b.u)}">${esc(b.n)}</a></p><p class="small muted">${esc(b.pub)}　${esc(b.d)}${b.p ? `　${b.p} 页` : ""}${b.yen ? `　含税 ${b.yen.toLocaleString("en-US")} 円` : ""}<br>${b.ord ? `顺序：<span lang="ja">${esc(b.ord)}</span><br>` : ""}${esc(b.toc)}</p></div>`).join("")}
    <p class="small muted">只参考了出版社公开的目录，没有用书里的正文。小节是我按真题归的类，一题跨几个主题时放进占比最大的那个。官方 PDF 没有收录 12 题（每年的问1，以及 R2 问5、R3 问7、R5 问6・56、R8 问7），没有算进去，所以憲法和基礎法学的分数略低于实际。</p>`;
}
const syncSay = () => { const c = cloud.status; return !status.local ? "这个浏览器不让存数据，关掉页面进度会丢。" : c.state === "error" ? `没同步上：${esc(c.error)} 进度先存在这台设备，下次再合并。` : cloud.token() ? "进度存在这台设备，也同步到你的 GitHub，换设备接得上。" : "进度只存在这台设备的浏览器里。填一次令牌，几台设备就能同步。"; };
export const footHtml = () => `<p>${syncSay()}</p><p class="row"><a class="act" href="#set">同步和 AI 设置</a><a class="act mac" href="http://localhost:4100">学习地图</a></p><p>试题的著作权属于行政書士試験研究センター，这个页面只供自己学习，请不要公开分享。</p>`;
