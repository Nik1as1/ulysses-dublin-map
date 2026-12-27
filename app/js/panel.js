// 弹出来的东西：十八章目录、地点和打卡、放大照片、注释
import { $, S, CH, PL, PHOTO, KIND, esc, km, far } from './state.js'
import { MARK, markOf, anyMark, count, exportMarks, importMarks } from './marks.js'
import { compare, showCard } from './card.js'
import { paint, reveal } from './map.js'
import { goChapter, setHash } from './route.js'
import { noteOf, toBeat } from './read.js'
import { here } from './locate.js'
import { showMap } from './sheet.js'

const X = '<button type="button" class="ico" data-close aria-label="关掉"><svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15"/></svg></button>'
const open = d => { if (!d.open) d.showModal() }

// ── 注释 ──
export function showNote(btn) {
  const n = noteOf(btn.dataset.n), el = $('note')
  el.innerHTML = `<b>${n[3]}</b><i lang="en">${esc(n[2])}</i><p>${n[4]}</p>`
  el.showPopover()
  const r = btn.getClientRects()[0], w = el.offsetWidth, h = el.offsetHeight
  el.style.left = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), innerWidth - w - 12) + 'px'
  el.style.top = (r.bottom + h + 14 < innerHeight ? r.bottom + 8 : Math.max(8, r.top - h - 8)) + 'px'
}

// ── 放大照片 ──
export function big(keys) {
  const k = keys.split(','), d = $('big'), f = PHOTO[k[0]]
  d.style.setProperty('--r', f.w / f.h)
  d.innerHTML = (k[1] ? compare(...k) : `<img src="${f.src}" alt="${f.date}的照片">`) + `<div class="cap"><span>${k.map(x => `${PHOTO[x].date}，${esc(PHOTO[x].author)}`).join(' ／ ')}</span>${X}</div>`
  open(d)
}

// ── 目录（手机上用）──
export function toc() {
  const d = $('toc')
  d.innerHTML = `<div class="in" tabindex="-1" autofocus><h2>十八章${X}</h2><div class="rows">${CH.map(c => `<button type="button" data-c="${c.n}" ${c === S.ch ? 'aria-current="page"' : ''}><b>${c.n}</b><span>${c.zh}<small>${c.span} · ${c.pin || c.place}</small></span>${c.done === 'full' ? '' : '<em>没写</em>'}</button>`).join('')}</div></div>`
  open(d)
  d.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' })
}

// ── 地点和打卡 ──
let scope = 'ch'
const SCOPE = { ch: '这一章', all: '全部', mine: '打过卡的' }
export function places(msg = '', to = scope) {
  scope = to
  const d = $('check'), me = here()
  let L = Object.entries(PL).filter(([id, p]) => scope === 'ch' ? p.ep === S.ch.n : !p.same && (scope === 'all' || Object.keys(markOf(id)).length))
  if (me) L = L.map(x => [...x, km(me, x[1])]).sort((a, b) => a[2] - b[2])
  const row = ([id, p, km]) => { const m = Object.keys(MARK).filter(t => markOf(id)[t]).map(t => MARK[t]).join('、'); return `<li><button type="button" data-open="${id}"><span class="pl ${p.kind}">${p.zh}</span><small>${scope === 'ch' ? KIND[p.kind] : `第 ${p.ep} 章`}${m ? ' · <b>' + m + '</b>' : ''}</small>${km === undefined || p.sure === 'symbolic' ? '' : `<em>${far(km)}</em>`}</button></li>` }
  const none = { ch: '这一章还没有打卡点。', mine: '还没有打卡。点开一张地点卡片，下面有“读到了、想去、去过”。' }[scope]
  d.innerHTML = `<div class="in" tabindex="-1" autofocus><h2>地点和打卡${X}</h2>
    <div class="chips" role="group" aria-label="看哪些">${Object.entries(SCOPE).map(([k, t]) => `<button type="button" data-scope="${k}" aria-pressed="${k === scope}">${t}${k === 'mine' && count() ? ' ' + count() : ''}</button>`).join('')}</div>
    ${msg ? `<p role="status">${msg}</p>` : ''}${me ? '<p>按离你远近排。</p>' : ''}
    ${L.length ? `<ul>${L.map(row).join('')}</ul>` : `<p>${none}</p>`}
    <p>记录只存在这个浏览器里，换电脑、换手机前先导出。</p>
    <div class="acts"><button type="button" class="btn" data-export ${anyMark() ? '' : 'disabled'}>导出</button><button type="button" class="btn" data-import>导入</button></div></div>`
  open(d)
}
export const doExport = exportMarks
export const doImport = () => importMarks(msg => places(msg, 'mine'))

// 从清单、提示里打开一个地点：不在这一章就先换章
export async function openPlace(id) {
  $('check').close()
  const p = PL[id]
  if (p.ep !== S.ch.n) return goChapter(p.ep, { at: id, card: id })
  const i = S.beats.findIndex(b => b.at === id)
  if (i >= 0) toBeat(i, false)
  showMap(); showCard(id); paint(); setHash(false); reveal(p)
}
