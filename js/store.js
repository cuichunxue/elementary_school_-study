// 学習記録。すべてこのブラウザの localStorage だけに保存する。
import { ANIMALS } from './data/animals.js';
const KEY = 'tamagoSchool.v1';
export const EGG_COST = 15;
export const MAX_WRONG = 60;
export const fresh = () => ({ grade: 0, mute: false, feed: 0, animals: [], best: {}, stats: {}, wrong: [], days: {} });

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && typeof s === 'object') return { ...fresh(), ...s };
  } catch { /* こわれた記録・保存不可のときは最初から */ }
  return fresh();
}
export const state = load();
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* プライベートモード等 */ } }
export function reset() { for (const k of Object.keys(state)) delete state[k]; Object.assign(state, fresh()); save(); }

export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function today() {
  return state.days[dayKey()] ||= { correct: 0, total: 0, games: [], stars3: 0, done: [] };
}
export function streak() {
  let n = 0; const d = new Date();
  if (!state.days[dayKey(d)]?.total) d.setDate(d.getDate() - 1); // 今日まだでも、きのうまでの記録は残る
  while (state.days[dayKey(d)]?.total) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export const MISSIONS = [
  { id: 'c15', text: '15もん せいかいする', goal: 15, now: t => t.correct },
  { id: 'g2', text: '2しゅるいの ゲームで あそぶ', goal: 2, now: t => t.games.length },
  { id: 's3', text: 'ほし3つを 1かい とる', goal: 1, now: t => t.stars3 },
];
export const MISSION_FEED = 5;
function checkMissions() {
  const t = today(), won = MISSIONS.filter(m => !t.done.includes(m.id) && m.now(t) >= m.goal);
  for (const m of won) { t.done.push(m.id); state.feed += MISSION_FEED; }
  return won;
}

export function recordAnswer(ok, item, { fromReview = false } = {}) {
  const t = today(), s = state.stats[item.subject] ||= { correct: 0, total: 0 };
  t.total++; s.total++;
  if (ok) {
    t.correct++; s.correct++; state.feed++;
    if (fromReview) state.wrong = state.wrong.filter(w => w.q !== item.q);
  } else if (!state.wrong.some(w => w.q === item.q)) {
    const { subject, q, a, choices, ex } = item;
    state.wrong = [...state.wrong, { subject, q, a, choices, ex }].slice(-MAX_WRONG);
  }
  save();
}
export function recordGame(id, { score, stars }) {
  const t = today(), k = `${id}:${state.grade}`, old = state.best[k];
  if (!t.games.includes(id)) t.games.push(id);
  if (stars === 3) t.stars3++;
  const isBest = !old || score > old.score;
  state.best[k] = { score: Math.max(score, old?.score || 0), stars: Math.max(stars, old?.stars || 0) };
  const missions = checkMissions(); save();
  return { isBest, missions };
}
// ダブりなし。15えさで、まだいない動物が必ず1ぴき生まれる。
export function hatch() {
  const left = ANIMALS.filter(a => !state.animals.includes(a.id));
  if (state.feed < EGG_COST || !left.length) return null;
  const a = left[Math.floor(Math.random() * left.length)];
  state.feed -= EGG_COST; state.animals.push(a.id); save();
  return a;
}
export function starsFor(correct, total, goal) {
  const rate = total ? correct / total : 0;
  if (correct >= goal && rate >= .9) return 3;
  if (correct >= goal / 2 && rate >= .7) return 2;
  return correct ? 1 : 0;
}
