// 入口：读数据、按 #名字 切页面、记学习时间
import { $, $$, esc, D, stopSpeak, needText, setText } from "./ui.js?v=04befd6c44";
import { boot, setOnSync, tick, save, saveLocal, cloud, data as J, ONLINE } from "./store.js?v=04befd6c44";
import { vSet, gate } from "./set.js?v=04befd6c44";
import * as P from "./pages.js?v=04befd6c44";
import { vStart, vCh, vSum } from "./path.js?v=04befd6c44";
const route = () => (location.hash.slice(1) || "today").toLowerCase();
let lesson = 0, full = false, bad = "", grant = false; // full＝全部数据到了；没到之前只有「今天」能看
setText(() => J("text"));
async function load() {
  bad = "";
  try {
    const [e, k, l, w, y, c] = await Promise.all(["exam", "kijutsu", "lessons", "law", "syllabus", "cases"].map(J));
    Object.assign(D, { exam: e.exam, items: e.items, tashi: e.tashi, kij: k, blocks: l.blocks, lessons: l.lessons, lec: l.lec, vids: l.vids, texts: l.texts || [], law: w, syl: y, cases: c }); full = true; needText().catch(() => {});
  } catch (e) { bad = ONLINE ? e.message : "可能是网络断了一下。"; grant = !!e.grant; }
}
const wait = () => { $("#app").innerHTML = bad ? `<p>内容没读出来。${esc(bad)}</p><div class="row"><button class="act" data-again>再读一次</button>${grant ? `<a class="act" href="https://github.com/settings/personal-access-tokens">打开 GitHub 的令牌页面</a>` : ""}<a class="act" href="#set">看设置</a></div>` : `<p class="muted">正在读内容…</p>`; const b = $("[data-again]"); if (b) b.onclick = () => { b.disabled = true; if (!D.blocks) return location.reload(); load().then(render); }; };
function render() {
  const h = route(); stopSpeak(); const sh = $("#sheet"); if (sh.open) sh.close(); let m; lesson = 0;
  const tab = /^(q-|exam)/.test(h) ? "exam" : /^w/.test(h) ? "write" : /^law/.test(h) ? "law" : /^(map|toc)$/.test(h) ? "map" : "today";
  $$("#nav a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + tab));
  if (h === "set") { vSet(); $("#foot").innerHTML = ""; return scrollTo(0, 0); }
  if (!full && !(tab === "today" && !/^(lesson|review|ch-|sum-)/.test(h) && D.blocks)) return wait();
  if ((m = h.match(/^lesson-(\d+)$/))) { lesson = +m[1]; P.vLesson(lesson); }
  else if (h === "start") vStart(); else if ((m = h.match(/^ch-(b\d+)$/))) vCh(m[1]); else if ((m = h.match(/^sum-(b\d+)$/))) vSum(m[1]);
  else if (h === "review") P.vReview(); else if ((m = h.match(/^exam(?:-(b\d+))?$/))) P.vExam(m[1]); else if ((m = h.match(/^q-(r\d-\d+)$/))) P.vQ(m[1]);
  else if (h === "write") P.vWrite(); else if ((m = h.match(/^w-(r\d-\d+)$/))) P.vW(m[1]);
  else if (h === "law") P.vLaw(); else if ((m = h.match(/^law-([\d-]+)$/))) P.vLaw(m[1]); else if (h === "map") P.vMap(); else if (h === "toc") P.vToc(); else P.vToday();
  $("#foot").innerHTML = P.footHtml(); scrollTo(0, 0);
}
async function start() {
  boot(); document.body.classList.toggle("onmac", !ONLINE);
  if (ONLINE && !cloud.token()) await gate();
  const core = await J("core").catch((e) => { bad = e.message; return null; }); if (core && !full) Object.assign(D, core);
  render(); addEventListener("hashchange", render); load().then(() => { if (route() !== "set" && (bad || !core || !/^(today|start)$/.test(route()))) render(); });
  setOnSync((changed) => { if (route() !== "set") $("#foot").innerHTML = P.footHtml(); if (changed && route() === "today" && D.blocks) P.vToday(); }); cloud.sync();
  let act = Date.now(), n = 0; for (const t of ["pointerdown", "keydown", "scroll", "input"]) addEventListener(t, () => { act = Date.now(); }, { passive: true, capture: true });
  setInterval(() => { if (document.visibilityState !== "visible" || Date.now() - act > 120e3 || route() === "today") return; tick(lesson); if (++n % 15 === 0) saveLocal(); if (n % 120 === 0) save(); }, 1000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { saveLocal(); save(); } });
}
start();
