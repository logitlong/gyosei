// 主线：先看全貌（start）→ 每一章的开场（ch-章）→ 课 → 章末收拢（sum-章）。框架卡 m:章-0（故事线）、m:章-1…（各节）进复习
import { $, $$, esc, D, today, chip } from "./ui.js?v=b862fcad48";
import { S, save, lesOf, grade } from "./store.js?v=b862fcad48";
import { SUBJ, blk, inB, done, cur, go, top, row } from "./pages.js?v=b862fcad48";
const app = () => $("#app");
export const stageOf = (b) => D.stages.find((s) => s.ids.includes(b.id)), byId = (id) => D.blocks.find((b) => b.id === id);
export const secOf = (n) => { const b = blk(n), i = b.path.g.findIndex((g) => n >= g.from && n <= g.to); return { b, i, g: b.path.g[i] }; };
export const seen = (k) => !!S.les[k]?.done;
export const mark = (k) => { const x = lesOf(k); x.done ||= today(); x.t = Date.now(); save(); };
export const whole = (b) => inB(b).every((l) => done(l.n)); // 这一章的课全学完了
export const crumb = (n) => { const { b, g } = secOf(n); return `<p class="crumb"><a href="#ch-${b.id}">${esc(stageOf(b).name)} › ${esc(b.zh)} › ${esc(g.t)}</a></p>`; };
const pos = (b) => { const s = stageOf(b); return `${esc(s.name)}　第 ${s.ids.indexOf(b.id) + 1} 章／共 ${s.ids.length} 章`; };

// ---------- 全部路线（今天页和全貌页共用） ----------
export const route = () => `<div class="route">${D.stages.map((s) => `<section><h3>${esc(s.name)}<small>${esc(s.zh)}　约 ${s.pt} 分</small></h3><ol>${s.ids.map((id) => { const b = byId(id), Ls = inB(b), nd = Ls.filter((l) => done(l.n)).length, now = b === blk(cur()?.n || 1); return `<li><a href="#ch-${id}"${now ? ' class="now"' : ""}><b>${esc(b.zh)}</b><span class="st ${nd === Ls.length ? "ok" : ""}">${nd === Ls.length ? (seen("sum:" + id) ? "✓ 收拢完" : "课学完了") : nd ? `${nd}/${Ls.length} 课` : `${Ls.length} 课`}</span><span class="s">${esc(b.path.ask)}</span></a></li>`; }).join("")}</ol></section>`).join("")}</div>`;
export const secList = (b) => b.path.g.map((g, i) => `<div class="sec"><h3><span class="num">${i + 1}</span>${esc(g.t)}</h3><p class="small muted">${esc(g.s)}</p><ul class="les">${D.lessons.filter((l) => l.n >= g.from && l.n <= g.to).map(row).join("")}</ul></div>`).join("");

// ---------- 先看全貌 ----------
const terms = (w) => `<ul class="terms">${w.map(([j, y, z]) => `<li><button data-say="${esc(j)}"><b lang="ja">${esc(j)}</b><br><small><span lang="ja">${esc(y)}</span>　${esc(z)}</small></button></li>`).join("")}</ul>`;
export function vStart() {
  const { facts, art, end, words, video: v } = D.start, nx = D.stages[0].ids[0];
  app().innerHTML = `<h1>先看全貌</h1><p>学法条之前，先弄清三件事：这个考试考什么、按什么顺序学、法条怎么读。</p>
    ${v ? `<h2>先看一个视频</h2><a class="vid" href="${esc(v.u)}"><b lang="ja">${esc(v.t)}</b><span class="small muted">${esc(v.by)}</span><span class="act">去 YouTube 看</span></a><p class="small">${esc(v.zh)}</p><p class="small">听不全没关系，下面几节把同样的事用中文写清楚了。先认这几个词，听的时候抓住它们：</p>${terms(v.words)}<details><summary>还想要一套从头讲到尾的视频</summary><a class="vid" href="${esc(v.more.u)}"><b lang="ja">${esc(v.more.t)}</b><span class="act">去 YouTube 看</span></a><p class="small">${esc(v.more.zh)}</p></details>` : ""}
    <h2>这个考试</h2><dl class="facts">${facts.map(([a, b, [c, q]]) => `<dt>${esc(a)}</dt><dd>${esc(b)}${D.texts ? chip(c, [q]) : ""}</dd>`).join("")}</dl>
    <h2>分在哪里</h2>${SUBJ.map(([s, p, w]) => `<div class="hb ${p > 70 ? "hot" : ""}"><span class="ja">${s}</span><span class="b"><i style="width:${(p / 112) * 100}%"></i></span><span class="v num">${p} 分</span><span class="x">${w}</span></div>`).join("")}
    <h2>按什么顺序学</h2><p>分六段，一共 ${D.lessons.length} 课。分多的在前，后面要用到的先学。</p>${D.stages.map((s, i) => `<div class="stg"><b>${i + 1}　${esc(s.name)}</b><span class="small muted">${s.ids.map((id) => esc(byId(id).zh)).join(" → ")}</span><p class="small">${esc(s.why)}</p></div>`).join("")}
    <h2>法条怎么读</h2><p>法条很长，但都由几块拼成。拿一条真的来拆，这是行政手続法 8 条 1 項：</p><div class="parts">${art[1].map(([x, z]) => `<div><span class="small">${esc(z)}</span><p lang="ja">${esc(x)}</p></div>`).join("")}</div>
    <p>真题的错误选项，常常是把其中一块换掉：换了“谁”，漏了例外，或者改了句尾。所以读条文时，一块一块地看。</p>
    <table><thead><tr><th>句尾</th><th>意思</th></tr></thead><tbody>${end.map(([a, b]) => `<tr><td class="ja" lang="ja">${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</tbody></table>
    ${terms(words)}
    <h2>每天怎么学</h2><ol class="how"><li><b>复习</b>：先把前几天的说一遍。</li><li><b>学一课</b>：看懂规则 → 判断真题的选项 → 原句填空 → 写 40 字。</li><li><b>一章学完就收拢</b>：不看书把整章说一遍，再做这一章的整题真题。</li></ol><p>每天点“开始今天”，它会按这个顺序带你走。</p>
    <div class="next still"><button class="go">${seen("start") ? "回到今天" : "看完了，进第一章"}</button></div>`;
  $(".next .go").onclick = () => { if (seen("start")) return go("today"); mark("start"); go("ch-" + nx); };
}

// ---------- 章的开场 ----------
export function vCh(id) {
  const b = byId(id); if (!b) return go("today"); const P = b.path, Ls = inB(b), L = Ls.find((l) => !done(l.n)), v = D.vids?.[id] || [], hr = v.reduce((a, x) => a + x[3], 0), st = stageOf(b), prev = D.blocks[D.blocks.indexOf(b) + 1];
  app().innerHTML = `<p class="small muted" style="margin:0">${pos(b)}</p><h1>${esc(b.zh)}</h1><p class="small muted ja" lang="ja">${esc(b.name)}</p>
    ${st.ids[0] === id ? `<p class="small">${esc(st.name)}：${esc(st.why)}</p>` : ""}
    <p class="big">${esc(P.ask)}</p><p class="zh">${esc(P.say)}</p>
    <h2>为什么现在学它</h2><p>${esc(P.pre)}</p>
    <h2>学完，你能做到</h2><ul class="can">${P.can.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
    <h2>路线：${P.g.length} 节，${Ls.length} 课</h2>${secList(b)}
    <h2>考试里占多少</h2><p class="small">${esc(b.note)}</p>
    ${v.length ? `<details><summary>想听完整的讲课（${v.length} 讲，约 ${Math.max(1, Math.round(hr / 60))} 小时）</summary><p class="small muted">日语讲座，是给司法考试用的，比这个考试需要的细。不听也学得完，课文里已经写全了。要听就从头听整讲，按这个顺序：</p><ol class="vids">${v.map(([s, n, t, m, u]) => `<li><a href="https://www.youtube.com/watch?v=${esc(u)}"><span class="ja" lang="ja">${esc(t)}</span><small>${esc(s)}第 ${n} 讲　${m} 分钟</small></a></li>`).join("")}</ol></details>` : ""}
    <div class="next"><button class="go">${L ? `${done(Ls[0].n) ? "接着学" : "开始"}第 ${L.n} 课` : seen("sum:" + id) ? (prev ? `去下一章：${esc(prev.zh)}` : "回到今天") : "收拢这一章"}</button></div>${!L && seen("sum:" + id) ? `<p><a class="act" href="#sum-${id}">再收拢一遍</a></p>` : ""}`;
  $(".next .go").onclick = () => { if (L) { if (!seen("in:" + id)) mark("in:" + id); go("lesson-" + L.n); } else go(!seen("sum:" + id) ? "sum-" + id : prev ? "ch-" + prev.id : "today"); };
}

// ---------- 框架卡：收拢和复习共用 ----------
export function frame(el, id, i, label, f) {
  const b = byId(id), P = b.path, g = P.g[i - 1], Ls = g && D.lessons.filter((l) => l.n >= g.from && l.n <= g.to);
  el.innerHTML = `<div class="fade">${g ? `<h3>${esc(g.t)}</h3><p class="small muted">${esc(g.s)}</p><p>这一节有 ${Ls.length} 课。先不看答案，每一课用一句话说出来。</p><ol class="say">${Ls.map((l) => `<li><b>${esc(l.t)}</b></li>`).join("")}</ol>` : `<p class="small muted">这一章只回答一个问题</p><h3>${esc(P.ask)}</h3><p>先不看答案，从头到尾讲一遍：分几节，每节讲什么，为什么是这个顺序。</p>`}<button class="go line" data-show>说完了，对照</button></div>`;
  $("[data-show]", el).onclick = (e) => {
    if (g) $$(".say li", el).forEach((li, j) => { li.insertAdjacentHTML("beforeend", `<br><span class="fade">${esc(Ls[j].k)}</span>`); });
    e.currentTarget.outerHTML = `${g ? "" : `<div class="ans fade zh">${esc(P.say)}</div><ol class="say">${P.g.map((x) => `<li><b>${esc(x.t)}</b><br><span>${esc(x.s)}</span></li>`).join("")}</ol>`}<div class="two"><button class="go line" data-r="0">没说全</button><button class="go" data-r="1">${esc(label || "都说出来了")}</button></div>`;
    $$("[data-r]", el).forEach((x) => (x.onclick = () => f(x.dataset.r === "1")));
  };
}
export function vSum(id, at) {
  const b = byId(id); if (!b) return go("today"); if (!whole(b)) return go("ch-" + id);
  const R = lesOf("sum:" + id), N = b.path.g.length + 1, i = Math.min(at ?? (seen("sum:" + id) ? 0 : R.i), N), ex = D.exam.filter((q) => q.b === id), nx = D.blocks[D.blocks.indexOf(b) + 1]; if (R.i !== i) { R.i = i; R.t = Date.now(); save(); }
  app().innerHTML = `<p class="small muted" style="margin:0">${pos(b)}</p><h1>收拢：${esc(b.zh)}</h1>${i < N ? `<div class="bar"><span class="num">${i + 1} / ${N}</span>${i ? "<button data-back>上一个</button>" : ""}</div><div id="card"></div>` : `<p>整章说完了。没说全的，明天的复习会再来。</p><h2>自己检查这三件</h2><ul class="can">${b.path.can.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>${ex.length ? `<p>最后用这一章的 ${ex.length} 道整题真题验收。不用一次做完，每天做几道就行。</p>` : ""}<div class="next">${ex.length ? `<button class="go" data-e>做这一章的真题</button>` : `<button class="go" data-n>回到今天</button>`}</div>${nx ? `<p><a class="act" href="#ch-${nx.id}">下一章：${esc(nx.zh)}</a></p>` : ""}`}`;
  if (i) $("[data-back]") && ($("[data-back]").onclick = () => { vSum(id, i - 1); top(); });
  if (i < N) return frame($("#card"), id, i, "", (ok) => { grade(`m:${id}-${i}`, ok, { start: 1 }); save(); vSum(id, i + 1); top(); });
  mark("sum:" + id); if ($("[data-e]")) $("[data-e]").onclick = () => go("exam-" + id); else $("[data-n]").onclick = () => go("today");
}
