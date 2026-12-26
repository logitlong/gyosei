// 学习指引（start）、每一章讲什么（ch-章）、章末收拢（sum-章）。框架卡 m:章-0（故事线）、m:章-1…（各节）进复习
import { $, $$, esc, D, chip } from "./ui.js?v=791f8a7448";
import { S, save, lesOf, grade } from "./store.js?v=791f8a7448";
import { blk, inB, done, cur, go, top, stageOf, byId, seen, mark, whole, chNo, secNo, has, koHtml, bookAt, states } from "./model.js?v=791f8a7448";
const app = () => $("#app"), pos = (b) => { const s = stageOf(b); return `<div class="crumbs"><span><a href="#toc-${s.id}">${esc(s.name)}</a> › 第 ${chNo(b)} 章</span></div>`; };
const ASK = { 憲法: "问3–7、41（多肢）", 行政法: "问8–26、42・43（多肢）、44（記述）", 民法: "问27–35、45・46（記述）", 商法: "问36–40", 基礎法学: "问1–2", 基礎知識: "问47–60。这里不到 24 分，直接不合格" };
const YT = "https://www.youtube.com/watch?v=", ytLi = (v) => `<li><a href="${YT}${esc(v.id)}"><span class="ja" lang="ja">${esc(v.t)}</span><small>${esc(v.by)}　${v.m} 分钟${v.y ? `　大约 ${v.y} 年前的` : ""}</small></a></li>`;
const secList = (b) => { const st = states(); return b.path.g.map((g) => `<p class="sub"><b>${secNo(g)}${esc(g.t)}</b>${g.p ? `<span class="pg num">p.${g.p}</span>` : `<span class="tg">网站加的</span>`}<span class="muted">${esc(g.s)}</span></p>${has(g) ? `<div class="pis">${D.lessons.slice(g.from - 1, g.to).map((l) => `<a class="pi${l === cur() ? " cur" : ""}" href="#lesson-${l.n}"><i class="st ${st(l.n)}"></i><span class="n num">${l.n}</span><span class="t">${esc(l.t)}</span></a>`).join("")}</div>` : ""}${koHtml(g, true)}`).join(""); };
const cards = (b) => [0, ...b.path.g.map((g, i) => (has(g) ? i + 1 : 0)).filter(Boolean)]; // 有课的节才出框架卡

// ---------- 先看全貌 ----------
const terms = (w) => `<ul class="terms">${w.map(([j, y, z]) => `<li><button data-say="${esc(j)}"><b lang="ja">${esc(j)}</b><br><small><span lang="ja">${esc(y)}</span>　${esc(z)}</small></button></li>`).join("")}</ul>`;
export function vStart() {
  const { facts, art, end, words, video: v } = D.start;
  app().innerHTML = `<div class="narrow"><h1>学习指引</h1><p>学法条之前，先弄清三件事：这个考试考什么、按什么顺序学、法条怎么读。</p>
    ${v ? `<section class="card"><h2>先看一个视频</h2><a class="vid" href="${esc(v.u)}"><b lang="ja">${esc(v.t)}</b><span class="small muted">${esc(v.by)}</span><span class="act">去 YouTube 看</span></a><p class="small">${esc(v.zh)}</p><p class="small">听不全没关系，下面几节把同样的事用中文写清楚了。先认这几个词，听的时候抓住它们：</p>${terms(v.words)}<details><summary>想看专门讲行政書士的频道</summary><a class="vid" href="${esc(v.more.u)}"><b lang="ja">${esc(v.more.t)}</b><span class="act">去 YouTube 看</span></a><p class="small">${esc(v.more.zh)}</p></details></section>` : ""}
    <section class="card"><h2>和《合格革命》一起用</h2><p>先看课，再翻书上同一节，最后回来做题。每一课上面写着书的第几分冊、第几页；目录里每一节也能点开，看书上每个小标题在哪一课。</p>${D.start.yuki.map(([u, t, m, zh]) => `<a class="vid" href="${YT}${esc(u)}"><b lang="ja">${esc(t)}</b><span class="small muted">ゆーき大学　${m} 分钟</span></a><p class="small">${esc(zh)}</p>`).join("")}<details><summary>有没有人照着这本书讲课</summary><p class="small">${esc(D.start.book.zh)}</p><a class="act" href="${esc(D.start.book.u)}">${esc(D.start.book.t)}</a></details></section>
    <section class="card"><h2>这个考试</h2><dl class="facts">${facts.map(([a, b, [c, q]]) => `<dt>${esc(a)}</dt><dd>${esc(b)}${D.texts ? chip(c, [q]) : ""}</dd>`).join("")}</dl>
    </section><section class="card"><h2>分在哪里</h2>${D.stages.map((x) => [x.name, x.pt, ASK[x.name]]).map(([s, p, w]) => `<div class="hb ${p > 70 ? "hot" : ""}"><span class="ja">${s}</span><span class="b"><i style="width:${(p / 112) * 100}%"></i></span><span class="v num">${p} 分</span><span class="x">${w}</span></div>`).join("")}
    </section><section class="card"><h2>按什么顺序学</h2><p>顺序和《合格革命》一样，六个部，一共 ${D.lessons.length} 课。翻到书的哪一节，网站就学哪几课。</p>${D.stages.map((s, i) => `<div class="stg"><b>${esc(s.bu)}　${esc(s.name)}</b><span class="small muted">${esc(s.vol)}　${s.ids.map((id) => esc(byId(id).zh)).join(" → ")}</span><p class="small">${esc(s.why)}</p></div>`).join("")}
    </section><section class="card"><h2>法条怎么读</h2><p>法条很长，但都由几块拼成。拿一条真的来拆，这是行政手続法 8 条 1 項：</p><div class="parts">${art[1].map(([x, z]) => `<div><span class="small">${esc(z)}</span><p lang="ja">${esc(x)}</p></div>`).join("")}</div>
    <p>真题的错误选项，常常是把其中一块换掉：换了“谁”，漏了例外，或者改了句尾。所以读条文时，一块一块地看。</p>
    <table><thead><tr><th>句尾</th><th>意思</th></tr></thead><tbody>${end.map(([a, b]) => `<tr><td class="ja" lang="ja">${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</tbody></table>
    ${terms(words)}
    </section><section class="card"><h2>每天怎么学</h2><ol class="how"><li><b>复习</b>：先把前几天没答出来的过一遍。</li><li><b>学一课</b>：听老师讲（有视频的课）→ 读中文讲义 → 自问 → 真题 ○× → 填空 → 写 40 字。</li><li><b>整题真题 3 题</b>：只出学过的课。</li><li><b>一章学完就收拢</b>：不看书把整章说一遍，再做这一章的真题。</li></ol><p>每天在首页点“开始今天”，它会按这个顺序带你走。想自己挑，就从「目录」进。</p></section>
    <div class="next still"><button class="go">${seen("start") ? "回到首页" : "看完了，学第 1 课"}</button></div></div>`;
  $(".next .go").onclick = () => { if (seen("start")) return go("today"); mark("start"); go("lesson-1"); };
}

// ---------- 章的开场 ----------
export function vCh(id) {
  const b = byId(id); if (!b) return go("today"); const P = b.path, Ls = inB(b), L = Ls.find((l) => !done(l.n)), v = D.vids?.[id] || [], yt = D.ytCh?.[id] || [], hr = v.reduce((a, x) => a + x[3], 0), st = stageOf(b), prev = D.blocks[D.blocks.indexOf(b) + 1];
  app().innerHTML = `<div class="${st.id}">${pos(b)}<h1>${esc(b.zh)}<small class="ja muted" style="font-size:14px;font-weight:500">　${esc(b.name)}</small></h1><p class="small bk">《合格革命》${esc(bookAt(b))}</p><div class="grid2"><section class="card"><p class="big" style="margin-top:0">${esc(P.ask)}</p><p class="zh">${esc(P.say)}</p><p class="small muted">${esc(P.pre)}</p><div class="next"><button class="go">${L ? `${done(Ls[0].n) ? "接着学" : "开始"}第 ${L.n} 课` : seen("sum:" + id) ? (prev ? `去下一章：${esc(prev.zh)}` : "回到首页") : "收拢这一章"}</button></div>${!L && seen("sum:" + id) ? `<p><a class="act" href="#sum-${id}">再收拢一遍</a></p>` : ""}</section>
    <section class="card"><h2>学完，你能做到</h2><ul class="can">${P.can.map((c) => `<li>${esc(c)}</li>`).join("")}</ul><h2>考试里占多少</h2><p class="small">${esc(b.note)}</p><div class="row"><a class="btn" href="#map-${id}">导图</a><a class="btn" href="#exam-${id}">这一章的真题</a></div></section></div>
    <section class="card"><h2>${P.g.filter((g) => g.k).length} 节，${Ls.length} 课</h2>${secList(b)}</section>
    ${yt.length ? `<section class="card"><h2>专门讲行政書士的免费视频</h2><p class="small muted">已经放进对应的课里，也可以从这里整段看。</p><ol class="vids">${yt.map(ytLi).join("")}</ol></section>` : ""}
    ${v.length ? `<details class="card"><summary>这一章对应的完整讲课（${v.length} 讲，约 ${Math.max(1, Math.round(hr / 60))} 小时）</summary><p class="small muted">司法試験予備試験合格講座，比这个考试需要的细。每一课的页面里已经切到对应的地方，想从头听整讲再用这里。</p><ol class="vids">${v.map(([s, n, t, m, u]) => `<li><a href="https://www.youtube.com/watch?v=${esc(u)}"><span class="ja" lang="ja">${esc(t)}</span><small>${esc(s)}第 ${n} 讲　${m} 分钟</small></a></li>`).join("")}</ol></details>` : ""}</div>`;
  $(".next .go").onclick = () => { if (L) { if (!seen("in:" + id)) mark("in:" + id); go("lesson-" + L.n); } else go(!seen("sum:" + id) ? "sum-" + id : prev ? "ch-" + prev.id : "today"); };
}

// ---------- 框架卡：收拢和复习共用 ----------
export function frame(el, id, i, label, f) {
  const b = byId(id), P = b.path, g = P.g[i - 1], Ls = g && D.lessons.filter((l) => l.n >= g.from && l.n <= g.to);
  el.innerHTML = `<div class="fade">${g ? `<h3>${esc(g.t)}</h3><p class="small muted">${esc(g.s)}</p><p>这一节有 ${Ls.length} 课。先不看答案，每一课用一句话说出来。</p><ol class="say">${Ls.map((l) => `<li><b>${esc(l.t)}</b></li>`).join("")}</ol>` : `<p class="small muted">这一章只回答一个问题</p><h3>${esc(P.ask)}</h3><p>先不看答案，从头到尾讲一遍：分几节，每节讲什么，为什么是这个顺序。</p>`}<button class="go line" data-show>说完了，对照</button></div>`;
  $("[data-show]", el).onclick = (e) => {
    if (g) $$(".say li", el).forEach((li, j) => { li.insertAdjacentHTML("beforeend", `<br><span class="fade">${esc(Ls[j].k)}</span>`); });
    e.currentTarget.outerHTML = `${g ? "" : `<div class="ans fade zh">${esc(P.say)}</div><ol class="say">${P.g.filter(has).map((x) => `<li><b>${esc(x.t)}</b><br><span>${esc(x.s)}</span></li>`).join("")}</ol>`}<div class="two"><button class="go line" data-r="0">没说全</button><button class="go" data-r="1">${esc(label || "都说出来了")}</button></div>`;
    $$("[data-r]", el).forEach((x) => (x.onclick = () => f(x.dataset.r === "1")));
  };
}
export function vSum(id, at) {
  const b = byId(id); if (!b) return go("today"); if (!whole(b)) return go("ch-" + id);
  const R = lesOf("sum:" + id), K = cards(b), N = K.length, i = Math.min(at ?? (seen("sum:" + id) ? 0 : R.i || 0), N), ex = D.exam.filter((q) => q.b === id), nx = D.blocks[D.blocks.indexOf(b) + 1]; if (R.i !== i) { R.i = i; R.t = Date.now(); save(); }
  app().innerHTML = `<div class="narrow ${stageOf(b).id}">${pos(b)}<h1>收拢：${esc(b.zh)}</h1>${i < N ? `<div class="bar"><i style="width:${(i / N) * 100}%"></i></div><section class="card" id="card"></section><div class="row"><span class="small muted num">${i + 1} / ${N}</span>${i ? `<button class="btn" data-back>上一个</button>` : ""}</div>` : `<p>整章说完了。没说全的，明天的复习会再来。</p><h2>自己检查这三件</h2><ul class="can">${b.path.can.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>${ex.length ? `<p>最后用这一章的 ${ex.length} 道整题真题验收。不用一次做完，每天做几道就行。</p>` : ""}<div class="next">${ex.length ? `<button class="go" data-e>做这一章的真题</button>` : `<button class="go" data-n>回到首页</button>`}</div>${nx ? `<p><a class="act" href="#ch-${nx.id}">下一章：${esc(nx.zh)}</a></p>` : ""}`}</div>`;
  if (i) $("[data-back]") && ($("[data-back]").onclick = () => { vSum(id, i - 1); top(); });
  if (i < N) return frame($("#card"), id, K[i], "", (ok) => { grade(`m:${id}-${K[i]}`, ok, { start: 1 }); save(); vSum(id, i + 1); top(); });
  mark("sum:" + id); if ($("[data-e]")) $("[data-e]").onclick = () => go("exam-" + id); else $("[data-n]").onclick = () => go("today");
}
