// 设置：同步（访问令牌）和 AI。线上版第一次打开时，先填令牌才读得到课文
import { $ } from "./ui.js?v=b862fcad48";
import { cloud, ONLINE } from "./store.js?v=b862fcad48";
import { mountAI } from "./aicore.js?v=b862fcad48";
import { mac, resetAI } from "./ai.js?v=b862fcad48";
export function vSet() {
  $("#app").innerHTML = `<h1>同步和 AI 设置</h1><h2>同步</h2><p>进度和课文都在你的私有仓库 gyosei-study。每台设备填一次令牌，进度就会自动合并，学习地图也能读到。</p><div id="sync"></div>
    <h2>AI</h2><p>默认用你电脑上登录的 Claude，要先在电脑上双击「启动.command」。手机上要用的话，选一家填密钥。不用 AI 也能学完全部内容。</p><div id="aiset"><p class="muted">正在看电脑上的 Claude…</p></div><p class="row"><a class="act" href="#today">回到今天</a></p>`;
  cloud.panel($("#sync"), (ok) => { if (ok) location.reload(); else if (ONLINE) location.reload(); });
  mac().then((ok) => { const el = $("#aiset"); if (el) mountAI(el, { prefix: "gyosei", local: ok, noLocal: ONLINE ? "没连上，电脑上要开着启动.command" : "没连上", onChange: resetAI }); });
}
export const gate = () => new Promise((ok) => {
  $("#app").innerHTML = `<h1>行政書士学习站</h1><p>这个网址谁都能打开，但课文和真题只有你能看。每台设备填一次访问令牌就行。</p><div id="sync"></div>`;
  cloud.panel($("#sync"), (y) => { if (y) ok(); });
});
