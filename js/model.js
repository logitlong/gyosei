// 各页共用：课・章・科目的位置和学习状态、复习钥匙、今天该做什么
import { D, esc, today, daysTo, addDays } from "./ui.js?v=f967d2ef0d";
import { S, lesOf, lesMs, save, dueAll, dueToday, revDone, dayMin, CAP } from "./store.js?v=f967d2ef0d";
export const EXAM_DAY = "2027-11-14";
export const go = (h) => { if (location.hash === "#" + h) dispatchEvent(new HashChangeEvent("hashchange")); else location.hash = h; };
export const top = () => scrollTo(0, 0);
export const blk = (n) => D.blocks.find((b) => n >= b.from && n <= b.to), byId = (id) => D.blocks.find((b) => b.id === id), inB = (b) => D.lessons.slice(b.from - 1, b.to);
export const stageOf = (b) => D.stages.find((s) => s.ids.includes(b.id)), inS = (s) => s.ids.flatMap((id) => inB(byId(id))), chNo = (b) => +b.ch.match(/\d+/)[0];
// 和《合格革命》对照：分冊・部・章・節・页。g.k 第几節（own＝网站自己加的），g.ko [小标题, 页, [[课, [要点…]]…]]，from>to＝这一節没有单独的课
export const secNo = (g) => (g.k ? `第${g.k}節　` : ""), has = (g) => g.from <= g.to, bookAt = (b) => { const s = stageOf(b); return `${s.vol}　${s.bu} ${s.name}　${b.ch} ${b.name}　p.${b.p} 起`; };
let koL; export const bookOf = (n) => { if (!koL) { koL = new Map(); for (const b of D.blocks) b.path.g.forEach((g, i) => (g.ko || []).forEach(([t, p, R]) => R.forEach(([l, pt]) => { if (!koL.has(l)) koL.set(l, []); koL.get(l).push({ b, g, i, t, p, pt }); }))); } return koL.get(n) || []; };
// 要点：o:课-几 ＝ 主线（跟着小野老师写的），p:课-几 ＝ 拓展（原来的完整讲义）。没有主线的课，讲义就是原来那份
export const mainOf = (l) => l.main || l.pts, mk = (l) => (l.main ? "o" : "p"), allPts = (l) => [...(l.main || []), ...l.pts];
export const ptOf = (key) => { const [n, i] = key.slice(2).split("-").map(Number), l = D.lessons[n - 1]; return (key[0] === "o" ? l?.main : l?.pts)?.[i]; };
export const koHtml = (g, open) => (g.ko?.length ? `<details class="ko"${open ? " open" : ""}><summary>书上这一节的 ${g.ko.length} 个小标题，各在哪一课</summary><ul>${g.ko.map(([t, p, R]) => `<li><span class="ja">${esc(t)}</span><small class="num">p.${p}</small><span>${R.map(([l, pt]) => `<a href="#lesson-${l}${pt ? "-p" + pt[0] : ""}" title="${esc(D.lessons[l - 1].t)}">第 ${l} 课${pt && !D.lessons[l - 1].main && pt.length < (D.lessons[l - 1].pts?.length || 99) ? ` 要点 ${pt.map((x) => x + 1).join("・")}` : ""}</a>`).join("")}</span></li>`).join("")}</ul></details>` : "");
export const secOf = (n) => { const b = blk(n), i = b.path.g.findIndex((g) => n >= g.from && n <= g.to); return { b, i, g: b.path.g[i] }; };
export const done = (n) => !!S.les[n]?.done, cur = () => D.lessons.find((l) => !done(l.n)), here = () => blk(cur()?.n || 1);
export const seen = (k) => !!S.les[k]?.done, mark = (k) => { const x = lesOf(k); x.done ||= today(); x.t = Date.now(); save(); };
export const whole = (b) => inB(b).every((l) => done(l.n));
// 一条复习属于第几课
let itemL, taL, rdL; export const lesNo = (key) => { const k = key[0], v = key.slice(2), [a, b] = v.split("-"); itemL ||= new Map(D.items.map((x) => [x.id, x.lesson])); taL ||= new Map(D.lessons.flatMap((l) => (l.tashi || []).map((t) => [t, l.n]))); rdL ||= new Map(D.lessons.flatMap((l) => (l.read || []).map((r) => [r.id, l.n]))); return k === "m" ? byId(a)?.from - 1 + b / 100 : k === "j" ? itemL.get(v) : k === "t" ? taL.get(v) : k === "k" ? D.kij.find((x) => x.id === v.replace(/-\d$/, ""))?.les : k === "r" ? rdL.get(v) : +a; };
// 状态：''没学 now 学习中 ok 学过 top 已掌握（学过，而且这一课的复习都连着答对，间隔到了 16 天以上）
export function states() { const low = new Set(), any = new Set(); if (D.items) for (const k in S.r) { const n = lesNo(k); any.add(n); if (S.r[k].due && S.r[k].b < 3) low.add(n); } return (n) => (done(n) ? (any.has(n) && !low.has(n) ? "top" : "ok") : S.les[n]?.t ? "now" : ""); }
export const STN = { "": "没学", now: "学习中", ok: "学过", top: "已掌握" };
export const tally = (Ls, st = states()) => { const c = { ok: 0, now: 0, top: 0, all: Ls.length }; for (const l of Ls) { const s = st(l.n); if (s === "now") c.now++; else if (s) { c.ok++; if (s === "top") c.top++; } } c.pct = c.all ? Math.round((c.ok / c.all) * 100) : 0; return c; };
export const srcOf = (L) => [...new Set([...L.items.map((i) => i.split("-").slice(0, 2).join("-")), ...(L.tashi || []), ...(L.kid || [])])];
export const yearsOf = (L) => new Set(srcOf(L).map((x) => x[1])).size;
export const streak = () => { let n = 0, d = today(); if (dayMin(d) < 1) d = addDays(d, -1); while (dayMin(d) >= 1) { n++; d = addDays(d, -1); } return n; };
// 错题：最近一次答错的整题和选项
export const wrongQ = () => D.exam.filter((q) => S.q[q.id]?.at(-1)?.ok === 0).map((q) => q.id), wrongI = () => (D.items || []).filter((i) => S.ans[i.id]?.last === 0).map((i) => i.id);
export const exLeft = () => D.exam.filter((q) => q.les.every(done) && !(S.q[q.id] || []).length);
const qToday = () => Object.values(S.q).flat().filter((x) => today(new Date(x.at)) === today()).length;
export function plan() {
  const L = cur(), rv = dueToday(), ex = exLeft(), did = qToday(), out = [], td = D.lessons.filter((l) => S.les[l.n]?.done === today());
  if (!seen("start")) out.push({ t: "先看学习指引", s: "这个考试考什么、按什么顺序学、法条怎么读", h: "start", todo: true });
  if (rv.length || revDone()) out.push({ t: "复习", s: rv.length ? `还有 ${rv.length} 条${dueAll().length > rv.length ? `，每天最多 ${CAP} 条，多的顺延` : ""}` : `今天做了 ${revDone()} 条`, h: "review", todo: rv.length > 0 });
  for (const l of td) out.push({ t: `第 ${l.n} 课 ${l.t}`, s: "今天学完了", h: "lesson-" + l.n, todo: false });
  const sm = D.blocks.find((b) => whole(b) && !seen("sum:" + b.id)); if (sm) out.push({ t: `收拢：${sm.zh}`, s: "这一章学完了。不看书，把整章说一遍", h: "sum-" + sm.id, todo: true });
  if (L && !td.length) out.push({ t: `第 ${L.n} 课 ${L.t}`, s: `${blk(L.n).zh}　${S.les[L.n]?.t ? "接着上次的学" : L.ja}`, h: "lesson-" + L.n, todo: true });
  if (ex.length || did) { const need = Math.max(0, Math.min(ex.length, 3 - did)); out.push({ t: "整题真题 3 题", s: need ? `还差 ${need} 题，只出学过的课` : `今天做了 ${did} 题`, h: "exam-today", todo: need > 0 }); }
  return out;
}
export const goNext = () => { const n = plan().find((x) => x.todo); go(n ? n.h : "today"); };
export function pace() {
  const t = today(), left = D.lessons.filter((l) => !done(l.n)).length, fin = D.lessons.filter((l) => done(l.n) && lesMs(l.n) > 60), dd = daysTo(t, EXAM_DAY);
  if (!left) return "265 课都学完了，接下来做真题和复习。".replace("265", D.lessons.length);
  const per = (left / Math.max(1, dd - 60)).toFixed(1), base = `还有 ${left} 课。要在考前 60 天学完，平均每天 ${per} 课。`;
  if (fin.length < 3) return base; const m = fin.map((l) => lesMs(l.n) / 60).sort((a, b) => a - b)[fin.length >> 1]; return `${base}你学一课大约 ${Math.round(m)} 分钟。`;
}
