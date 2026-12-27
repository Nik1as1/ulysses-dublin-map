// 正文字号：四档，记在浏览器里
import { $, S } from './state.js'
import { toBeat } from './read.js'

const KEY = 'ulysses.size.v1', SIZE = [['小', .9], ['标准', 1], ['大', 1.15], ['特大', 1.3]]
$('sizes').innerHTML = SIZE.map(([t], i) => `<button type="button" data-size="${i}">${t}</button>`).join('')
function show(i) {
  document.documentElement.style.setProperty('--z', SIZE[i][1])
  ;[...$('sizes').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i))
}
export function setSize(i) {
  show(i)
  if (S.beats.length) toBeat(S.cur, false) // 字一变，正在读的那段就跑开了，拉回来
  try { localStorage.setItem(KEY, i) } catch { /* 存不下，这次照样管用 */ }
}
let kept = 1
try { kept = +(localStorage.getItem(KEY) ?? 1) } catch { /* 读不到就用标准 */ }
show(SIZE[kept] ? kept : 1)
