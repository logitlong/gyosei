// 过去问：总览、分科、随机练习、模考、错题本；复习；記述
import { $, $$, esc, D, today, addDays, yr, chip, stopSpeak, citeName } from "./ui.js?v=b2580c0070";
import { S, save, answer, grade, dueAll, dueToday, revDone, revCount } from "./store.js?v=b2580c0070";
import { recall, judge, cloze, sort, flash, reading, comboText } from "./cards.js?v=b2580c0070";
import { write, kijW } from "./write.js?v=b2580c0070";
import { blk, byId, stageOf, chNo, has, go, top, goNext, lesNo, wrongQ, wrongI, exLeft, done, EXAM_DAY } from "./model.js?v=b2580c0070";
import { frame } from "./path.js?v=b2580c0070";
import { itemOf, readOf } from "./lesson.js?v=b2580c0070";
const app = () => $("#app"), hist = (q) => S.q[q.id] || [], pc = (a, b) => (b ? Math.round((a / b) * 100) + "%" : "—");
const stQ = (s) => D.exam.filter((q) => s.ids.includes(q.b)), stI = (s) => D.items.filter((i) => s.ids.includes(blk(i.lesson).id));
const shuffle = (a) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const Y = [8, 7, 6, 5, 4, 3, 2], qName = (q) => `${yr(q.y)}問${q.n}`;

// ---------- 总览和分科 ----------
const pick = { s: "all", y: new Set(), n: "std" };
const pool = () => D.exam.filter((q) => (pick.s === "all" || stageOf(byId(q.b)).id === pick.s) && (!pick.y.size || pick.y.has(q.y)));
const stdN = () => Math.round((pick.s === "all" ? D.exam : stQ(D.stages.find((s) => s.id === pick.s))).length / 7);
function draw(n) { // 混合时，各科的题数照本试的比例抽；同一科尽量每年都有
  const P = pool(); if (n >= P.length) return P.sort((a, b) => b.y - a.y || a.n - b.n).map((q) => q.id);
  const by = {}; shuffle(P).forEach((q) => (by[stageOf(byId(q.b)).id] ||= []).push(q)); const out = [], G = Object.values(by).map((v) => ({ v, w: (v.length / P.length) * n })); G.forEach((g) => { g.k = Math.floor(g.w); }); G.sort((a, b) => b.w - b.k - (a.w - a.k)); let left = n - G.reduce((a, g) => a + g.k, 0); for (const g of G) if (left-- > 0) g.k++;
  for (const g of G) { const c = {}; for (let i = 0; i < g.k; i++) { g.v.sort((a, b) => (c[a.y] || 0) - (c[b.y] || 0)); const q = g.v.shift(); c[q.y] = (c[q.y] || 0) + 1; out.push(q); } } return out.sort((a, b) => a.n - b.n || a.y - b.y).map((q) => q.id);
}
function builder(fixed) {
  const el = $("#mk"), N = stdN(), all = pool().length, n = pick.n === "std" ? Math.min(N, all) : pick.n === "all" ? all : Math.min(+pick.n, all);
  el.innerHTML = `<div class="row"><h2 style="margin:0">模考・按年份做</h2><span class="sp"></span></div><p class="small muted">模考交卷前不显示对错；当练习做，每题马上看解析。</p>
    <div class="fld">${fixed ? "" : `<b>科目</b><div class="pills"><button class="pill${pick.s === "all" ? " on" : ""}" data-s="all">全科混合</button>${D.stages.map((s) => `<button class="pill${pick.s === s.id ? " on" : ""}" data-s="${s.id}">${esc(s.name)}</button>`).join("")}</div>`}
    <b>年份</b><div class="pills"><button class="pill${pick.y.size ? "" : " on"}" data-y="0">全部年份</button>${Y.map((y) => `<button class="pill${pick.y.has(y) ? " on" : ""}" data-y="${y}">${yr(y)}</button>`).join("")}</div>
    <b>题数</b><div><span class="seg">${[["std", `本试题数 ${N}`], [10, 10], [20, 20], [30, 30], ["all", `全部 ${all}`]].map(([k, t]) => `<button data-n="${k}" class="${String(pick.n) === String(k) ? "on" : ""}">${t}</button>`).join("")}</span></div></div>
    <p class="small muted">从 ${all} 题里抽 ${n} 题，限时 ${n * 3} 分钟（本试 60 题 180 分钟，平均每题 3 分钟）。这里是 5 选 1 的题，多肢選択在课里，記述在「記述」页。</p><div class="row"><button class="btn pri" data-m>开始模考 ${n} 题</button><button class="btn" data-p>当练习做</button></div>`;
  $$("[data-s]", el).forEach((b) => (b.onclick = () => { pick.s = b.dataset.s; builder(fixed); })); $$("[data-n]", el).forEach((b) => (b.onclick = () => { pick.n = b.dataset.n; builder(fixed); }));
  $$("[data-y]", el).forEach((b) => (b.onclick = () => { const y = +b.dataset.y; if (!y) pick.y.clear(); else pick.y.has(y) ? pick.y.delete(y) : pick.y.add(y); builder(fixed); }));
  const name = `${pick.s === "all" ? "全科" : D.stages.find((s) => s.id === pick.s).name}${pick.y.size ? "　" + [...pick.y].sort().map((y) => "R" + y).join("・") : ""}`;
  $("[data-m]", el).onclick = () => start(draw(n), "模考　" + name, { mock: true }); $("[data-p]", el).onclick = () => start(draw(n), "练习　" + name);
}
export function vExam(id) {
  if (id === "today") { const x = exLeft().slice(0, 3).map((q) => q.id); return x.length ? start(x, "今天的整题真题") : go("exam"); }
  const b = byId(id); if (b) { const Q = D.exam.filter((q) => q.b === id); return Q.length ? start(Q.sort((x, y) => hist(x).length - hist(y).length || y.y - x.y).map((q) => q.id), `${b.zh}　整章真题`) : go("exam"); }
  const s = D.stages.find((x) => x.id === id), all = Object.values(S.q).flat(), W = wrongQ().length + wrongI().length; if (s) return vBook(s); pick.s = "all";
  app().innerHTML = `<h1>过去问</h1><p class="small muted">R2–R8 七年的官方真题。本试 60 题 180 分钟，满分 300，180 分合格。R8 的官方正解还没公布，按条文和判例判断。</p>
    <div class="stats"><div><b>${D.exam.length}<small> 题</small></b><span>5 选 1，拆成 ${D.items.length} 个选项</span></div><div><b>${all.length}</b><span>做过几次</span></div><div><b>${pc(all.filter((x) => x.ok).length, all.length)}</b><span>正确率</span></div><div><b>${W}</b><span>错题本</span></div></div>
    <div class="kb">${D.stages.map((s) => { const Q = stQ(s), h = Q.flatMap(hist); return `<a class="${s.id}" href="#exam-${s.id}"><b class="ja">${esc(s.name)}</b><p>题库 <b>${Q.length}</b> 题，选项 <b>${stI(s).length}</b> 个</p><p class="small muted">${h.length ? `做了 ${h.length} 次，正确率 ${pc(h.filter((x) => x.ok).length, h.length)}` : "还没做过"}</p></a>`; }).join("")}</div>
    <section class="card" id="mk"></section>
    <div class="grid2 eq"><section class="card"><h2>错题本</h2><p>${W ? `还有 ${W} 个没做对过来。` : "现在没有错题。"}</p><p class="small muted">答错的题和选项自动进来，再做对就移出去。答错的选项还会按 1、3、7、16、35 天的间隔出现在复习里。</p><a class="btn" href="#wrong">打开错题本</a></section>
    <section class="card"><h2>模考记录</h2>${mocks()}</section></div>`; builder(false);
}
const mocks = () => { const M = Object.values(S.mock).sort((a, b) => b.t - a.t).slice(0, 6); return M.length ? `<ul class="list">${M.map((m) => `<li><span class="row" style="padding:9px 0"><span class="k small muted">${today(new Date(m.t)).slice(5)}</span><span class="t" style="flex:1">${esc(m.name)}</span><b class="num">${m.ok}/${m.n}</b><span class="small muted">${Math.round(m.sec / 60)} 分钟</span></span></li>`).join("")}</ul>` : `<p class="empty">还没做过模考。</p>`; };
function vBook(s) {
  pick.s = s.id; const Q = stQ(s), I = stI(s), h = Q.flatMap(hist), dn = I.filter((i) => S.ans[i.id]), okI = dn.filter((i) => S.ans[i.id].last), old = Q.filter((q) => !hist(q).length), rd = I.filter((i) => done(i.lesson));
  const dot = (q) => { const x = hist(q).at(-1); return `<i class="st" style="${x ? `background:var(--${x.ok ? "good" : "bad"});border-color:transparent` : ""}"></i>`; };
  app().innerHTML = `<div class="${s.id}"><div class="crumbs"><span><a href="#exam">过去问</a> › ${esc(s.name)}</span></div><h1 class="ja">${esc(s.name)}</h1>
    <div class="stats"><div><b>${Q.length - old.length}<small> / ${Q.length}</small></b><span>5 选 1 做过</span></div><div><b>${pc(h.filter((x) => x.ok).length, h.length)}</b><span>5 选 1 正确率</span></div><div><b>${dn.length}<small> / ${I.length}</small></b><span>选项 ○× 做过</span></div><div><b>${pc(okI.length, dn.length)}</b><span>○× 最近一次对的</span></div></div>
    <section class="card"><h2>开始练习</h2><div class="row"><button class="btn pri" data-r="q">随机 10 题（5 选 1）</button><button class="btn pri" data-r="i">随机 20 肢（○×）</button><button class="btn" data-r="n"${old.length ? "" : " disabled"}>没做过的 10 题</button><button class="btn" data-r="l"${rd.length ? "" : " disabled"}>只出学过的课 20 肢</button></div></section><section class="card" id="mk"></section>
    ${s.ids.map((id) => { const b = byId(id), q = Q.filter((x) => x.b === id); return q.length ? `<details class="card"${s.ids.length === 1 || b === blk(D.lessons.find((l) => !done(l.n))?.n || 1) ? " open" : ""}><summary><b>第 ${chNo(b)} 章　${esc(b.zh)}</b><span class="sp"></span><span class="small muted">${q.length} 题，做过 ${q.filter((x) => hist(x).length).length}</span></summary>${b.hold ? `<p class="small muted">${esc(b.hold)}</p>` : ""}<div class="row"><a class="btn" href="#exam-${id}">连着做这一章</a></div><ul class="list">${q.sort((x, y) => y.y - x.y || x.n - y.n).map((x) => `<li><a href="#q-${x.id.toLowerCase()}">${dot(x)}<span class="k num">R${x.y} 問${x.n}</span><span class="t ja">${esc(x.topic)}</span><span class="small muted">第 ${x.les.join("、")} 课</span></a></li>`).join("")}</ul></details>` : ""; }).join("")}</div>`;
  builder(true); const f = { q: () => start(shuffle(Q).slice(0, 10).map((x) => x.id), `${s.name}　随机 10 题`), n: () => start(shuffle(old).slice(0, 10).map((x) => x.id), `${s.name}　没做过的题`), i: () => start(shuffle(I).slice(0, 20).map((x) => "j:" + x.id), `${s.name}　随机 20 肢`), l: () => start(shuffle(rd).slice(0, 20).map((x) => "j:" + x.id), `${s.name}　学过的 20 肢`) }; $$("[data-r]").forEach((b) => (b.onclick = f[b.dataset.r]));
}

// ---------- 做题 ----------
let run = null, tick = 0; export const stopRun = () => clearInterval(tick);
export function start(ids, name, o = {}) { run = { ids, name, i: 0, res: {}, t0: Date.now(), ...o }; if (location.hash === "#run") vRun(); else go("run"); }
export function vRun() {
  if (!run) return go("exam"); stopRun(); const R = run; if (R.i >= R.ids.length || R.end) return R.mock && !R.end ? submit() : vRes(); const id = R.ids[R.i], n = R.ids.length;
  app().innerHTML = `<div class="narrow"><div class="crumbs"><span><a href="#exam">过去问</a> › ${esc(R.name)}</span><span class="pg"><span>第 ${R.i + 1} / ${n} ${id[1] === ":" ? "肢" : "题"}</span>${R.mock ? `<b id="clk" class="num"></b>` : ""}</span></div><div class="bar"><i style="width:${(R.i / n) * 100}%"></i></div><section class="card" id="card"></section>
    ${R.mock ? `<div class="dots">${R.ids.map((x, j) => `<button data-i="${j}" class="${R.res[x] ? "ok" : ""}${j === R.i ? " on" : ""}">${j + 1}</button>`).join("")}</div><div class="row"><button class="btn" data-pv ${R.i ? "" : "disabled"}>上一题</button><button class="btn" data-nx ${R.i < n - 1 ? "" : "disabled"}>下一题</button><span class="sp"></span><button class="btn pri" data-sub>交卷</button></div><p class="small muted" id="sm"></p>` : `<div class="row"><button class="btn" data-stop>结束，看结果</button></div>`}</div>`;
  const el = $("#card"), nx = () => { stopSpeak(); R.i++; vRun(); top(); };
  if (id[1] === ":") judge(el, itemOf(id.slice(2)), { label: R.i < n - 1 ? "下一肢" : "看结果" }, (ok, o) => { answer(id.slice(2), ok); grade(id, ok, o); save(); R.res[id] = { ok }; nx(); }); else question(el, D.exam.find((q) => q.id === id), { label: R.i < n - 1 ? "下一题" : "看结果", mock: R.mock, was: R.res[id]?.pick, on: (r) => { R.res[id] = r; if (R.mock) $$(".dots button")[R.i].classList.add("ok"); }, next: nx });
  if (!R.mock) return ($("[data-stop]").onclick = () => { R.end = true; vRun(); });
  const end = R.t0 + n * 180e3, clk = () => { const c = $("#clk"); if (!c) return stopRun(); const l = Math.round((end - Date.now()) / 1000); if (l <= 0) return submit(); c.textContent = `剩 ${Math.floor(l / 60)}:${String(l % 60).padStart(2, "0")}`; }; clk(); tick = setInterval(clk, 1000);
  $$(".dots button").forEach((b) => (b.onclick = () => { R.i = +b.dataset.i; vRun(); })); $("[data-pv]").onclick = () => { R.i--; vRun(); }; $("[data-nx]").onclick = () => { R.i++; vRun(); };
  $("[data-sub]").onclick = (e) => { const no = n - Object.keys(R.res).length; if (no && !e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = "还是要交卷"; $("#sm").textContent = `还有 ${no} 题没选，没选的算错。`; return; } submit(); };
}
function submit() { stopRun(); const R = run; R.end = true; R.sec = Math.min(R.ids.length * 180, Math.round((Date.now() - R.t0) / 1000)); let ok = 0; for (const id of R.ids) { const q = D.exam.find((x) => x.id === id), p = R.res[id]?.pick; const r = p != null && isRight(q, p); R.res[id] = { pick: p, ok: r }; ok += +r; if (p != null) record(q, p, r, Math.round(R.sec / R.ids.length)); } S.mock["m" + R.t0] = { t: Date.now(), name: R.name.replace(/^模考　/, ""), n: R.ids.length, ok, sec: R.sec }; save(); if (location.hash === "#run") { vRes(); top(); } }
function vRes() {
  const R = run, D0 = R.ids.filter((id) => R.res[id]), ok = D0.filter((id) => R.res[id].ok).length, bad = R.ids.filter((id) => R.res[id] && !R.res[id].ok), by = {}; for (const id of D0) { const b = id[1] === ":" ? blk(itemOf(id.slice(2)).lesson) : byId(D.exam.find((q) => q.id === id).b), s = stageOf(b); (by[s.id] ||= { s, n: 0, ok: 0 }).n++; by[s.id].ok += +!!R.res[id].ok; }
  app().innerHTML = `<div class="narrow"><div class="crumbs"><span><a href="#exam">过去问</a> › ${esc(R.name)}</span></div><h1>${R.mock ? "模考结果" : "这一轮的结果"}</h1><div class="stats" style="grid-template-columns:repeat(3,1fr)"><div><b>${ok}<small> / ${D0.length}</small></b><span>答对</span></div><div><b>${pc(ok, D0.length)}</b><span>正确率</span></div><div><b>${Math.max(1, Math.round((R.sec || (R.t1 ||= Date.now()) / 1000 - R.t0 / 1000) / 60))}<small> 分钟</small></b><span>用时</span></div></div>
    <section class="card"><h2>按科目</h2>${Object.values(by).map((x) => `<div class="hb ${x.s.id}"><span class="ja">${esc(x.s.name)}</span><span class="b"><i style="width:${(x.ok / x.n) * 100}%"></i></span><span class="v num">${x.ok}/${x.n}</span></div>`).join("") || `<p class="empty">这一轮还没答题。</p>`}</section>
    ${bad.length ? `<section class="card"><div class="row"><h2 style="margin:0">做错的</h2><span class="sp"></span><button class="btn pri" data-re>重做这 ${bad.length} 个</button></div><ul class="list">${bad.map((id) => { const i = id[1] === ":" ? itemOf(id.slice(2)) : null, q = D.exam.find((x) => x.id === (i ? i.src : id)); return `<li><a href="#${i ? "lesson-" + i.lesson : "q-" + id.toLowerCase()}"><span class="k num">R${q.y} 問${q.n}</span><span class="t ja">${esc(i ? i.text.slice(0, 46) + "…" : q.topic)}</span><span class="small muted">第 ${i ? i.lesson : q.les.join("、")} 课</span></a></li>`; }).join("")}</ul></section>` : ""}
    <div class="row"><a class="btn" href="#exam">回过去问</a><a class="btn" href="#today">回首页</a></div></div>`; if (bad.length) $("[data-re]").onclick = () => start(bad, R.name.replace(/^模考　/, "") + "　错题");
}
const isRight = (q, p) => (q.any ? q.any.includes(p) : p === q.ans);
function record(q, p, right, sec) {
  S.q[q.id] = [...(S.q[q.id] || []), { at: Date.now(), pick: p, ok: right ? 1 : 0, sec }].slice(-5); if (right || q.count) return; const its = q.items.map(itemOf), ch = q.combo ? q.combo[p - 1] : [String(p)], an = q.combo ? q.combo[q.ans - 1] : (q.any || [q.ans]).map(String);
  (q.any ? its.filter((i) => i.lab === String(p)) : its).filter((i) => ch.includes(i.lab) !== an.includes(i.lab)).forEach((i) => grade("j:" + i.id, false));
}
export function question(el, q, { label = "下一题", mock = false, was, on, next }) {
  const its = q.items.map(itemOf), t0 = Date.now(), b = blk(q.les[0]); let p = was || 0;
  el.innerHTML = `<div class="row"><b>${qName(q)}</b><span class="small muted ja">${esc(stageOf(b).name)}　${esc(mock ? "" : q.topic)}</span><span class="sp"></span>${mock ? "" : `<a class="btn" href="#lesson-${q.les[0]}">看讲义</a>`}</div><p class="stmt" lang="ja">${esc(q.stem)}</p>${q.ref ? `<details><summary>参考条文（题目附的）</summary><div class="ctx" lang="ja">${esc(q.ref)}</div></details>` : ""}
    <div>${its.map((it) => `<${q.combo ? "div" : "button"} class="opt" data-o="${it.lab}"><span class="n">${it.lab}</span><span lang="ja">${esc(it.text)}</span></${q.combo ? "div" : "button"}>`).join("")}</div>
    ${q.combo ? `<div class="combo">${q.combo.map((c, i) => `<button data-o="${i + 1}">${i + 1}　${comboText(q, i)}</button>`).join("")}</div>` : ""}${q.rows ? q.rows.map((c, i) => `<button class="opt" data-o="${i + 1}"><span class="n">${i + 1}</span><span lang="ja">${c.map((x, j) => `<span class="ib">${(q.ls || "アイウエオカ")[j]} ${esc(x)}</span>`).join("　")}</span></button>`).join("") : ""}${mock ? "" : `<div class="next"><button class="go" data-ok disabled>${q.wrong ? (q.combo ? "这题选不对的组合" : "这题选不对的那一肢") : "选一个"}</button></div>`}<div class="res0"></div>`;
  const B = $$("button[data-o]", el), ok = $("[data-ok]", el), paint = () => B.forEach((x) => x.classList.toggle("on", +x.dataset.o === p)); paint();
  B.forEach((x) => (x.onclick = () => { p = +x.dataset.o; paint(); if (mock) return on?.({ pick: p }); ok.disabled = false; ok.textContent = `选 ${p}，对答案`; })); if (mock) return;
  ok.onclick = () => {
    const r = isRight(q, p), an = q.any || [q.ans]; B.forEach((x) => { x.disabled = true; if (an.includes(+x.dataset.o)) x.classList.add("right"); else if (+x.dataset.o === p) x.classList.add("wrong"); }); ok.parentElement.remove(); record(q, p, r, Math.min(3600, Math.round((Date.now() - t0) / 1000))); save(); on?.({ pick: p, ok: r });
    $(".res0", el).innerHTML = `<p class="verdict ${r ? "ok" : "no"}">${r ? "对了" : `不对，${q.any ? `按判例 ${q.any.join("、")} 都对` : `正解是 ${q.ans}`}${q.combo ? `（${comboText(q, q.ans - 1)}）` : ""}`}</p><p class="small muted">${q.free ? esc(q.free) : q.official ? "正解来自官方。" : `官方正解未公布，这是按${b.src.replaceAll("・", "和")}判断的。`}${r || q.rows ? "" : q.count ? "这题只问个数，看看下面哪一肢和你想的不一样。" : "判断错的肢明天复习。"}</p>${q.rows ? `<div class="res"><p>${esc(q.why)}</p><div class="row">${q.cite.map((c) => chip(c)).join("")}</div></div>` : ""}
      ${its.map((i) => `<div class="res"><p class="h">${i.lab}　${i.ok ? "○" : "×"}${i.trap ? `<span class="tag">　陷阱：<b>${esc(i.trap)}</b></span>` : ""}</p><p>${esc(i.why)}</p><div class="row">${i.cite.map((c, j) => chip(c, [i.quote[j]])).join("")}</div></div>`).join("")}<div class="next"><button class="go">${label}</button></div>`; $(".res0 .go", el).onclick = next; $(".verdict", el).scrollIntoView({ block: "center" });
  };
}
export function vQ(id) { const q = D.exam.find((x) => x.id.toLowerCase() === id); if (!q) return go("exam"); const s = stageOf(byId(q.b)); app().innerHTML = `<div class="narrow ${s.id}"><div class="crumbs"><span><a href="#exam">过去问</a> › <a href="#exam-${s.id}">${esc(s.name)}</a> › ${qName(q)}</span></div><section class="card" id="card"></section></div>`; question($("#card"), q, { label: "回到题目列表", next: () => { go("exam-" + s.id); top(); } }); }

// ---------- 错题本 ----------
export function vWrong() {
  const Q = wrongQ(), I = wrongI(), g = {}; I.forEach((id) => (g[blk(itemOf(id).lesson).id] ||= []).push(id)); const stk = Object.entries(S.stuck).filter(([, v]) => v.on).map(([k]) => k);
  app().innerHTML = `<h1>错题本</h1><p class="small muted">最近一次答错的都在这里，再做对就移出去。</p><div class="stats" style="grid-template-columns:repeat(3,1fr)"><div><b>${Q.length}</b><span>整题</span></div><div><b>${I.length}</b><span>选项</span></div><div><b>${stk.length}</b><span>卡点（自己标的没看懂）</span></div></div>
    <section class="card"><div class="row"><button class="btn pri" data-q ${Q.length ? "" : "disabled"}>重做错的整题</button><button class="btn pri" data-i ${I.length ? "" : "disabled"}>重做错的选项</button></div>${!Q.length && !I.length ? `<p class="empty">现在没有错题。</p>` : ""}
    ${Q.length ? `<h3>整题</h3><ul class="list">${Q.map((id) => { const q = D.exam.find((x) => x.id === id); return `<li><a href="#q-${id.toLowerCase()}"><span class="k num">R${q.y} 問${q.n}</span><span class="t ja">${esc(q.topic)}</span></a></li>`; }).join("")}</ul>` : ""}${Object.entries(g).map(([b, L]) => `<h3>${esc(byId(b).zh)}　<span class="small muted">${L.length} 个选项</span></h3><ul class="list">${L.map((id) => { const i = itemOf(id); return `<li><a href="#lesson-${i.lesson}"><span class="k num">${i.src.replace("-", " 問")} ${i.lab}</span><span class="t ja">${esc(i.text.slice(0, 60))}…</span><span class="small muted">第 ${i.lesson} 课</span></a></li>`; }).join("")}</ul>`).join("")}</section>
    <section class="card" id="stuck"><h2>卡点本</h2>${stk.length ? `<ul class="list">${stk.map((k) => { const [n, i] = k.slice(2).split("-").map(Number), p = D.lessons[n - 1]?.pts[i]; return p ? `<li><span class="row" style="padding:8px 0"><a class="t" style="flex:1" href="#lesson-${n}">第 ${n} 课　${esc(p.t)}</a><button class="btn" data-off="${k}">看懂了</button></span></li>` : ""; }).join("")}</ul>` : `<p class="empty">讲义里点「没看懂，记进卡点本」，就会收在这里。</p>`}</section>`;
  $("[data-q]").onclick = () => start(Q, "错题重做"); $("[data-i]").onclick = () => start(shuffle(I).slice(0, 30).map((x) => "j:" + x), "错的选项重做"); $$("[data-off]").forEach((b) => (b.onclick = () => { S.stuck[b.dataset.off] = { t: Date.now(), on: false }; save(); vWrong(); }));
}

// ---------- 今日复习 ----------
export function vReview() {
  const Q = dueToday().map((k) => [lesNo(k) || 0, k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), t = today();
  if (!Q.length) { const up = Array.from({ length: 7 }, (_, i) => { const d = addDays(t, i + 1); return [d, Object.values(S.r).filter((v) => v.due === d).length]; }); app().innerHTML = `<h1>今日复习</h1><div class="grid2 eq"><section class="card"><h2>${revDone() ? "今天的复习做完了" : "今天没有到期的"}</h2><p>${revDone() ? `今天复习了 ${revDone()} 条。` : "学过一课以后，没答出来的会从第二天开始回来。"}${dueAll().length ? `还有 ${dueAll().length} 条顺延到明天。` : ""}</p><button class="btn pri" data-n>做今天的下一件事</button></section><section class="card"><h2>接下来 7 天</h2>${up.map(([d, n]) => `<div class="hb"><span class="num">${+d.slice(5, 7)}/${+d.slice(8)}</span><span class="b"><i style="width:${Math.min(100, n * 5)}%"></i></span><span class="v num">${n} 条</span></div>`).join("")}</section></div>`; $("[data-n]").onclick = goNext; return; }
  const key = Q[0], [k, v] = [key[0], key.slice(2)], at = Math.ceil(lesNo(key) || 1), wh = k === "m" ? byId(v.split("-")[0]) : null, dn = revDone(), b0 = wh || blk(at), s = stageOf(b0), [a, b] = v.split("-");
  app().innerHTML = `<div class="narrow ${s.id}"><div class="crumbs"><span>今日复习 › ${wh ? `<a href="#ch-${wh.id}">${esc(wh.zh)}</a>` : `<a href="#lesson-${at}">第 ${at} 课　${esc(D.lessons[at - 1].t)}</a>`}</span><span class="pg">还有 ${Q.length} 条</span></div><div class="bar"><i style="width:${(dn / (dn + Q.length)) * 100}%"></i></div><section class="card" id="card"></section></div>`; const el = $("#card");
  const f = (ok, o = {}) => { if (k !== "m") answer(k === "j" ? v : key, ok); grade(key, ok, o); revCount(); save(); stopSpeak(); vReview(); top(); }, skip = () => { delete S.r[key]; save(); vReview(); };
  if (k === "m") return (wh?.path.g[b - 1] && has(wh.path.g[b - 1])) || (wh && b === "0") ? frame(el, a, +b, "", f) : skip();
  if (k === "p") { const p = D.lessons[a - 1]?.pts[b]; return p ? recall(el, p, { full: false }, f) : skip(); }
  if (k === "j") { const it = itemOf(v); return it ? judge(el, it, {}, f) : skip(); }
  if (k === "c" || k === "t") { try { return cloze(el, key, {}, f); } catch { return skip(); } }
  if (k === "r") { const x = readOf(v); return x ? reading(el, x, {}, f) : skip(); }
  if (k === "s") { const x = D.lessons[a - 1]?.sort?.[b]; return x ? sort(el, x, {}, f) : skip(); }
  if (k === "x") { const w = D.lessons[a - 1]?.write; return w?.pts[b] ? flash(el, { t: `改写练习　${w.a.map(citeName).join("・")}`, q: `${w.ask}\n→ ${w.pts[b][0]}`, a: w.pts[b][1] }, f) : skip(); }
  if (k === "k") { const m = v.match(/^(R\d-\d+)-(\d)$/), w = m && kijW(m[1]); return w?.pts[m[2]] ? flash(el, { t: `${w.title}　${w.th}`, q: `${w.q}\n→ ${w.pts[m[2]][0]}`, a: w.pts[m[2]][1] }, f) : skip(); }
  skip();
}

// ---------- 記述 ----------
export function vWrite() {
  const row = (k) => { const h = S.w[k.id]?.at(-1); return `<li><a href="#w-${k.id.toLowerCase()}"><span class="k num">R${k.y} 問${k.n}</span><span class="t">${esc(k.th)}</span><span class="small muted">${h ? (k.pts.length ? `写到 ${h.hit.filter(Boolean).length}/${k.pts.length} 块` : "写过") : k.les ? `第 ${k.les} 课` : ""}</span></a></li>`; }, H = D.kij.filter((k) => S.w[k.id]?.length).length;
  app().innerHTML = `<h1>記述</h1><p class="small muted">每年 3 题，一共 60 分：问44 行政法，问45、46 民法。</p><div class="stats" style="grid-template-columns:repeat(3,1fr)"><div><b>${H}<small> / ${D.kij.length}</small></b><span>写过的题</span></div><div><b>60<small> 分</small></b><span>满分 300 里占五分之一</span></div><div><b>45<small> 字</small></b><span>每题的格子数</span></div></div>
    <section class="card"><h2>每题固定四步</h2><div class="how4"><p><b>① 数</b><br>题目一共问了几件事</p><p><b>② 关键词</b><br>每一件先写词</p><p><b>③ 45 格</b><br>连成一句</p><p><b>④ 对照</b><br>和官方正解例逐块看</p></div></section>
    <div class="grid2 eq"><section class="card s1"><h2>行政法（问44）</h2><ul class="list">${D.kij.filter((k) => k.n === 44).reverse().map(row).join("")}</ul></section><section class="card s2"><h2>民法（问45、46）</h2><ul class="list">${D.kij.filter((k) => k.n > 44).reverse().map(row).join("")}</ul></section></div><p class="small muted">正解例来自官方网站。R8 的还没公布。</p>`;
}
export function vW(id) { const k = D.kij.find((x) => x.id.toLowerCase() === id); if (!k) return go("write"); app().innerHTML = `<div class="narrow"><div class="crumbs"><span><a href="#write">記述</a> › ${qName(k)}</span></div><section class="card" id="card"></section></div>`; write($("#card"), kijW(k.id), { label: "回到記述", onDone: () => { go("write"); top(); } }); }
