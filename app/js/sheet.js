// 手机上的抽屉：正文盖在地图上，可以拖到三个高度
import { $, phone } from './state.js'
import { follow, labels, placeEdge } from './map.js'

const stage = document.querySelector('.stage'), read = document.querySelector('.read')
const NEXT = { low: ['mid', '继续读'], mid: ['full', '只看书'], full: ['mid', '看地图'] }
let snap = 'mid'
const px = s => s === 'full' ? stage.clientHeight : s === 'low' ? 112 : Math.round(stage.clientHeight * .56)
export const sheet = () => snap
export const cover = () => Math.min(px(snap), px('mid')) // 正文盖住地图多高，按该停的高度算，不量动画走到哪；全屏读的时候按半屏算
function sheetTo(s) {
  const was = snap
  snap = s; stage.dataset.sheet = s
  stage.style.setProperty('--sheet', px(s) + 'px')
  $('sheetBtn').textContent = NEXT[s][1]
  if (phone.matches && s !== was) setTimeout(() => { follow(was === 'full'); labels(); placeEdge() }, 300)
}
export const sheetNext = () => sheetTo(NEXT[snap][0])
export const showMap = () => { if (phone.matches && snap === 'full') sheetTo('mid') } // 要看地图时先把正文放下来

// 上下拖一个东西：拖过几个像素才算，不影响点按
export function drag(el, { move, end }) {
  let a = null
  el.addEventListener('pointerdown', e => { if (phone.matches && e.isPrimary) a = { id: e.pointerId, y: e.clientY, last: e.clientY, t: e.timeStamp, v: 0, live: false } })
  el.addEventListener('pointermove', e => {
    if (!a || e.pointerId !== a.id) return
    const dy = e.clientY - a.y, dt = e.timeStamp - a.t
    if (!a.live) { if (Math.abs(dy) < 7) return; a.live = true; try { el.setPointerCapture(a.id) } catch { /* 手指已经抬起 */ } }
    if (dt > 0) a.v = .5 * a.v + .5 * (e.clientY - a.last) / dt
    a.last = e.clientY; a.t = e.timeStamp
    move(dy)
  })
  const up = e => {
    if (!a || e.pointerId !== a.id) return
    const { live, last, y, v, t } = a; a = null
    if (!live) return
    const eat = c => { c.stopPropagation(); c.preventDefault() } // 拖完那一下不算点
    end(last - y, e.timeStamp - t > 90 ? 0 : v)
    addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 80)
  }
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
}
let from = 0
drag($('grip'), {
  move(dy) {
    if (!stage.classList.contains('dragging')) { from = read.offsetHeight; stage.classList.add('dragging') }
    stage.style.setProperty('--sheet', Math.min(Math.max(from - dy, 96), stage.clientHeight) + 'px')
  },
  end(dy, v) {
    stage.classList.remove('dragging')
    const h = from - dy, L = ['low', 'mid', 'full'] // 甩一下就去那个方向的下一档，慢慢放就停在最近的一档
    sheetTo(v < -.45 ? L.find(s => px(s) > h - 4) || 'full' : v > .45 ? L.findLast(s => px(s) < h + 4) || 'low'
      : L.reduce((a, b) => Math.abs(px(b) - h) < Math.abs(px(a) - h) ? b : a))
  },
})
const fit = () => sheetTo(snap)
addEventListener('resize', fit); phone.addEventListener('change', fit)
fit()
