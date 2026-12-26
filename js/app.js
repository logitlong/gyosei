// 入口：读数据、按 #名字 切页面、顶栏和底栏、记学习时间
import { $, $$, esc, D, stopSpeak, needText, setText } from "./ui.js?v=0035a8ba30";
import { S, boot, setOnSync, tick, save, saveLocal, cloud, status, data as J, ONLINE, dueToday } from "./store.js?v=0035a8ba30";
import { vSet, gate } from "./set.js?v=0035a8ba30";
import { mac } from "./ai.js?v=0035a8ba30";
import { vToday, vToc, vMap } from "./home.js?v=0035a8ba30";
import { vLesson, closeVideo } from "./lesson.js?v=0035a8ba30";
import { vExam, vRun, vQ, vWrong, vReview, vWrite, vW, stopRun } from "./exam.js?v=0035a8ba30";
import { vLaw, vTerms, vCmp, vPoints, vFind, vStats, find } from "./refs.js?v=0035a8ba30";
import { vStart, vCh, vSum } from "./path.js?v=0035a8ba30";
import { wrongQ } from "./model.js?v=0035a8ba30";
const route = () => { const h = location.hash.slice(1) || "today"; return h.startsWith("find-") ? h : h.toLowerCase(); };
let lesson = 0, full = false, bad = "", grant = false; // full＝全部数据到了
setText(() => J("text"));
async function load() {
  bad = "";
  try {
    const [e, k, l, w, y, c] = await Promise.all(["exam", "kijutsu", "lessons", "law", "syllabus", "cases"].map(J));
    Object.assign(D, { exam: e.exam, items: e.items, tashi: e.tashi, kij: k, blocks: l.blocks, lessons: l.lessons, lec: l.lec, vids: l.vids, texts: l.texts || [], law: w, syl: y, cases: c }); full = true; needText().catch(() => {});
  } catch (e) { bad = ONLINE ? e.message : "可能是网络断了一下。"; grant = !!e.grant; }
}
const wait = () => { $("#app").innerHTML = bad ? `<div class="card narrow"><p>内容没读出来。${esc(bad)}</p><div class="row"><button class="btn pri" data-again>再读一次</button>${grant ? `<a class="btn" href="https://github.com/settings/personal-access-tokens">打开 GitHub 的令牌页面</a>` : ""}<a class="btn" href="#set">看设置</a></div></div>` : `<p class="muted">正在读内容…第一次打开要多等几秒。</p>`; const b = $("[data-again]"); if (b) b.onclick = () => { b.disabled = true; if (!D.blocks) return location.reload(); load().then(render); }; };
// ---------- 顶栏・底栏 ----------
const NAV = [["today", "首页"], ["toc", "目录"], ["map", "导图"], ["review", "今日复习"], ["exam", "过去问"], ["write", "記述"], ["law", "条文判例"], ["terms", "用语"], ["cmp", "对比表"], ["points", "考点"], ["stats", "统计"]];
const IC = { today: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', toc: '<path d="M5 6h14M5 12h14M5 18h8"/>', review: '<path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4M12 8v4l3 2"/>', exam: '<path d="M6 4h12v16H6zM9 11l2 2 4-4"/>', more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>' };
const tabOf = (h) => (/^(lesson|ch|sum|toc)/.test(h) ? "toc" : /^(exam|q-|run|wrong)/.test(h) ? "exam" : /^w(rite|-)/.test(h) ? "write" : h.split("-")[0]);
function chrome() {
  const on = tabOf(route()), n = { review: D.lessons ? dueToday().length : 0, exam: D.exam ? wrongQ().length : 0 }, bg = (k) => (n[k] ? `<span class="badge">${n[k]}</span>` : ""), a = ([k, t]) => `<a href="#${k}" class="${k === on ? "on" : ""}">${t}${bg(k)}</a>`;
  $("#nav").innerHTML = NAV.map(a).join(""); $("#tabbar").innerHTML = [["today", "首页"], ["toc", "目录"], ["review", "复习"], ["exam", "过去问"]].map(([k, t]) => `<a href="#${k}" class="${k === on ? "on" : ""}"><svg viewBox="0 0 24 24">${IC[k]}</svg>${t}${bg(k)}</a>`).join("") + `<button id="mb" class="${["today", "toc", "review", "exam"].includes(on) ? "" : "on"}" aria-expanded="false"><svg viewBox="0 0 24 24">${IC.more}</svg>更多</button>`;
  const more = $("#more"); $("#mb").onclick = (e) => { more.hidden = !more.hidden; e.currentTarget.setAttribute("aria-expanded", String(!more.hidden)); if (more.hidden) return; more.innerHTML = `<form class="find"><input type="search" aria-label="搜索，或者查条文" placeholder="搜索，或者写「民法94条」"></form>${NAV.filter(([k]) => !["today", "toc", "review", "exam"].includes(k)).map(a).join("")}<a href="#wrong">错题・卡点</a><a href="#start">学习指引</a><a href="#set">同步和 AI</a>`; bindFind($("form", more)); };
}
const bindFind = (f) => (f.onsubmit = (e) => { e.preventDefault(); const v = $("input", f).value.trim(); $("#more").hidden = true; if (v && full) find(v); });
function syncDot() { const c = cloud.status; $("#sync .dot").className = "dot " + (!status.local || c.state === "error" ? "no" : cloud.token() ? "ok" : ""); $("#sync").title = !status.local ? "这个浏览器不让存数据" : c.state === "error" ? `没同步上：${c.error}` : cloud.token() ? "已经和 GitHub 同步" : "还没填令牌，进度只在这台设备"; }
const foot = () => { const c = cloud.status; $("#foot").innerHTML = `<p>${!status.local ? "这个浏览器不让存数据，关掉页面进度会丢。" : c.state === "error" ? `没同步上：${esc(c.error)} 进度先存在这台设备，下次再合并。` : cloud.token() ? "进度存在这台设备，也同步到你的 GitHub。" : "进度只存在这台设备的浏览器里。填一次令牌，几台设备就能同步。"}　<a href="#start">学习指引</a>　<a href="#set">同步和 AI 设置</a>　<a class="mac" href="http://localhost:4100">学习地图</a></p><p>试题的著作权属于行政書士試験研究センター，这个页面只供自己学习，请不要公开分享。</p>`; };
// ---------- 页面 ----------
const PG = [[/^lesson-(\d+)(?:-(\w))?$/, (n, t) => { lesson = +n; vLesson(+n, t); }], [/^toc(?:-(s\d))?$/, vToc], [/^map(?:-([sb]\d+))?$/, vMap], [/^ch-(b\d+)$/, vCh], [/^sum-(b\d+)$/, (b) => vSum(b)], [/^start$/, vStart], [/^review$/, vReview], [/^exam(?:-(\w+))?$/, vExam], [/^run$/, vRun], [/^q-(r\d-\d+)$/, vQ], [/^wrong$/, vWrong], [/^write$/, vWrite], [/^w-(r\d-\d+)$/, vW], [/^law(?:-(\w+))?$/, vLaw], [/^terms(?:-(s\d))?$/, vTerms], [/^cmp(?:-(s\d))?$/, vCmp], [/^points(?:-(s\d))?$/, vPoints], [/^stats(?:-(s\d))?$/, vStats], [/^find-(.+)$/, (v) => { let x = v; try { x = decodeURIComponent(v); } catch {} vFind(x); }]];
let prev = "";
function render() {
  const h = route(); stopSpeak(); closeVideo(); stopRun(); $("#more").hidden = true; const sh = $("#sheet"); if (sh.open) sh.close(); lesson = 0; const same = prev.split("-")[0] === h.split("-")[0] && /^(toc|map|terms|cmp|points|stats|law)/.test(h); prev = h;
  if (h === "set") { vSet(); $("#foot").innerHTML = ""; } else if (!full) wait(); else { let m; const p = PG.find(([r]) => (m = h.match(r))); p ? p[1](...m.slice(1)) : vToday(); foot(); }
  chrome(); syncDot(); if (!same) scrollTo(0, 0);
}
function bindTop() {
  const root = document.documentElement, set = (k, v) => { try { v ? localStorage.setItem("gyosei." + k, v) : localStorage.removeItem("gyosei." + k); } catch {} };
  $("#theme").onclick = () => { const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; root.dataset.theme = dark ? "light" : "dark"; set("theme", root.dataset.theme); };
  $("#font").onclick = () => { const Z = ["1", "1.1", "1.2", "0.92"], z = Z[(Z.indexOf(root.style.getPropertyValue("--zoom") || "1") + 1) % Z.length]; root.style.setProperty("--zoom", z); set("zoom", z); }; bindFind($("#find"));
  addEventListener("click", (e) => { if (!$("#more").hidden && !e.target.closest("#more,#mb")) $("#more").hidden = true; });
}
async function start() {
  boot(); document.body.classList.toggle("onmac", !ONLINE); bindTop(); if (ONLINE && !cloud.token()) { await gate(); }
  const core = J("core").then((c) => { if (!full) Object.assign(D, c); }).catch(() => {}); addEventListener("hashchange", render); render(); await Promise.all([core, load()]); if (route() !== "set") render(); else chrome();
  setOnSync((changed) => { syncDot(); if (route() !== "set") foot(); if (changed && full) { chrome(); if (/^(today|toc|stats)/.test(route())) render(); } }); cloud.sync();
  mac().then((ok) => { const a = $("#aist"); a.classList.toggle("ok", ok); a.textContent = ok ? "Claude 已连接" : "AI 没连接"; });
  let act = Date.now(), n = 0; for (const t of ["pointerdown", "keydown", "scroll", "input"]) addEventListener(t, () => { act = Date.now(); }, { passive: true, capture: true });
  const watching = () => $(".subs .on") && $(".pl iframe"); setInterval(() => { if (document.visibilityState !== "visible" || (Date.now() - act > 120e3 && !watching()) || /^(today|set|start)$/.test(route())) return; tick(lesson); if (++n % 15 === 0) saveLocal(); if (n % 120 === 0) save(); }, 1000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { saveLocal(); save(); } });
}
start();
