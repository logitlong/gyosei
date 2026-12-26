// 学习页：左边小野老师的视频，右边讲义・条文判例・自问・○×・填空・記述・导图・笔记・AI
import { $, $$, esc, D, today, addDays, yr, chip, table, quoteHtml, hear, src, srcId, citeName, srcText, needText, stopSpeak, hit } from "./ui.js?v=89e5f0aa2e";
import { S, save, lesOf, answer, grade, data } from "./store.js?v=89e5f0aa2e";
import { pointHtml, recall, judge, cloze, sort, reading, TRAP } from "./cards.js?v=89e5f0aa2e";
import { write, kijW, lesW } from "./write.js?v=89e5f0aa2e";
import { ai, askBox } from "./ai.js?v=89e5f0aa2e";
import { blk, secOf, stageOf, chNo, secNo, bookOf, states, STN, seen, whole, yearsOf, srcOf, done, go, top, mainOf, mk, ptOf } from "./model.js?v=89e5f0aa2e";
import { tree, lesNode } from "./home.js?v=89e5f0aa2e";
const app = () => $("#app"), pref = (k, v) => { try { if (v === undefined) return localStorage.getItem("gyosei." + k); localStorage.setItem("gyosei." + k, v); } catch { return null; } };
export const itemOf = (id) => D.items.find((x) => x.id === id), readOf = (id) => D.lessons.flatMap((l) => l.read || []).find((r) => r.id === id);

// ---------- 视频 ----------
let YTp, P = null, V = null;
const loadYT = () => (YTp ||= new Promise((ok, no) => { if (window.YT?.Player) return ok(); window.onYouTubeIframeAPIReady = ok; const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => { YTp = null; no(); }; document.head.append(s); setTimeout(no, 12000); }));
export const playing = () => P?.getPlayerState?.() === 1; // 在放视频就算在学
export function closeVideo() { try { P?.destroy?.(); } catch {} P = null; V = null; }
const ytOf = (L) => (L.yt || []).map((v, i) => ({ ...v, i }));
async function play(c) {
  const box = $(".pl"); if (!box) return; show(c);
  if (P?.loadVideoById) { if (P.__id === c.id) P.playVideo(); else { P.__id = c.id; P.loadVideoById({ videoId: c.id, startSeconds: 0 }); } return; }
  if (P) return; P = {};
  try { await loadYT(); if (!$(".pl") || !V) return; box.innerHTML = `<div id="ytp"></div>`; const pl = new YT.Player("ytp", { videoId: V.id, playerVars: { start: 0, rel: 0, playsinline: 1, autoplay: 1 }, events: { onReady: () => { const r = +(pref("rate") || 1); if (r !== 1) pl.setPlaybackRate?.(r); } } }); pl.__id = V.id; P = pl; }
  catch { P = null; if (box.isConnected) box.innerHTML = `<p style="padding:20px;text-align:center">视频没读出来。<br><a style="color:#fff;text-decoration:underline" href="https://www.youtube.com/watch?v=${V.id}">去 YouTube 看</a></p>`; }
}
const show = (c) => { V = c; $$(".vp .pill").forEach((b) => b.classList.toggle("on", +b.dataset.v === c.i)); $("#vname").textContent = c.t; };
const isQ = (v) => v.t.startsWith("令和 8 年真题"), pills = (l) => `<div class="cuts yt">${l.map((c) => `<button class="pill" data-v="${c.i}"><span lang="ja">${esc(c.t.replace("令和 8 年真题 ", ""))}</span><small>${c.m} 分钟${c.y ? `　约 ${c.y} 年前` : ""}</small></button>`).join("")}</div>`;
const videoHtml = (yt) => { const a = yt.filter((v) => !isQ(v)), q = yt.filter(isQ); return `<section class="card vp"><div class="pl" style="background-image:linear-gradient(#0006,#0006),url(https://i.ytimg.com/vi/${yt[0].id}/hqdefault.jpg)"><button class="btn pri" data-play>▶ 播放</button></div>
  <div class="vc"><b id="vname" lang="ja"></b><span class="sp"></span><button data-by="-10">−10 秒</button><button data-by="10">+10 秒</button><button data-rate>${pref("rate") || 1}×</button></div>
  ${a.length ? `<p class="vl">小野老师讲这一课${a.length > 1 ? `，${a.length} 个，从上往下看` : ""}</p>${pills(a)}` : ""}${q.length ? `<p class="vl">做完练习再看：令和 8 年真题解说</p>${pills(q)}` : ""}
  ${yt.some((c) => c.y) ? `<p class="small muted">标着“约几年前”的，法条后来改过的地方以讲义为准。</p>` : ""}</section>`; };
function bindVideo(yt) {
  $("[data-play]").onclick = () => play(V); $$(".vp .pill").forEach((b) => (b.onclick = () => play(yt[+b.dataset.v])));
  $$("[data-by]").forEach((b) => (b.onclick = () => P?.seekTo?.(Math.max(0, P.getCurrentTime() + +b.dataset.by), true)));
  $("[data-rate]").onclick = (e) => { const R = [1, 1.25, 1.5, 1.75, 2, .75], r = R[(R.indexOf(+(pref("rate") || 1)) + 1) % R.length]; pref("rate", r); e.target.textContent = r + "×"; P?.setPlaybackRate?.(r); };
  show(yt[0]);
}

// 这一课在书的哪里：先写主要的那一节，别的节只写节和页
function bookLine(bk, n) {
  const G = [...new Map(bk.map((x) => [x.b.id + x.i, x])).values()], me = secOf(n), m = G.find((x) => x.b === me.b && x.i === me.i) || G[0], pg = (x) => { const P = bk.filter((y) => y.b === x.b && y.i === x.i).map((y) => y.p), a = Math.min(...P), z = Math.max(...P); return `p.${a}${z > a ? "–" + z : ""}`; }, q = stageOf(m.b), rest = G.filter((x) => x !== m);
  return `《合格革命》<a href="#ch-${m.b.id}">${esc(q.vol)}　${esc(q.bu)} ${esc(q.name)}　${esc(m.b.ch)} ${esc(m.b.name)}　${secNo(m.g)}${esc(m.g.t)}　<b class="num">${pg(m)}</b></a>${rest.length ? `<br><span class="muted">还讲到　${rest.map((x) => `<a href="#ch-${x.b.id}">${x.b === m.b ? "" : `${stageOf(x.b) === q ? "" : esc(stageOf(x.b).name)}${esc(x.b.ch)} `}${secNo(x.g).trim()} ${esc(x.g.t)} ${pg(x)}</a>`).join("、")}</span>` : ""}`;
}

// ---------- 每一课的步骤 ----------
const TAB = [["a", "讲义", 0], ["e", "拓展"], ["o", "老师原文"], ["q", "自问", 4], ["j", "○×", 1], ["c", "填空", 2], ["w", "記述", 3], ["s", "条文・判例"], ["m", "导图"], ["n", "笔记"], ["t", "问 AI"]];
export const keysOf = (L, k) => k === "q" ? mainOf(L).map((_, i) => `${mk(L)}:${L.n}-${i}`) : k === "j" ? [...(L.sort || []).map((_, i) => `s:${L.n}-${i}`), ...(L.sort ? [] : L.items.map((i) => "j:" + i)), ...(L.read || []).map((r) => "r:" + r.id)] : k === "c" ? [...(L.tashi || []).map((t) => "t:" + t), ...L.cloze.map((_, i) => `c:${L.n}-${i}`)] : k === "w" ? [...(L.kid || []).map((x) => "k:" + x), ...(L.write ? ["x:" + L.n] : [])] : [];
const RND = {}, resOf = (n, k, key) => { const r = RND[n + k]; if (r) return r[key]; if (key[0] === "k" || key[0] === "x") { const w = S.w[key[0] === "k" ? key.slice(2) : "L" + key.slice(2)]?.at(-1); return w ? +(w.hit.every(Boolean)) : undefined; } return S.ans[key[0] === "j" ? key.slice(2) : key]?.last; };
const need = (L) => TAB.filter(([k, , s]) => s === 0 || (s != null && keysOf(L, k).length)).map((x) => x[2]);
function step(L, s) { const R = lesOf(L.n), old = R.done; R.seen = [...new Set([...(R.seen || []), s])].sort(); if (need(L).every((x) => R.seen.includes(x))) R.done ||= today(); R.t = Date.now(); save(); return !old && !!R.done; }
export function vLesson(n, tab) {
  closeVideo(); const L = D.lessons[n - 1]; if (!L) return go("today"); const R = lesOf(n); if (!R.t) { R.t = Date.now(); save(); }
  const { b, g } = secOf(n), s = stageOf(b), yt = ytOf(L), bk = bookOf(n), st = states()(n), y = yearsOf(L), tabs = TAB.filter(([k, , x]) => (k === "o" ? L.tx : k === "e" ? L.main : x == null || x === 0 || keysOf(L, k).length)); let lay = yt.length ? pref("lay") || (innerWidth >= 1000 ? "both" : "r") : "r"; if (lay === "both" && innerWidth < 900) lay = "r";
  app().innerHTML = `<div class="${s.id}"><div class="crumbs"><span><a href="#toc-${s.id}">${esc(s.name)}</a> › <a href="#ch-${b.id}">第 ${chNo(b)} 章 ${esc(b.zh)}</a> › ${secNo(g)}${esc(g.t)}</span><span class="pg">${n > 1 ? `<a href="#lesson-${n - 1}">← 上一课</a>` : ""}${D.lessons[n] ? `<a href="#lesson-${n + 1}">下一课 →</a>` : ""}</span></div>
    <div class="lh"><h1>第 ${n} 课　${esc(L.t)}<small lang="ja">${esc(L.ja)}${L.arts ? "　" + esc(L.arts) : ""}</small></h1><span class="tg ${y > 5 ? "hot" : y > 3 ? "mid" : ""}">${y ? `真题 ${srcOf(L).length} 题，${y}/7 年考过` : "R2–R8 没有直接考过"}</span><span class="seg" id="stseg">${["", "now", "ok", "top"].map((x) => `<${x === "ok" && !R.done ? `button data-ok title="自己标成学过"` : "span"} class="${x === st ? "on " + (x === "top" ? "ok" : x) : ""}">${STN[x]}</${x === "ok" && !R.done ? "button" : "span"}>`).join("")}</span></div>
    <p class="small bk">${bk.length ? bookLine(bk, n) : "这一课书上没有对应的小标题，是网站加的"}</p>
    ${yt.length ? `<div class="row" style="margin-bottom:12px"><span class="small muted">学习方式</span><span class="seg" id="lay"><button data-l="v">① 听课</button><button data-l="r">② 讲义</button><button data-l="both">③ 对照</button></span><span class="small muted layhint">对照：左边听老师讲，右边看讲义</span></div>` : `<p class="small muted">${L.tx ? "这一课小野老师没有视频，讲义是跟着他写的文章来的。" : "小野老师没有讲到这一课，看讲义、做练习。"}</p>`}
    <div class="lay ${lay}">${yt.length ? videoHtml(yt) : ""}<section class="card rp"><div class="tabs" role="tablist">${tabs.map(([k, t]) => `<button role="tab" data-t="${k}">${t}</button>`).join("")}</div><div id="card"></div></section></div></div>`;
  const setLay = (l, keep) => { $(".lay").className = "lay " + l; $$("#lay [data-l]").forEach((x) => x.classList.toggle("on", x.dataset.l === l)); if (keep) pref("lay", l); };
  if (yt.length) { bindVideo(yt); setLay(lay); $$("#lay [data-l]").forEach((x) => (x.onclick = () => setLay(x.dataset.l, true))); }
  const paint = () => { const R = lesOf(n); $$(".tabs [data-t]").forEach((x) => { const [k, t, s] = TAB.find((a) => a[0] === x.dataset.t), K = keysOf(L, k), dn = K.filter((q) => resOf(n, k, q) != null).length; x.innerHTML = t + (s != null && (R.seen || []).includes(s) ? ` <span class="ok">✓</span>` : K.length ? ` <small>${dn}/${K.length}</small>` : ""); }); };
  const open = (k) => { stopSpeak(); if (!tabs.some((t) => t[0] === k)) k = "a"; $$(".tabs [data-t]").forEach((x) => { const on = x.dataset.t === k; x.classList.toggle("on", on); x.setAttribute("aria-selected", on); if (on) x.scrollIntoView({ block: "nearest", inline: "center" }); }); const R = lesOf(n); if (R.tab !== k) { R.tab = k; save(); } paint(); view[k](); };
  const jump = (k) => { open(k); const y = $(".rp").getBoundingClientRect().top; if (y < 0) scrollBy(0, y - 76); }, el = $("#card"), nextStep = (k) => tabs.slice(tabs.findIndex((t) => t[0] === k) + 1).find((t) => t[2] != null) || null;
  const endHtml = (k) => { const t = nextStep(k), R = lesOf(n), nl = D.lessons[n]; return R.done && !t ? doneHtml() : `<div class="next"><button class="go" data-nx="${t ? t[0] : ""}">${t ? `下一步：${t[1]}` : need(L).some((x) => !(R.seen || []).includes(x)) ? "去做还没做的一步" : nl ? "下一课" : "回到首页"}</button></div>`; };
  const doneHtml = () => { const nl = D.lessons[n], end = whole(b) && !seen("sum:" + b.id), r = Object.keys(S.r).filter((k) => S.r[k].due === addDays(today(), 1)).length; return `<div class="lead"><b>这一课学完了。</b>一句话记住：${esc(L.k)}</div>${r ? `<p class="small muted">明天要复习 ${r} 条，都是没答出来或答错的。</p>` : ""}${end ? "<p>这一章的课全部学完了，接下来不看书把整章说一遍。</p>" : nl ? `<p><b>下一课</b>　${esc(nl.b || nl.t)}</p>` : ""}<div class="next"><a class="go" href="#${end ? "sum-" + b.id : nl ? "lesson-" + nl.n : "today"}">${end ? "收拢这一章" : nl ? `学第 ${nl.n} 课：${esc(nl.t)}` : "回到首页"}</a></div><p><a class="act" href="#today">今天先到这里，回首页</a></p>`; };
  const bindEnd = () => { const x = $("[data-nx]", el); if (x) x.onclick = () => { const k = x.dataset.nx || tabs.find((t) => t[2] != null && !(lesOf(n).seen || []).includes(t[2]))?.[0]; k ? jump(k) : go(D.lessons[n] ? "lesson-" + (n + 1) : "today"); }; };
  // 一叠练习：上面的小方格能跳着做，做过的有颜色
  const deck = (k, s) => { const K = keysOf(L, k); let i = K.findIndex((x) => resOf(n, k, x) == null);
    const draw = () => { paint(); if (i < 0) return fin(); const key = K[i], v = key.slice(2), kind = key[0];
      el.innerHTML = `<div class="dots" aria-label="第几个">${K.map((x, j) => { const r = resOf(n, k, x); return `<button data-i="${j}" class="${r == null ? "" : r ? "ok" : "no"}${j === i ? " on" : ""}" aria-label="第 ${j + 1} 个">${j + 1}</button>`; }).join("")}</div><div id="qz"></div>`; $$(".dots button", el).forEach((d) => (d.onclick = () => { stopSpeak(); i = +d.dataset.i; draw(); }));
      const nx = (ok) => { stopSpeak(); if (RND[n + k]) RND[n + k][key] = ok ? 1 : 0; let j = K.findIndex((x, a) => a > i && resOf(n, k, x) == null); if (j < 0) j = K.findIndex((x) => resOf(n, k, x) == null); i = j; draw(); const y = el.getBoundingClientRect().top; if (y < 70) scrollBy(0, y - 130); }, rate = (ok, o = {}) => { answer(kind === "j" ? v : key, ok); grade(key, ok, o); save(); nx(ok); }, q = $("#qz"), label = K.some((x, a) => a !== i && resOf(n, k, x) == null) ? "下一个" : "做完了，看结果";
      if (kind === "p" || kind === "o") recall(q, ptOf(key), { full: false }, (ok) => rate(ok, { start: 2 }));
      if (kind === "j") judge(q, itemOf(v), { label }, rate); if (kind === "r") reading(q, readOf(v), { label }, rate); if (kind === "s") sort(q, L.sort[+v.split("-")[1]], { label }, rate);
      if (kind === "c" || kind === "t") cloze(q, key, { label }, rate); if (kind === "k") write(q, kijW(v), { label, onDone: (r) => nx(r.hit.every(Boolean)) }); if (kind === "x") write(q, lesW(+v), { label, onDone: (r) => nx(r.hit.every(Boolean)) }); };
    const fin = () => { step(L, s); paint(); const bad = K.filter((x) => !resOf(n, k, x)), tr = {}; if (k === "j") bad.forEach((x) => { const t = x[0] === "j" && itemOf(x.slice(2)).trap; if (t) tr[t] = (tr[t] || 0) + 1; });
      el.innerHTML = `<div class="stats" style="grid-template-columns:1fr 1fr"><div><b>${K.length - bad.length}<small> / ${K.length}</small></b><span>${k === "w" ? "每一块都写到" : k === "q" ? "说出来了" : "答对"}</span></div><div><b>${bad.length}</b><span>${bad.length ? "明天的复习再来" : "没有要补的"}</span></div></div>${Object.keys(tr).length ? `<p>错的地方：${Object.entries(tr).sort((a, b) => b[1] - a[1]).map(([t, c]) => `<b class="ja">${t}</b> ${c} 个（${esc(TRAP[t])}）`).join("；")}。</p>` : ""}<div class="row"><button class="btn" data-again>全部重做</button>${bad.length ? `<button class="btn" data-bad>只重做错的</button>` : ""}</div>${endHtml(k)}`;
      $("[data-again]", el).onclick = () => { RND[n + k] = {}; i = 0; draw(); }; if (bad.length) $("[data-bad]", el).onclick = () => { RND[n + k] = Object.fromEntries(K.filter((x) => !bad.includes(x)).map((x) => [x, 1])); i = K.indexOf(bad[0]); draw(); }; bindEnd(); upd(); };
    draw(); };
  const upd = () => { const x = states()(n); $("#stseg").innerHTML = ["", "now", "ok", "top"].map((a) => `<span class="${a === x ? "on " + (a === "top" ? "ok" : a) : ""}">${STN[a]}</span>`).join(""); };
  // 讲义里的一点。主线（跟着小野老师写的）下面能直接展开拓展里对应的那几点
  const ptFoot = (k, pg, more = "") => `<div class="tl">${pg.slice(0, 3).map((x) => `<span class="tg" title="《合格革命》${esc(x.g.t)}">书 p.${x.p} <span class="ja">${esc(x.t)}</span></span>`).join("")}${more}<button class="act" data-stuck="${k}">${S.stuck?.[k]?.on ? "✓ 已记进卡点本" : "没看懂，记进卡点本"}</button></div>`;
  const mainPt = (p, i) => `<article class="pnt" id="mt-${i}"><h3><span class="i">${i + 1}</span><span>${esc(p.t)}</span></h3>${ptBody(p)}${(p.x || []).length ? `<details class="ext"><summary>没看懂？看细一点的</summary>${p.x.map((j) => `<div class="exb">${pointHtml(L.pts[j])}</div>`).join("")}</details>` : ""}${ptFoot(`o:${n}-${i}`, bk.filter((x) => (x.pt ? x.pt.some((j) => (p.x || []).includes(j)) : !i)), p.src?.length ? `<button class="act" data-src="${p.src[0]}">看老师原文</button>` : `<span class="tg">补充</span>`)}</article>`;
  const extPt = (p, i, tag) => `<article class="pnt" id="pt-${i}"><h3><span class="i">${i + 1}</span><span>${esc(p.t)}</span>${tag ? ` <span class="tg">${tag}</span>` : ""}</h3>${ptBody(p)}${ptFoot(`p:${n}-${i}`, bk.filter((x) => x.b && (!x.pt || x.pt.includes(i))))}</article>`;
  const ptBody = (p) => `<div class="zh">${esc(p.zh)}</div>${p.tbl ? table(p.tbl) : ""}<ul class="terms">${p.terms.map(([j, y, z]) => `<li><button data-say="${esc(j)}"><b lang="ja">${esc(j)}</b><br><small><span lang="ja">${esc(y)}</span>　${esc(z)}</small></button></li>`).join("")}</ul>${p.q.length ? `<h4 class="oh">日文原文</h4>${p.q.map((q, j) => quoteHtml(p.qc[j], q)).join("")}` : `<div class="row">${p.a.map((c) => chip(c)).join("")}</div>`}`;
  let atSrc = 0; const bindPts = () => {
    $$("[data-stuck]", el).forEach((x) => (x.onclick = () => { const k = x.dataset.stuck, on = !S.stuck[k]?.on; S.stuck[k] = { t: Date.now(), on }; save(); x.textContent = on ? "✓ 已记进卡点本" : "没看懂，记进卡点本"; if (on) { const d = $("details.ext", x.closest(".pnt")); if (d) d.open = true; } }));
    $$("[data-src]", el).forEach((x) => (x.onclick = () => { atSrc = +x.dataset.src; jump("o"); })); $$("[data-to]", el).forEach((x) => (x.onclick = () => jump(x.dataset.to))); };
  const view = {
    a() {
      el.innerHTML = `<div class="lead">${esc(L.b)}</div>${mainOf(L).map((p, i) => (L.main ? mainPt(p, i) : extPt(p, i))).join("")}
        <div class="lead"><b>一句话</b>　${esc(L.k)}</div>${(lesOf(n).seen || []).includes(0) ? endHtml("a") : `<div class="next"><button class="go" data-read>讲义看完了，下一步：${nextStep("a")[1]}</button></div>`}`;
      bindPts(); const r = $("[data-read]", el); if (r) r.onclick = () => { step(L, 0); upd(); jump(nextStep("a")[0]); }; bindEnd();
    },
    e() { const on = new Set(L.main.flatMap((p) => p.x || [])); el.innerHTML = `<p class="small muted">原来那份更完整的讲义。讲义里没看懂的、想知道细节的，在这里找。</p>${L.pts.map((p, i) => extPt(p, i, on.has(i) ? "" : "讲义里没有")).join("")}<div class="next"><button class="go line" data-to="a">回到讲义</button></div>`; bindPts(); },
    o() { // 小野老师网站上的原页，直接在这里打开；不搬他的文字
      const U = L.tx.map(([t, u]) => [t, "https://gyosyo.info/" + encodeURI(u)]), to = (i) => { $$("[data-o]", el).forEach((b) => b.classList.toggle("on", +b.dataset.o === i)); $(".ono", el).innerHTML = `<iframe src="${esc(U[i][1])}" title="${esc(U[i][0])}" sandbox="allow-scripts allow-same-origin allow-popups allow-forms" referrerpolicy="no-referrer"></iframe>`; $("#olink").href = U[i][1]; const F = L.tx[i][2]; $(".ofix", el).innerHTML = F ? `<div class="lead"><b>和现行条文、判决对过，这篇这几处以这里为准</b><ul>${F.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""; };
      el.innerHTML = `<p class="small muted">小野老师自己网站上的原页（日文）。 <a class="act" id="olink" target="_blank" rel="noopener">新窗口打开</a></p>${U.length > 1 ? `<div class="cuts otx">${U.map(([t], i) => `<button class="pill" data-o="${i}"><span lang="ja">${esc(t)}</span></button>`).join("")}</div>` : `<h3 lang="ja">${esc(U[0][0])}</h3>`}<div class="ofix"></div><div class="ono"></div>`;
      $$("[data-o]", el).forEach((b) => (b.onclick = () => to(+b.dataset.o))); to(atSrc); atSrc = 0;
    },
    q: () => deck("q", 4), j: () => deck("j", 1), c: () => deck("c", 2), w: () => deck("w", 3),
    s() {
      const m = new Map(), add = (c, q) => { const k = srcId(c); if (!m.has(k)) m.set(k, { c, q: new Set() }); q && m.get(k).q.add(q); }; [...(L.main || []), ...L.pts].forEach((p) => { p.a.forEach((c) => add(c)); p.q.forEach((q, i) => add(p.qc[i], q)); }); L.items.forEach((i) => { const x = itemOf(i); x.cite.forEach((c, j) => add(c, x.quote[j])); });
      const N = L.items.map(itemOf); el.innerHTML = `<p class="small muted">这一课用到的全部条文、判例和讲义，${m.size} 个。画线的是课里引用的部分。</p><div class="srcs"><p class="muted">正在读原文…</p></div>`;
      needText().then(() => { const box = $(".srcs", el); if (!box) return; box.innerHTML = [...m.values()].map(({ c, q }) => { const x = src(c); if (!x) return ""; const k = N.filter((i) => i.cite.some((a) => srcId(a) === srcId(c))).length; return `<details><summary><span class="t"><b class="ja">${esc(x.a ? x.t + (x.c || "") : x.c)}</b>${x.a ? "" : `　<span class="small muted ja">${esc(x.t)}</span>`}</span><span class="sp"></span>${k ? `<span class="tg">本课真题 ${k} 肢</span>` : ""}</summary>${x.h ? `<p class="zh">${esc(x.h.f)}</p>` : ""}<div class="art" lang="ja">${hit(x.x, [...q])}</div><div class="row">${chip(c, [...q])}${hear([...q][0] || x.x)}</div></details>`; }).join(""); }, () => { $(".srcs", el).innerHTML = `<p>原文没读出来，可能是网络断了一下。换个标签再点回来试试。</p>`; });
    },
    m() { el.innerHTML = `<div class="mm"></div>`; const x = lesNode(L, true); x.c = "r"; delete x.h; tree($(".mm", el), x); },
    n() { const T = () => S.notes[n]?.x || ""; el.innerHTML = `<label class="small muted" for="memo">自己的笔记，写完自动存，会同步到别的设备</label><textarea id="memo" class="memo" placeholder="写点什么…">${esc(T())}</textarea><p class="small muted" id="ms"></p><h3>这一课没看懂的地方</h3>${Object.keys(S.stuck).filter((k) => S.stuck[k].on && +k.slice(2).split("-")[0] === n && ptOf(k)).map((k) => `<p>・${esc(ptOf(k).t)}</p>`).join("") || `<p class="small muted">没有。在讲义里点「没看懂，记进卡点本」就会出现在这里。</p>`}`; let h; $("#memo").oninput = (e) => { clearTimeout(h); const x = e.target.value; S.notes[n] = { t: Date.now(), x }; h = setTimeout(() => { save(); if ($("#ms")) $("#ms").textContent = "已存好"; }, 600); }; },
    t() { el.innerHTML = `<p>问这一课里没看懂的地方。AI 只看这一课的讲义和条文来回答。</p><div id="ask"></div><p id="noai" class="small muted">正在找 AI…</p>`; askBox($("#ask"), () => `【课】第${n}课 ${L.t}\n${[...(L.main || []), ...L.pts].map((p) => `■${p.t}\n${p.zh}`).join("\n")}\n\n${[...new Set(L.pts.flatMap((p) => p.a.map(srcText)))].join("\n\n")}`.slice(0, 24000), true); ai().then((s) => { const x = $("#noai"); if (x) x.innerHTML = s ? "" : `AI 没有连上。电脑上打开「启动.command」就能用；手机上要在<a href="#set">设置</a>里填一家的密钥。`; }); },
  };
  $$(".tabs [data-t]").forEach((x) => (x.onclick = () => open(x.dataset.t))); const ok = $("[data-ok]"); if (ok) ok.onclick = () => { const R = lesOf(n); R.done ||= today(); R.t = Date.now(); save(); upd(); };
  // 从书的小标题点进来（p＋拓展的第几点）：主线讲到了就去主线那一点，没有就去拓展
  const to = tab?.match(/^p(\d+)$/)?.[1], mi = to && L.main ? L.main.findIndex((p) => (p.x || []).includes(+to)) : -1; open(to ? (L.main && mi < 0 ? "e" : "a") : tab || R.tab || "a"); if (to) setTimeout(() => $(mi < 0 ? "#pt-" + to : "#mt-" + mi)?.scrollIntoView({ block: "start" }));
}
