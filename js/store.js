// 学习记录：先存在这台设备的浏览器里；填了令牌，再合并到私有仓库 gyosei-study 的 progress 分支（progress.json）。学习地图也读那一份。
// 两台设备的记录逐条合并：同一条留较新的；次数和用时按设备分开记，不会互相覆盖。
import { today, addDays } from "./ui.js?v=791f8a7448";
import { L2, P2 } from "./mig.js?v=791f8a7448";
import { createCloud, LOCAL } from "./cloud.js?v=791f8a7448";
const KEY = "gyosei-v1", GAP = [1, 3, 7, 16, 35];
const blank = () => ({ v: 2, les: {}, ans: {}, r: {}, q: {}, w: {}, days: {}, rev: {}, notes: {}, stuck: {}, mock: {} });
export let S = blank(); export const draft = {};
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } } };
const dev = ls.get("gyosei-dev") || Math.random().toString(36).slice(2, 8); ls.set("gyosei-dev", dev);
export const status = { local: true }; let onSync = () => {};
export const setOnSync = (f) => { onSync = f; };
const stable = (x) => Array.isArray(x) ? `[${x.map(stable).join()}]` : x && typeof x === "object" ? `{${Object.keys(x).filter((k) => x[k] !== undefined).sort().map((k) => JSON.stringify(k) + ":" + stable(x[k])).join()}}` : JSON.stringify(x ?? null);
const later = (x, y) => (y.t || 0) > (x.t || 0) || ((y.t || 0) === (x.t || 0) && x !== y && stable(y) > stable(x)); // 时间相同也要两边选出同一个，不然两台设备会来回写
const newer = (a = {}, b = {}) => { const o = { ...a }; for (const k in b) if (!o[k] || later(o[k], b[k])) o[k] = b[k]; return o; };
const maxDev = (a = {}, b = {}) => { const o = structuredClone(a); for (const d in b) for (const k in b[d]) (o[d] ||= {})[k] = Math.max(o[d][k] || 0, b[d][k]); return o; };
const union = (a = {}, b = {}) => { const o = { ...a }; for (const k in b) o[k] = [...new Map([...(b[k] || []), ...(o[k] || [])].map((x) => [x.at, x])).values()].sort((x, y) => x.at - y.at).slice(-5); return o; };
// 第 2 版：课的顺序改成《合格革命》的目录顺序，课号全变了。旧记录里的课号在这里换成新的；章的框架卡重写了，不带过来
export function up(s) {
  if (!s || (s.v || 1) > 1 || typeof s !== "object") return s; const o = { ...s, v: 2, les: {}, notes: {}, stuck: {}, ans: {}, r: {}, w: {} };
  const key = (k) => { const m = k.match(/^([pcsx]):(\d+)(?:-(\d+))?$/); if (!m) return /^m:/.test(k) ? null : k; const t = L2[m[2]] || []; if (m[1] === "p" && P2[`${m[2]}-${m[3]}`]) return "p:" + P2[`${m[2]}-${m[3]}`]; return t.length === 1 ? `${m[1]}:${t[0]}${m[3] ? "-" + m[3] : ""}` : null; };
  for (const f of ["les", "notes"]) for (const n in s[f] || {}) { if (/^\d+$/.test(n)) (L2[n] || []).forEach((x) => { o[f][x] = structuredClone(s[f][n]); }); else if (!/:b\d/.test(n)) o[f][n] = s[f][n]; }
  for (const f of ["ans", "r", "stuck"]) for (const k in s[f] || {}) { const x = key(k); if (x) o[f][x] = s[f][k]; }
  for (const k in s.w || {}) { const m = k.match(/^L(\d+)$/), t = m && L2[m[1]]; if (!m) o.w[k] = s.w[k]; else if (t) o.w["L" + t.at(-1)] = s.w[k]; } return o;
}
export function merge(a, b) {
  a = up(a); b = up(b);
  const les = {}; for (const n of new Set([...Object.keys(a.les || {}), ...Object.keys(b.les || {})])) {
    const x = a.les?.[n], y = b.les?.[n], w = !x ? y : !y ? x : later(x, y) ? y : x, ms = {};
    for (const s of [x?.ms, y?.ms]) for (const d in s || {}) ms[d] = Math.max(ms[d] || 0, s[d]);
    les[n] = { ...w, ms, done: [x?.done, y?.done].filter(Boolean).sort()[0] || null, seen: [...new Set([...(x?.seen || []), ...(y?.seen || [])])].sort() };
  }
  return { v: 2, les, ans: newer(a.ans, b.ans), r: newer(a.r, b.r), q: union(a.q, b.q), w: union(a.w, b.w), days: maxDev(a.days, b.days), rev: maxDev(a.rev, b.rev), notes: newer(a.notes, b.notes), stuck: newer(a.stuck, b.stuck), mock: newer(a.mock, b.mock) };
}
const local = () => { status.local = ls.set(KEY, JSON.stringify(S)) && ls.set(KEY + "-draft", JSON.stringify(draft)); };
export function boot() {
  try { S = merge(blank(), JSON.parse(ls.get(KEY) || '{"v":2}')); } catch { S = blank(); }
  try { Object.assign(draft, JSON.parse(ls.get(KEY + "-draft") || "{}")); } catch {}
}
export const cloud = createCloud({ app: "gyosei", repo: "logitlong/gyosei-study", tokenKey: "gyosei.token", // 行政書士单独用一个令牌，不和簿記、ITパスポート 共用
  getState: () => S, setState: (x) => { S = merge(S, x); local(); onSync(true); }, valid: (x) => !!x && typeof x.les === "object" && typeof x.r === "object", merge: (_, a, b) => merge(a, b), wait: 60000 });
cloud.onChange(() => onSync(false));
export const ONLINE = !LOCAL;
export function save() { local(); cloud.touch(); }
export const saveLocal = () => local();
// 课文和真题：本机版直接读文件，线上版用令牌从私有仓库读
export const data = async (f) => { if (LOCAL) { const r = await fetch(`data/${f}.json`); if (!r.ok) throw Error(f); return r.json(); } const x = await cloud.get(`public/data/${f}.json`); if (!x) throw Error(`没有 ${f}`); return x; };

// ---- 记录 ----
export const lesOf = (n) => (S.les[n] ||= { t: 0, done: null, ms: {}, seen: [] });
export const lesMs = (n) => Object.values(S.les[n]?.ms || {}).reduce((a, b) => a + b, 0);
export function answer(id, ok) { const a = S.ans[id], t = Date.now(); S.ans[id] = { t, f: a ? a.f : ok ? 1 : 0, n: (a?.n || 0) + 1, k: (a?.k || 0) + (ok ? 1 : 0), last: ok ? 1 : 0 }; }
// 复习：答错或猜的明天再来；之后按 1・3・7・16・35 天拉开。start = 第一次就会时从第几格开始（不给 = 不排）
export function grade(key, ok, { guess = false, start = null } = {}) {
  const r = S.r[key], t = Date.now(), d = today();
  if (!r) { if (ok && !guess) { if (start != null) S.r[key] = { t, b: start, due: addDays(d, GAP[start]), miss: 0 }; return; } S.r[key] = { t, b: 0, due: addDays(d, 1), miss: ok ? 0 : 1 }; return; }
  if (ok && !guess) { const b = r.b + 1; S.r[key] = { t, b, due: b >= GAP.length ? null : addDays(d, GAP[b]), miss: r.miss }; }
  else S.r[key] = { t, b: 0, due: addDays(d, 1), miss: (r.miss || 0) + (ok ? 0 : 1) };
}
export const CAP = 15;
const revToday = () => Object.values(S.rev[today()] ? { x: S.rev[today()] } : {}).flatMap((x) => Object.values(x)).reduce((a, b) => a + b, 0);
export const revDone = revToday;
export function revCount() { const d = (S.rev[today()] ||= {}); d[dev] = (d[dev] || 0) + 1; }
export const dueAll = () => { const t = today(); return Object.entries(S.r).filter(([, v]) => v.due && v.due <= t).sort((a, b) => a[1].due.localeCompare(b[1].due) || a[1].t - b[1].t).map(([k]) => k); };
export const dueToday = () => dueAll().slice(0, Math.max(0, CAP - revToday()));
export function tick(lesson, sec = 1) { const d = (S.days[today()] ||= {}); d[dev] = (d[dev] || 0) + sec; if (lesson) { const l = lesOf(lesson); l.ms ||= {}; l.ms[dev] = (l.ms[dev] || 0) + sec; } }
export const dayMin = (d) => Object.values(S.days[d] || {}).reduce((a, b) => a + b, 0) / 60;
