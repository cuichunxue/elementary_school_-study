// 小さなDOMヘルパー。文字列は必ずテキストとして入れる。
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter(x => x != null && x !== false));
  return el;
}
export function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
let t;
export function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(t); t = setTimeout(() => el.classList.remove('show'), 2600);
}
// 画面を離れたら全部止まるタイマー置き場
export function timers() {
  const set = new Set(); let dead = false;
  return {
    after(ms, fn) { if (dead) return; const id = setTimeout(() => { set.delete(id); fn(); }, ms); set.add(id); },
    stop() { dead = true; set.forEach(clearTimeout); set.clear(); },
  };
}
