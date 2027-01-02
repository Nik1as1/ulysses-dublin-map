// 伴读：把一章排成页面，跟着滚动认出正在读哪一段
import { $, S, PL, CH, phone, calm, esc } from './state.js'
import { follow, paint, setFollow } from './map.js'
import { showCard } from './card.js'
import { setHash } from './route.js'

const EP = {}, TEXT = {}, jobs = {}
export const ep = () => EP[S.ch.n]
export const noteOf = key => { const [si, id] = key.split('/'); return ep().scenes[si].notes.find(x => x[0] === id) }
// 一章的伴读和原文，翻到才取；已经有了就返回 null
export function load(c) {
  if (c.done !== 'full' || EP[c.n]) return null
  const file = String(c.n).padStart(2, '0')
  return jobs[c.n] ||= Promise.all([
    import(`../data/ep${file}.js`),
    fetch(`data/text/${c.n}.json`).then(r => { if (!r.ok) throw Error(r.status); return r.json() }),
  ]).then(([m, t]) => { TEXT[c.n] = t; EP[c.n] = m.default }).catch(e => { delete jobs[c.n]; throw e })
}

const icon = d => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`
const CLOCK = icon('M10 2.8a7.2 7.2 0 1 0 0 14.4 7.2 7.2 0 0 0 0-14.4zM10 6v4.2l2.8 1.8'), PIN = icon('M10 17.5s5.6-5.2 5.6-9.4a5.6 5.6 0 0 0-11.2 0c0 4.2 5.6 9.4 5.6 9.4zM10 10a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 0 0 0 3.8z')
// 正文里可点的词用 span：真 button 不能跟着文字换行
const rich = (s, si) => esc(s)
  .replace(/\[(\w+)\|([^\]]+)\]/g, (_, id, t) => `<span role="button" tabindex="0" class="pl ${PL[id].kind}" data-p="${id}">${t}</span>`)
  .replace(/\{(\w+)\|([^}]+)\}/g, (_, id, t) => `<span role="button" tabindex="0" class="gl" data-n="${si}/${id}">${t}</span>`)
const paras = s => TEXT[S.ch.n].slice(s.p[0], s.p[1] + 1)

export function render() {
  const c = S.ch, beats = S.beats = []
  let h = `<div class="chead"><div class="no">第 ${c.n} 章<small>也译作“${c.alt}”</small></div><h1>${c.zh}</h1><p class="meta"><span>${CLOCK}${c.span}</span><span>${PIN}${c.place}</span></p>`
  if (c.done === 'full') {
    const e = ep()
    h += e.intro.map(t => `<p>${t}</p>`).join('') + (e.note ? `<p class="box">${e.note}</p>` : '')
      + (e.people?.length ? '<div class="box"><h3>出场的人</h3><dl class="people">' + e.people.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('') + '</dl></div>' : '') + '</div>'
    e.scenes.forEach((s, si) => {
      const T = paras(s)
      h += `<section class="scene" data-s="${si}"><h2><span>${si + 1}</span>${s.title}</h2>`
      for (const b of s.beats) { h += `<p class="beat${b.cut ? ' cut' : b.mock || b.trip ? ' cut mock' : ''}" data-b="${beats.length}">${b.cut ? '<small>同一时刻，别处</small>' : b.mock ? `<small>换了腔调：${b.mock}</small>`  : b.tone ? `<small class="tone">腔调：${b.tone}</small>` : b.ask ? `<small class="ask">${b.ask}</small>` : b.trip ? `<small>幻觉${b.trip === true ? '' : '：' + b.trip}</small>` : ''}${rich(b.t, si)}</p>`; beats.push({ ...b, ids: [...b.t.matchAll(/\[(\w+)\|/g)].map(m => m[1]), body: b.body || s.body, scene: si }) }
      h += `<div class="more"><p class="look"><b>留意</b>${s.look}</p>
        <details><summary>注释 <span>${s.notes.length} 条</span></summary><dl class="notes">${s.notes.map(n => `<dt>${n[3]}<i lang="en">${esc(n[2])}</i></dt><dd>${n[4]}</dd>`).join('')}</dl></details>
        <details data-en="${si}"><summary>英文原文 <span>第 ${T.find(x => x.a).a}–${T.findLast(x => x.b).b} 行</span></summary><div class="en" lang="en"></div></details></div></section>`
    })
  } else h += `<p>${c.sum}</p><p class="box">这一章的伴读和打卡点还没做，地图上先标出它主要发生在哪里。</p></div>`
  const nx = CH[c.n]
  h += `<div class="next">${c.n > 1 ? `<button type="button" class="btn" data-c="${c.n - 1}">上一章</button>` : ''}${nx ? `<button type="button" class="btn solid" data-c="${nx.n}">下一章：${nx.zh}</button>` : ''}</div>`
  h += `<p class="about">伴读和注释是 Claude 写的，没有专家审过。<a href="https://github.com/Nik1as1/ulysses-dublin-map/issues" target="_blank" rel="noopener">发现错处，点这里说</a> · <a href="https://github.com/Nik1as1/ulysses-dublin-map/blob/main/CREDITS.md" target="_blank" rel="noopener">来源和许可</a></p>`
  $('text').innerHTML = h
  $('text').querySelectorAll('.beat').forEach((el, i) => { beats[i].el = el })
  $('text').querySelectorAll('[data-en]').forEach(d => d.addEventListener('toggle', () => { if (d.open) fillEnglish(d) }))
  $('scenebar').hidden = c.done !== 'full'
  if (c.done === 'full') $('sceneList').innerHTML = ep().scenes.map((s, i) => `<button type="button" data-goto="${i}"><b>${i + 1}</b>${s.title}</button>`).join('')
}
function fillEnglish(d) {
  const box = d.querySelector('.en'), si = +d.dataset.en, s = ep().scenes[si]
  if (box.childElementCount) return
  box.innerHTML = paras(s).map(p => {
    let t = p.t
    for (const n of s.notes) if (n[1] === p.i) t = t.replace(esc(n[2]), m => `<span role="button" tabindex="0" class="gl" data-n="${si}/${n[0]}">${m}</span>`)
    return `<p${p.h ? ' class="hd"' : p.v ? ' class="v"' : ''}><b>${p.a ?? ''}</b>${t}</p>`
  }).join('')
}

// ── 读到哪一段 ──
let held = false, settle = 0, goal = null, goalT, timer
const line = box => phone.matches ? 110 : Math.min(box.clientHeight * .36, 300) // 从上往下多远算“正在读”
export function onScroll() {
  if (!S.beats.length || held) return
  const box = $('scroll'), y = box.getBoundingClientRect().top + line(box)
  let i = 0
  for (let k = 0; k < S.beats.length; k++) if (S.beats[k].el.getBoundingClientRect().top <= y) i = k
  if (i !== S.cur) setBeat(i)
}
function setBeat(i) {
  S.beats[S.cur]?.el.classList.remove('on')
  S.cur = i
  const b = S.beats[i]
  b.el.classList.add('on')
  $('grip').style.setProperty('--p', (i + 1) / S.beats.length * 100 + '%')
  if (S.ch.done === 'full') {
    const L = ep().scenes
    $('sceneNow').innerHTML = `<b>${b.scene + 1} / ${L.length}</b>${L[b.scene].title}`
    $('prevScene').disabled = !b.scene; $('nextScene').disabled = b.scene === L.length - 1
    $('sceneList').querySelectorAll('button').forEach((x, k) => k === b.scene ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'))
  }
  if (S.open && S.following) showCard(b.at)
  paint()
  clearTimeout(timer)
  timer = setTimeout(() => { setHash(false); follow() }, 160) // 滚得快时不追着每一段跑
}
export const still = () => clearTimeout(timer) // 这一次先别让地图跟过去
export function toBeat(i, smooth = true) {
  const el = S.beats[i]?.el; if (!el) return
  const s = $('scroll'), top = s.scrollTop + el.getBoundingClientRect().top - s.getBoundingClientRect().top - line(s) + 30
  s.scrollTo({ top, behavior: smooth && !calm.matches ? 'smooth' : 'instant' })
  if (i === S.cur) follow() // 本来就停在这一段，不会滚动，地图也要回来
}
// 连点几下就往后跳几个场景
export function step(n) {
  goal = Math.min(Math.max((goal ?? S.beats[S.cur].scene) + n, 0), ep().scenes.length - 1)
  clearTimeout(goalT); goalT = setTimeout(() => { goal = null }, 1600)
  setFollow(true)
  toBeat(S.beats.findIndex(b => b.scene === goal))
}
export const toScene = i => { goal = null; step(i - S.beats[S.cur].scene) }
export const forget = () => { goal = null } // 自己动手滚了，就不再按刚才的目标往下数

// 换章后摆到第几段。上一章的平滑滚动可能还没停，会把新的一章带偏：先摆好，等两帧再摆正一次
export function place(beat) {
  goal = null; held = false; $('scroll').scrollTop = 0
  if (beat) toBeat(beat, false)
}
export function hold() {
  const top = $('scroll').scrollTop, my = ++settle; held = true
  requestAnimationFrame(() => requestAnimationFrame(() => { if (my === settle) { $('scroll').scrollTo({ top, behavior: 'instant' }); held = false } }))
}
