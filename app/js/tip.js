// 地图上方的提示：一句话，可以带按钮
import { $ } from './state.js'
let timer
export function say(text, { stay = false, acts = [] } = {}) {
  const m = $('mapMsg'), p = document.createElement('p')
  p.textContent = text
  m.replaceChildren(p, ...acts.map(([label, run]) => {
    const b = document.createElement('button')
    b.type = 'button'; b.className = 'btn'; b.textContent = label
    b.addEventListener('click', () => { m.hidden = true; run() })
    return b
  }))
  if (stay) {
    const x = document.createElement('button')
    x.type = 'button'; x.className = 'ico'; x.ariaLabel = '关掉提示'; x.innerHTML = '<svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15"/></svg>'
    x.addEventListener('click', () => { m.hidden = true })
    m.append(x)
  }
  m.hidden = false
  clearTimeout(timer)
  if (!stay) timer = setTimeout(() => { m.hidden = true }, 5000)
}
// 收起提示；给了文字就只收那一句
export const hush = text => { const m = $('mapMsg'); if (!text || m.firstElementChild?.textContent === text) m.hidden = true }
