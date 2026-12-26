// 首页・目录・导图
import { $, $$, esc, D, today, addDays, daysTo } from "./ui.js?v=89e5f0aa2e";
import { S, dayMin, dueAll, dueToday, lesMs } from "./store.js?v=89e5f0aa2e";
import { EXAM_DAY, blk, byId, inB, inS, stageOf, chNo, secNo, has, koHtml, bookAt, secOf, cur, here, done, seen, states, STN, tally, yearsOf, srcOf, streak, wrongQ, wrongI, plan, pace, go } from "./model.js?v=89e5f0aa2e";
const app = () => $("#app");
export const books = (on, h, sub) => `<nav class="bts" aria-label="科目">${D.stages.map((s) => `<a class="bt ${s.id}${s.id === on ? " on" : ""}" href="#${h}-${s.id}"><b class="ja">${esc(s.name)}</b><small>${sub(s).split("　").map((x) => `<span>${x}</span>`).join("")}</small></a>`).join("")}</nav>`;
export const legend = `<p class="lg">${["top", "ok", "now", ""].map((x) => `<span><i class="st ${x}"></i>${STN[x]}</span>`).join("")}</p>`;
export function calendar() {
  const days = Object.keys(S.days).sort(), t = today(), from0 = days[0] && days[0] < t ? days[0] : t, wd = new Date(from0 + "T00:00").getDay(), from = addDays(from0, -wd), N = daysTo(from, EXAM_DAY), out = []; let mo = "";
  for (let i = 0; i <= N; i += 7) { const m = addDays(from, i + 6).slice(0, 7); out.push(`<em>${m !== mo && (i || addDays(from, 13).slice(0, 7) === m) ? (mo.slice(0, 4) !== m.slice(0, 4) ? m.slice(0, 4) + "年" : "") + +m.slice(5) + "月" : ""}</em>`); mo = m; for (let j = 0; j < 7; j++) { const d = addDays(from, i + j), x = dayMin(d), l = x < 1 ? 0 : x < 20 ? 1 : x < 45 ? 2 : x < 90 ? 3 : 4; out.push(i + j > N ? "<span></span>" : `<i class="${d < t ? "p" : ""}${d === t ? " t" : ""}${d === EXAM_DAY ? " x" : ""}"${l ? ` data-l="${l}"` : ""} title="${d}${x >= 1 ? `　${Math.round(x)} 分钟` : ""}"></i>`); } }
  return `<div class="cal" role="img" aria-label="学习记录日历">${out.join("")}</div><p class="small muted">一格是一天，颜色越深学得越久。最后的红框是考试日。</p>`;
}
export function vToday() {
  const P = plan(), nx = P.find((x) => x.todo), ok = P.filter((x) => !x.todo).length, pct = P.length ? ok / P.length : 1, d = daysTo(today(), EXAM_DAY), L = cur(), st = states(), all = tally(D.lessons, st), q = Object.values(S.q).flat(), wr = wrongQ().length + wrongI().length, C = 2 * Math.PI * 42;
  const td = D.lessons.filter((l) => S.les[l.n]?.t && today(new Date(S.les[l.n].t)) === today()), qt = q.filter((x) => today(new Date(x.at)) === today());
  app().innerHTML = `<div class="hero"><section class="card hero-t"><div class="ring${pct === 1 ? " full" : ""}"><svg viewBox="0 0 96 96"><circle class="bg" cx="48" cy="48" r="42"/>${pct ? `<circle class="fg" cx="48" cy="48" r="42" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}"/>` : ""}</svg><div>${ok}/${P.length}<small>今天</small></div></div>
      <div class="r"><h1>${nx ? "今天还有 " + (P.length - ok) + " 件事" : "今天的都做完了"}</h1><div class="chips"><span class="chip hot">连续 <b>${streak()}</b> 天</span><span class="chip" title="按 2027-11-14 推算，官方还没公布">距考试约 <b>${d}</b> 天</span><span class="chip">今天学了 <b>${Math.round(dayMin(today()))}</b> 分钟</span><span class="chip">学过 <b>${all.ok}</b> / ${all.all} 课</span><a class="chip" href="#review">复习到期 <b>${dueAll().length}</b> 条</a><a class="chip" href="#wrong">错题 <b>${wr}</b> 个</a><a class="chip" href="#exam">真题正确率 <b>${q.length ? Math.round((q.filter((x) => x.ok).length / q.length) * 100) + "%" : "还没做"}</b></a></div></div></section>
    ${L ? `<a class="hero-go" href="#lesson-${L.n}"><small>${S.les[L.n]?.t ? "接着学" : "下一课"}　${esc(stageOf(blk(L.n)).name)} 第 ${chNo(blk(L.n))} 章 ${esc(blk(L.n).zh)}</small><b>第 ${L.n} 课　${esc(L.t)}</b><small class="ja">${esc(L.ja)}</small></a>` : `<a class="hero-go" href="#exam"><small>${D.lessons.length} 课学完了</small><b>做模考</b><small>按年份或混合出题</small></a>`}</div>
    <div class="grid2"><section class="card"><div class="row"><h2 style="margin:0">今天要做的</h2><span class="sp"></span><button class="btn pri" data-go ${nx ? "" : "disabled"}>▶ 开始今天</button></div>
      <ol class="todo">${P.map((x, i) => `<li class="${x.todo ? "" : "ok"}"><span class="k">${x.todo ? i + 1 : "✓"}</span><span class="t"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span><a class="btn" href="#${x.h}">${x.todo ? "去做" : "再看"}</a></li>`).join("")}</ol><p class="small muted">${esc(pace())}</p></section>
    <section class="card"><div class="row"><h2 style="margin:0">今天学了什么</h2><span class="sp"></span><a class="small" href="#stats">看统计 →</a></div>${td.length || qt.length ? `<ul class="list">${td.map((l) => `<li><a href="#lesson-${l.n}"><i class="st ${st(l.n)}"></i><span class="t">第 ${l.n} 课 ${esc(l.t)}</span><span class="small muted">${Math.max(1, Math.round(lesMs(l.n) / 60))} 分钟</span></a></li>`).join("")}${qt.length ? `<li><a href="#exam"><i class="st ok"></i><span class="t">真题 ${qt.length} 题</span><span class="small muted">对 ${qt.filter((x) => x.ok).length}</span></a></li>` : ""}</ul>` : `<p class="empty">今天还没有记录。学一课、做一题，都会自动记在这里。</p>`}</section></div>
    <h2 class="sec-h">六科进度（书的顺序） <a href="#toc">看目录 →</a></h2>${legend}
    <div class="sbs">${D.stages.map((s) => { const c = tally(inS(s), st); return `<a class="sb ${s.id}" href="#toc-${s.id}"><span class="row"><b class="ja">${esc(s.name)}</b><span class="small">约 ${s.pt} 分</span></span><span class="p">${c.pct}<small>%</small></span><span class="pb"><i style="width:${(c.ok / c.all) * 100}%"></i><i class="n" style="width:${(c.now / c.all) * 100}%"></i></span><span class="small">学过 ${c.ok}（已掌握 ${c.top}），学习中 ${c.now}，共 ${c.all} 课</span></a>`; }).join("")}</div>
    <section class="card" style="margin-top:18px"><h2>学习记录</h2>${calendar()}</section>`;
  $("[data-go]").onclick = () => go(nx.h);
}

// ---------- 目录 ----------
let flt = "all"; const FL = [["all", "全部"], ["y4", "4 年以上考过"], ["w", "有記述"], ["left", "还没学完"]];
export function vToc(sid) {
  const s = D.stages.find((x) => x.id === sid) || stageOf(here()), st = states(), Ls = inS(s), c = tally(Ls, st), L = cur(), nq = D.exam.filter((q) => s.ids.includes(q.b)).length;
  const keep = (l) => flt === "all" || (flt === "y4" ? yearsOf(l) >= 4 : flt === "w" ? l.kid?.length : !done(l.n)), left = Object.entries(S.r).filter(([, v]) => v.due && v.due <= today()).length;
  const item = (l) => { const y = yearsOf(l); return `<a class="pi${l === L ? " cur" : ""}" href="#lesson-${l.n}"><i class="st ${st(l.n)}"></i><span class="n num">${l.n}</span><span class="t">${esc(l.t)}</span>${l.kid?.length ? `<span class="tg hot">記述</span>` : ""}${y ? `<span class="tg ${y > 5 ? "hot" : y > 3 ? "mid" : ""}">${y}/7年</span>` : ""}</a>`; };
  app().innerHTML = `<h1>目录</h1>${books(s.id, "toc", (x) => { const k = tally(inS(x), st); return `${k.ok}/${k.all} 课　约 ${x.pt} 分`; })}
    <div class="${s.id}"><section class="ban"><span class="p">${c.pct}<small>%</small></span><div><p><b class="ja">${esc(s.name)}</b>　${esc(s.vol)} ${esc(s.bu)}　${s.ids.length} 章，${c.all} 课，学过 ${c.ok}（已掌握 ${c.top}）。真题 ${nq} 题。</p><p class="small">${esc(s.why)}</p><span class="pb"><i style="width:${c.pct}%"></i><i class="n" style="width:${(c.now / c.all) * 100}%"></i></span></div></section>
    <details class="card"><summary>怎么看这一页</summary><p class="small" style="margin-top:0">部、章、节的名字、顺序和页码，照出版社公开的 2027 年度版《合格革命 行政書士 基本テキスト》目录排。书里的正文没有放进来，讲义是照条文、判例、讲座笔记和官方真题写的。写着「网站加的」的节，书上没有。</p><div class="how4"><p><b>左边的小圆点</b><br>${["没学", "学习中", "学过", "已掌握"].map((x, i) => `<i class="st ${["", "now", "ok", "top"][i]}"></i> ${x}`).join("　")}</p><p><b>5/7年</b><br>R2 到 R8 这 7 年里，有 5 年的真题用到这一课。</p><p><b>記述</b><br>这一课能直接做一道官方的 40 字記述题。</p><p><b>已掌握</b><br>学过，而且它的复习连着答对，间隔已经到 16 天以上。</p></div></details>
    <div class="row" style="margin-bottom:18px"><span class="small muted">只看</span><span class="seg">${FL.map(([k, t]) => `<button data-f="${k}" class="${k === flt ? "on" : ""}">${t}</button>`).join("")}</span></div>
    ${s.ids.map((id) => { const b = byId(id), k = tally(inB(b), st), v = inB(b).filter(keep); return !v.length ? "" : `<section class="rt${k.ok === k.all ? " ok" : b === here() ? " now" : ""}"><span class="no">${k.ok === k.all ? "✓" : chNo(b)}</span><div class="rt-h"><h2><a href="#ch-${id}">第 ${chNo(b)} 章　<span class="ja">${esc(b.name)}</span></a></h2>${b === here() ? `<span class="nowt">学到这里</span>` : ""}<span class="small muted">p.${b.p}　${esc(b.zh)}　学过 ${k.ok}/${k.all}</span><span class="sp"></span><a class="btn" href="#ch-${id}">这一章讲什么</a><a class="btn" href="#map-${id}">导图</a></div>${b.path.g.map((g) => { const x = v.filter((l) => l.n >= g.from && l.n <= g.to); return x.length || (flt === "all" && !has(g)) ? `<p class="sub"><b>${secNo(g)}${esc(g.t)}</b>${g.p ? `<span class="pg num">p.${g.p}</span>` : `<span class="tg">网站加的</span>`}<span class="muted">${esc(g.s)}</span></p>${x.length ? `<div class="pis">${x.map(item).join("")}</div>` : ""}${koHtml(g)}` : ""; }).join("")}</section>`; }).join("") || `<p class="empty">这一科没有符合的课。</p>`}</div>`;
  $$("[data-f]").forEach((b) => (b.onclick = () => { flt = b.dataset.f; const y = scrollY; vToc(s.id); scrollTo(0, y); }));
}

// ---------- 导图：科目 → 章 → 节 → 课 → 要点 ----------
export function tree(el, root) {
  const node = (x, d) => { const kids = x.kids?.length, open = x.open ?? d < 1; return `<li>${x.h ? `<a class="nd ${x.c || ""}" href="#${x.h}">${x.t}</a>` : `<span class="nd ${x.c || ""}">${x.t}</span>`}${kids ? `<button class="tw" aria-label="展开或收起" aria-expanded="${open}">${open ? "−" : "＋"}</button><ul${open ? "" : " hidden"}>${x.kids.map((k) => node(k, d + 1)).join("")}</ul>` : ""}</li>`; };
  el.innerHTML = `<ul>${node(root, 0)}</ul>`;
  el.onclick = (e) => { const b = e.target.closest(".tw"); if (!b) return; const u = b.nextElementSibling; u.hidden = !u.hidden; b.textContent = u.hidden ? "＋" : "−"; b.setAttribute("aria-expanded", String(!u.hidden)); };
}
export const lesNode = (l, open) => ({ t: `<small>${l.n}</small> ${esc(l.t)}`, h: "lesson-" + l.n, open, kids: (l.main || l.pts || []).map((p) => ({ t: esc(p.t), kids: p.terms.map(([j, , z]) => ({ t: `<b class="ja">${esc(j)}</b> <small>${esc(z)}</small>` })) })) });
export function vMap(id) {
  const b = byId(id), s = b ? stageOf(b) : D.stages.find((x) => x.id === id) || stageOf(here());
  const ch = (x, open) => ({ t: `第 ${chNo(x)} 章 ${esc(x.zh)}`, c: "c", h: "ch-" + x.id, open, kids: x.path.g.filter(has).map((g) => ({ t: `<b>${secNo(g)}${esc(g.t)}</b>`, open, kids: D.lessons.slice(g.from - 1, g.to).map((l) => lesNode(l, false)) })) });
  app().innerHTML = `<h1>导图</h1>${books(s.id, "map", (x) => `${x.ids.length} 章`)}<div class="${s.id}"><div class="pills" style="margin-bottom:14px"><a class="pill${b ? "" : " on"}" href="#map-${s.id}">整科</a>${s.ids.map((x) => `<a class="pill${b?.id === x ? " on" : ""}" href="#map-${x}">${chNo(byId(x))} ${esc(byId(x).zh)}</a>`).join("")}</div>
    <section class="card"><p class="small muted" style="margin:0">点圆圈展开或收起，点文字打开那一课。图宽的时候左右拖动。</p><div class="mm" id="mm"></div></section></div>`;
  const R = b ? ch(b, true) : { t: esc(s.name), open: true, kids: s.ids.map((x) => ch(byId(x), s.ids.length < 3 && false)) }; R.c = "r"; tree($("#mm"), R);
}
