// 换章、网址、接着上次读
import { $, S, CH, PL, has, phone } from './state.js'
import { load, render, onScroll, place, hold, still } from './read.js'
import { centre, drawChapter, layerFor, moveTo, onReady, paint, setFollow, stop } from './map.js'
import { closeCard, showCard } from './card.js'
import { say } from './tip.js'

const LAST = 'ulysses.last.v1' // 上次读到哪，下次打开接着读
let want = 0
export async function goChapter(n, { beat = 0, at, card, push = true } = {}) {
  const c = CH[n - 1], my = ++want; if (!c) return
  const job = load(c)
  if (job) {
    try { await job } catch { if (my === want) say('这一章没读出来。看看网络，再点一次。'); return }
    if (my !== want) return // 等的时候又点了别的章
  }
  stop() // 上一章的镜头还在飞就先停下
  if ($('note').matches(':popover-open')) $('note').hidePopover()
  S.ch = c; S.cur = -1; S.stick = false
  render()
  setFollow(true)
  document.querySelectorAll('#chapters button').forEach(b => {
    const on = +b.dataset.c === n
    on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')
    b.firstElementChild.textContent = on ? `${b.dataset.c} ${CH[b.dataset.c - 1].zh}` : b.dataset.c
    if (on) b.scrollIntoView({ block: 'nearest', inline: 'center' })
  })
  $('tocNow').textContent = `第 ${n} 章 ${c.zh}`
  document.title = `${c.zh} · 尤利西斯 · 都柏林`
  layerFor(c)
  drawChapter()
  if (at) beat = S.beats.findIndex(b => b.at === at)
  beat = Math.min(Math.max(beat | 0, 0), Math.max(S.beats.length - 1, 0))
  place(beat)
  closeCard()
  onScroll() // 先定好读到哪，再开卡片，不然卡片会被正文盖掉
  if (S.beats.length && (card === undefined ? !phone.matches : card)) { showCard(card || S.beats[beat][beat ? 'at' : 'body']); paint() }
  if (card && card !== S.beats[S.cur]?.at) { still(); onReady(() => S.open === card && centre(PL[card])) } // 链接里的卡片不是正在读的这一段，地图要移到卡片那里
  setHash(push)
  hold()
  if (!S.beats.length) moveTo([[c.lat, c.lon]], 12)
  const nx = CH[n]; if (nx) setTimeout(() => load(nx)?.catch(() => {}), 2500) // 下一章先备着
}
export function setHash(push) {
  const h = `#${S.ch.n}/${Math.max(S.cur, 0)}${S.open ? '/' + S.open : ''}`
  try {
    if (location.hash !== h) history[push ? 'pushState' : 'replaceState'](null, '', h)
    localStorage.setItem(LAST, h)
  } catch { /* 换得太勤 Safari 会拒绝；存不下就不记 */ }
}
export function fromHash() {
  let h = /^#\d/.test(location.hash) ? location.hash : '' // 扫码进来时后面跟的是口令，不是章节
  if (!h) {
    try { h = localStorage.getItem(LAST) || '' } catch { /* 读不到就从头开始 */ }
    if (/^#\d+\/\d+/.test(h) && !/^#1\/0(\/|$)/.test(h)) say(phone.matches ? '接着上次读到的地方。' : '接着上次读到的地方。点左上角的书名回到开头。')
  }
  const [n, b, p] = h.slice(1).split('/')
  return goChapter(CH[n - 1] ? +n : 1, { beat: +b || 0, card: has(p) && PL[p].ep === +n ? p : (n ? null : undefined), push: false })
}
