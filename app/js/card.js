// 地点卡片：照片、书里的事、今昔、打卡
import { $, S, PL, PHOTO, KIND, esc, on } from './state.js'
import { MARK, markOf } from './marks.js'
import { OLD, inOld } from './map.js'
import { awayText } from './locate.js'
import { drag } from './sheet.js'

const SURE = { exact: '位置准确', approx: '大约在这里', disputed: '位置有争议', guess: '书里没写明，按研究者的推断', symbolic: '只是示意' }
const LIC = { 'Public domain': '公版', 'No restrictions': '无已知版权限制' }
const X = '<svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15"/></svg>'

// ── 照片 ──
export const compare = (a, b) => { const o = PHOTO[a], n = PHOTO[b]; return `<div class="cmp"><img src="${n.src}" width="${n.w}" height="${n.h}" alt="现在：${n.date}"><img src="${o.src}" width="${o.w}" height="${o.h}" alt="当年：${o.date}"><div class="bar"></div><span class="tag">${o.date}</span><span class="tag r">${n.date}</span><input type="range" min="0" max="100" value="50" aria-label="左右拖动，对比新老照片"></div>` }
const at = f => f.pos ? ` style="object-position:${f.pos}"` : '' // 竖照片露出哪一段
const single = k => { const f = PHOTO[k]; return `<figure><button type="button" data-big="${k}" aria-label="放大看"><img src="${f.src}" width="${f.w}" height="${f.h}"${at(f)} alt="${f.date}的照片"></button><span class="tag">${f.date}</span></figure>` }
const thumb = k => `<button type="button" data-big="${k}" aria-label="放大看，${PHOTO[k].date}"><img src="${PHOTO[k].src}"${at(PHOTO[k])} alt=""><span class="tag">${PHOTO[k].date.match(/约?.*?\d{4}/)[0]}</span></button>`
function pics(p) {
  const { pair, side, more } = p.photos || {}, all = [...(pair || []), ...(side || []), ...(more || [])]
  let h = ''
  if (pair) h += `<figure>${compare(...pair)}<button type="button" class="zoom" data-big="${pair.join()}">放大对比</button></figure>`
  const two = a => `<div class="two">${a.map(single).join('')}</div>`
  if (side) h += two(side)
  if (more) h += side || pair || more.length > 2 ? `<div class="thumbs">${more.map(thumb).join('')}</div>` : more.length === 2 ? two(more) : single(more[0])
  if (!h && inOld(p)) h = mini(p)
  return { h: h && `<div class="pics">${h}</div>`, all }
}
// 没有照片的地方，放一小块老地图
function mini(p) {
  const z = 16, n = 2 ** z, x = (p.lon + 180) / 360 * n, y = (1 - Math.asinh(Math.tan(p.lat * Math.PI / 180)) / Math.PI) / 2 * n
  let h = ''
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const X = Math.floor(x) + i, Y = Math.floor(y) + j
    h += `<img alt="" crossorigin="anonymous" src="${OLD.replace('{z}', z).replace('{x}', X).replace('{y}', Y)}" style="left:calc(50% + ${Math.round((X - x) * 256)}px);top:calc(50% + ${Math.round((Y - y) * 256)}px)" onerror="this.remove()">`
  }
  return `<figure class="mini" role="img" aria-label="${esc(p.zh)}一带的老地图">${h}<span class="tag" style="z-index:1">没有合适的照片，这是 1906–09 年的地图</span></figure>`
}
const credit = k => { const f = PHOTO[k], l = LIC[f.licence] || esc(f.licence); return `<p>${f.date}：<a href="${esc(f.page)}" target="_blank" rel="noopener">${esc(f.author)}</a>，${f.licence_url ? `<a href="${esc(f.licence_url)}" target="_blank" rel="noopener">${l}</a>` : l}（${f.changed}）</p>` }

// ── 卡片 ──
export function showCard(id) {
  if (S.open === id) return
  S.open = id
  const c = $('card'), p = PL[id], { h, all } = pics(p), i = S.beats.findIndex(b => b.at === id), row = (t, v) => v ? `<dt>${t}</dt><dd>${v}</dd>` : ''
  c.innerHTML = `<div class="grip" aria-hidden="true"><i></i></div><button type="button" class="ico x" data-x aria-label="关掉卡片">${X}</button>${h}${p.photoNote ? `<p class="pnote">${p.photoNote}</p>` : ''}
    <div class="cbody"><div class="kind"><span class="pl ${p.kind}">${KIND[p.kind]}</span><span id="away"></span></div>
    <h2>${p.zh}</h2><p class="sub" lang="en">${esc(p.en)}</p>
    <dl>${row('书里', p.book)}${row('当年', p.then)}${row('现在', p.now)}${row('位置', SURE[p.sure] + '。' + (p.note || ''))}</dl>
    <blockquote lang="en">${esc(p.quote)} <small>第 ${p.line.split('.')[0]} 章 ${p.line.split('.')[1]} 行</small></blockquote>
    <div class="acts">${i >= 0 ? `<button type="button" class="btn" data-read="${i}">读这一段</button>` : ''}<button type="button" class="btn" data-fly="${id}">在地图上看</button>${p.sure === 'symbolic' ? '' : `<a class="btn" href="https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${p.lat},${p.lon}" target="_blank" rel="noopener">导航过去</a>`}</div>
    ${all.length ? `<div class="cred">${all.map(credit).join('')}</div>` : ''}</div>
    <div class="marks" role="group" aria-label="打卡">${Object.entries(MARK).map(([t, n]) => `<button type="button" data-m="${t}">${n}</button>`).join('')}</div>`
  c.style.transform = ''; c.hidden = false; c.scrollTop = 0
  document.querySelector('.mapwrap').classList.add('with-card')
  syncMarks(); syncAway()
  drag(c.querySelector('.grip'), { // 手机上往下拖就关掉
    move(dy) { c.style.transition = 'none'; c.style.transform = `translateY(${Math.max(0, dy)}px)` },
    end(dy, v) { c.style.transition = ''; if (dy > 90 || v > .45) c.querySelector('[data-x]').click(); else c.style.transform = '' },
  })
}
const syncMarks = () => $('card').querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', !!markOf(S.open)[b.dataset.m]))
on('marks', () => { if (S.open) syncMarks() })
export const syncAway = () => { if (S.open) $('away').textContent = awayText(PL[S.open]) }

// 用键盘打开卡片：焦点跟进去，关掉再还回原处
let opener = null
export function focusCard(e, from) { if (e.detail === 0) { opener = from; $('card').focus({ preventScroll: true }) } }
export function closeCard() {
  const back = $('card').contains(document.activeElement) && opener?.isConnected ? opener : null
  opener = null; S.open = null; $('card').hidden = true; document.querySelector('.mapwrap').classList.remove('with-card')
  back?.focus({ preventScroll: true })
}
