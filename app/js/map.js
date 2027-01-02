// 地图：底图、老地图、路线、标记、镜头
import * as maplibregl from '../vendor/maplibre-gl.mjs'
import { $, S, PL, routes, KIND, esc, km, far, phone, on, fire } from './state.js'
import { say, hush } from './tip.js'
import { count, markOf } from './marks.js'
import { showCard, focusCard } from './card.js'
import { setHash } from './route.js'
import { cover, sheet } from './sheet.js'

// ── 外部地址都在这里 ──
const STYLE = 'https://tiles.openfreemap.org/styles/positron', BASE = 'openmaptiles'
export const OLD = 'https://mapseries-tilesets.s3.amazonaws.com/os/dublin_2nd/{z}/{x}/{y}.png' // 苏格兰国家图书馆
const OLD_BOUNDS = [-6.56, 53.17, -5.98, 53.65]
export const inOld = p => p.lon > OLD_BOUNDS[0] && p.lon < OLD_BOUNDS[2] && p.lat > OLD_BOUNDS[1] && p.lat < OLD_BOUNDS[3]
const BLUE = '#0d5eaf', EMPTY = { type: 'FeatureCollection', features: [] }
const NOMAP = '地图没加载出来。它要联网才能看，伴读和卡片照常能用。'

export let map, ready = false
const markers = {}, readyJobs = []
export const onReady = f => ready ? f() : readyJobs.push(f)
const ll = p => [p.lon, p.lat]
export const stop = () => { if (ready) map.stop() }
export function setFollow(v) { S.following = v; $('resume').hidden = v || !S.beats.length }

try {
  map = new maplibregl.Map({
    container: 'map', style: STYLE, center: [-6.1137, 53.2888], zoom: 15.4, attributionControl: false,
    dragRotate: false, pitchWithRotate: false, maxPitch: 0, maxZoom: 18.4, minZoom: 3,
    locale: { 'NavigationControl.ZoomIn': '放大', 'NavigationControl.ZoomOut': '缩小', 'Map.Title': '地图', 'AttributionControl.ToggleAttribution': '地图来源' },
  })
  map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation()
  map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right')
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-left')
  map.once('style.load', () => { // 不等 load：它要整张图画完才触发，页面会空好几秒
    layers()
    ready = true
    setOld(old); drawChapter(); follow(true)
    if (!S.beats.length) moveTo([[S.ch.lat, S.ch.lon]], 12)
    readyJobs.splice(0).forEach(f => f())
    credit()
  })
  const user = e => { if (!e.originalEvent) return; if (S.beats.length) setFollow(false); fire('usermove') }
  map.on('dragstart', user); map.on('zoomstart', user)
  // 镜头正飞着时 dragstart、zoomstart 不一定再触发，所以按键直接听，其余看移动是不是人引起的
  map.getCanvas().addEventListener('keydown', e => { if (/^(Arrow.+|[-+=_])$/.test(e.key) && !e.metaKey && !e.ctrlKey) user({ originalEvent: e }) })
  map.on('move', e => { if (S.following || S.stick) user(e) })
  document.querySelector('#map .maplibregl-ctrl-group')?.addEventListener('click', () => user({ originalEvent: 1 }))
  map.on('move', placeEdge); map.on('moveend', labels); map.on('resize', () => { placeEdge(); labels() })
  let oldOk = false, oldBad = 0, baseOk = false, baseBad = 0
  map.on('data', e => {
    if (e.tile?.state !== 'loaded') return
    if (e.sourceId === 'old') oldOk = true
    else if (e.sourceId === BASE && !baseOk) { baseOk = true; hush(NOMAP) }
  })
  map.on('error', e => {
    if (e.sourceId === 'old') { if (!oldOk && ++oldBad === 4) say('老地图暂时连不上，过一会儿再切。') }
    // 样式可能还在缓存里，所以光看样式不够，底图的数据拿不到也算没加载出来
    else if (!ready || (e.sourceId === BASE && !baseOk && (!e.tile || ++baseBad === 4))) say(NOMAP, { stay: true })
  })
} catch (e) { console.error(e); say('地图打不开。先刷新一次，还不行就换 Chrome 或 Safari 试试。伴读和卡片照常能用。', { stay: true }) }

// 地图来源先亮几秒，或者一碰屏幕，就收成一个小圆点；头一回打开老地图时再亮一次
let creditT
function credit() {
  const c = document.querySelector('.maplibregl-ctrl-attrib'), fold = () => c.classList.remove('maplibregl-compact-show')
  c.classList.add('maplibregl-compact-show')
  clearTimeout(creditT); creditT = setTimeout(fold, 6000); map.once('dragstart', fold)
}
function layers() {
  for (const l of map.getStyle().layers) { // 底图不要绿色，水面调成浅蓝
    if (l.type === 'fill' && /water/.test(l.id)) map.setPaintProperty(l.id, 'fill-color', '#cfe0f1')
    if (/shield/.test(l.id)) map.setLayoutProperty(l.id, 'visibility', 'none') // 公路编号太多，藏掉
    if (l.type === 'fill' && /park|wood|landcover|landuse/.test(l.id)) map.setPaintProperty(l.id, 'fill-color', '#eceff3')
  }
  map.addSource('old', { type: 'raster', tiles: [OLD], tileSize: 256, minzoom: 6, maxzoom: 17, bounds: OLD_BOUNDS, attribution: '老地图：<a href="https://maps.nls.uk/" target="_blank" rel="noopener">苏格兰国家图书馆</a>' })
  map.addLayer({ id: 'old', type: 'raster', source: 'old', layout: { visibility: 'none' }, paint: { 'raster-opacity': 0, 'raster-fade-duration': 150 } })
  for (const id of ['me', 'route', 'sight']) map.addSource(id, { type: 'geojson', data: EMPTY })
  map.addLayer({ id: 'me', type: 'fill', source: 'me', paint: { 'fill-color': '#e24d0b', 'fill-opacity': .13 } })
  const line = { type: 'line', layout: { 'line-cap': 'round', 'line-join': 'round' } }
  const on = (a, b) => ['case', ['get', 'on'], a, b] // 第十章十几条线：只有正在讲的这一条画实，别的淡下去
  map.addLayer({ ...line, id: 'route-bg', source: 'route', paint: { 'line-color': '#fff', 'line-width': 8, 'line-opacity': on(.85, 0) } })
  map.addLayer({ ...line, id: 'route-sure', source: 'route', filter: ['==', ['get', 'sure'], true], paint: { 'line-color': BLUE, 'line-width': on(4, 3), 'line-opacity': on(1, .25) } })
  map.addLayer({ ...line, id: 'route-guess', source: 'route', filter: ['==', ['get', 'sure'], false], paint: { 'line-color': BLUE, 'line-width': on(4, 3), 'line-opacity': on(1, .25), 'line-dasharray': [1.4, 2] } })
  map.addImage('dir', arrow(), { pixelRatio: 2 })
  map.addLayer({ id: 'route-dir', type: 'symbol', source: 'route', filter: ['get', 'on'], layout: { 'symbol-placement': 'line', 'symbol-spacing': 64, 'icon-image': 'dir', 'icon-allow-overlap': true, 'icon-ignore-placement': true } })
  map.addLayer({ ...line, id: 'sight', source: 'sight', paint: { 'line-color': BLUE, 'line-width': 1.6, 'line-dasharray': [1, 3] } })
}
// 路线上的方向箭头，自己画，不用另外下载图标
function arrow() {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 40
  g.beginPath(); g.moveTo(10, 7); g.lineTo(33, 20); g.lineTo(10, 33); g.lineTo(16, 20); g.closePath()
  g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = BLUE; g.fill()
  return g.getImageData(0, 0, 40, 40)
}

// ── 新老地图 ──
let old = 0
let userLayer = 0, auto = false, picked = false // auto：这一章替他开的老地图；picked：他在这种章里自己选过
function setOld(v) {
  if (ready && v && !old) credit()
  old = v
  $('fade').value = Math.round(v * 100)
  $('layOld').setAttribute('aria-pressed', v > .5); $('layNew').setAttribute('aria-pressed', v <= .5)
  if (!ready) return
  map.setLayoutProperty('old', 'visibility', v ? 'visible' : 'none')
  map.setPaintProperty('old', 'raster-opacity', v)
}
export function userOld(v) { if (S.ch.old) picked = true; userLayer = v; auto = false; setOld(v) }
export function layerFor(c) { if (c.old && !picked) { auto = true; setOld(1) } else if (auto) { auto = false; setOld(userLayer) } }

// ── 标记 ──
export function drawChapter() {
  const { ch, beats } = S, R = routes.filter(r => r.ep === ch.n), kinds = new Set(Object.values(PL).filter(p => p.ep === ch.n).map(p => p.kind))
  $('legend').innerHTML = beats.length
    ? Object.entries(KIND).filter(([k]) => kinds.has(k)).map(([k, t]) => `<div><i class="${k}"></i>${t}</div>`).join('') // 这一章没有的就不列
      + (ch.mosaic ? (R.length ? '<div><i class="ln"></i>这一段走的路</div>' + (R.some(r => !r.sure) ? '<div><i class="ln dash"></i>估的</div>' : '') + '<div><i class="ln dim"></i>其他段落的路</div>' : '')
        : R.map(r => `<div><i class="ln${r.sure ? '' : ' dash'}"></i>${r.label || '走过的路'}</div>`).join(''))
      + '<div data-l="want"><i class="w"></i>想去</div><div data-l="been"><i class="b"></i>去过</div>'
    : '<div><i></i>本章主要地点</div>'
  if (!ready) return showMarks()
  for (const k in markers) { markers[k].m.remove(); delete markers[k] }
  shown = null; roads()
  sight()
  const L = beats.length ? Object.entries(PL).filter(([, p]) => p.ep === ch.n) : [['', { zh: ch.pin || ch.place, kind: 'present', lat: ch.lat, lon: ch.lon }]]
  for (const [id, p] of L) {
    const el = document.createElement('div')
    el.className = 'mk ' + p.kind
    el.innerHTML = `<button type="button" aria-label="${esc(p.zh)}，${KIND[p.kind]}"><span class="dot"></span></button><span class="lb" aria-hidden="true">${p.zh}</span>`
    if (id) el.addEventListener('click', e => { e.stopPropagation(); showCard(id); paint(); setHash(false); reveal(p); focusCard(e, el.firstElementChild) })
    markers[id] = { el, p, m: new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(ll(p)).addTo(map) }
  }
  showMarks(); paint()
}
// 路线。第十章每条线标了属于哪几个片段（s），换到下一个片段就换一条线画实
let shown = null
function roads() {
  const now = S.ch.mosaic ? S.beats[S.cur]?.scene ?? -1 : 0
  if (!ready || shown === now) return
  shown = now
  const on = r => !r.s || r.s.includes(now + 1)
  map.getSource('route').setData({ ...EMPTY, features: routes.filter(r => r.ep === S.ch.n).sort((a, b) => on(a) - on(b)).map(r => ({ type: 'Feature', properties: { sure: r.sure, on: on(r) }, geometry: { type: 'LineString', coordinates: r.pts.map(([a, b]) => [b, a]) } })) })
}
function showMarks() {
  $('checkNum').textContent = count()
  const used = new Set()
  for (const [id, { el }] of Object.entries(markers)) {
    const m = markOf(id), t = m.been ? 'been' : m.want ? 'want' : ''
    el.classList.toggle('been', t === 'been'); el.classList.toggle('want', t === 'want')
    used.add(t)
  }
  $('legend').querySelectorAll('[data-l]').forEach(d => { d.hidden = !used.has(d.dataset.l) }) // 图例只在用到时才列
}
on('marks', showMarks)
export function paint() {
  const now = S.open || S.beats[S.cur]?.at
  const here = S.ch.mosaic && S.cur >= 0 && new Set(S.beats.filter(b => b.scene === S.beats[S.cur].scene).flatMap(b => [b.at, b.body, ...b.ids])) // 一百个点：这个片段没提到的淡下去
  for (const [k, m] of Object.entries(markers)) { m.el.classList.toggle('on', k === now); m.el.classList.toggle('dim', !!here && k !== now && !here.has(k)) }
  roads()
  labels(); placeEdge()
}
// 名字互相压住时，留下更要紧的：正亮着的，这一段提到的，人真到过的。右边放不下就放左边
export function labels() {
  if (!ready) return
  const w = { present: 1, seen: 2, thought: 3 }, talk = new Set(S.beats[S.cur]?.ids), box = map.getContainer().getBoundingClientRect()
  const kept = [...document.querySelectorAll('.layers,.legend,#locate,.me span,#map .maplibregl-ctrl-group')].map(e => e.getBoundingClientRect()) // 按钮底下也不放名字
  const hit = r => q => r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top
  const all = Object.entries(markers).map(([id, { el, p }]) => ({
    el, lb: el.lastElementChild, dot: el.querySelector('.dot').getBoundingClientRect(),
    rank: (el.classList.contains('on') ? 0 : talk.has(id) ? 10 : el.classList.contains('dim') ? 30 : 20) + w[p.kind],
  })).sort((x, y) => x.rank - y.rank)
  for (const x of all) {
    const dots = all.filter(y => y !== x).map(y => y.dot)
    const side = (lf, strict) => { // 名字放在这一边行不行：不出地图，不压别的名字，严格时也不压别的点
      x.el.classList.toggle('lf', lf)
      const r = x.lb.getBoundingClientRect()
      return r.right <= box.right && r.left >= box.left && !kept.some(hit(r)) && !(strict && dots.some(hit(r))) && r
    }
    const r = x.rank < 30 && (side(false, true) || side(true, true) || (x.rank < 20 && (side(false) || side(true)))) // 淡下去的点不写名字
    if (r) kept.push(r)
    else x.el.classList.toggle('lf', x.dot.right + x.lb.offsetWidth > box.right && x.dot.left - x.lb.offsetWidth > box.left)
    x.lb.classList.toggle('off', !r && x.rank > 9)
  }
}

// ── 镜头 ──
// 地图上没被卡片、正文盖住的那一块
function area() {
  const c = map.getContainer(), w = c.clientWidth, h = c.clientHeight
  if (phone.matches) return { w, h, r: w, b: h - (S.open ? $('card').offsetHeight : cover()) }
  return { w, h, r: w - (S.open ? $('card').offsetWidth + 16 : 0), b: h }
}
const topbar = () => { const m = $('mapMsg'); return m.hidden ? 56 : m.offsetTop + m.offsetHeight } // 手机上，图层按钮和提示条占到多低
function pad() { // 四边各留多少空：地点不能躲到按钮、图例、抽屉底下
  const a = area()
  return phone.matches ? { left: 40, right: 60, top: 72, bottom: a.h - a.b + 48 } : { left: 60, right: a.w - a.r + (S.open ? 74 : 60), top: 125, bottom: $('legend').offsetHeight + 60 }
}
function inView(p) {
  const { x, y } = map.project(ll(p)), a = area(), q = pad(), s = phone.matches
  return x > q.left - (s ? 20 : 30) && x < a.w - q.right + (s ? 40 : S.open ? 50 : 10) && y > q.top - 20 && y < a.h - q.bottom + (s ? 8 : 10)
}
function camera(pts, maxZoom) {
  const q = pad(), a = area()
  if (q.left + q.right > a.w - 40 || q.top + q.bottom > a.h - 40) Object.assign(q, { left: 30, right: 30, top: 56, bottom: Math.min(a.h - a.b + 12, a.h - 100) })
  const b = new maplibregl.LngLatBounds(); pts.forEach(([lat, lon]) => b.extend([lon, lat]))
  return map.cameraForBounds(b, { padding: q, maxZoom })
}
export function moveTo(pts, zoom) {
  const cam = ready && camera(pts, zoom)
  if (cam) glide({ ...cam, duration: 1100 })
}
// 几十公里以外先拉高再落下，不然一路刷过去全是还没加载的空格
function glide(o) {
  const a = map.getCenter(), b = maplibregl.LngLat.convert(o.center)
  if (km({ lat: a.lat, lon: a.lng }, { lat: b.lat, lon: b.lng }) > 40) map.flyTo({ ...o, duration: 2400 })
  else map.easeTo(o)
}
// 把一个点放到看得见的那块中间
export function centre(p, { zoom, duration = 700 } = {}) {
  const a = area(), top = phone.matches ? topbar() : 0
  glide({ center: ll(p), offset: [(a.r - a.w) / 2, (a.b + top - a.h) / 2], duration, ...(zoom ? { zoom } : {}) })
}
export const reveal = p => { if (ready && !inView(p)) centre(p) }
function sight(a, b) { map.getSource('sight').setData(a && b ? { ...EMPTY, features: [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [ll(a), ll(b)] } }] } : EMPTY) }
// 地图跟着正文：还在画面里就只换高亮，出了画面才移动；只想到的地方不带着地图跑，画面边上给个箭头
export function follow(force) {
  if (!ready || !S.beats.length || S.cur < 0) return
  const b = S.beats[S.cur], p = PL[b.at], body = PL[b.body]
  const two = p.kind === 'seen' || b.cut // cut：插进来的“同一时刻，别处”，两个地方都要看见
  sight(...(two ? [body, p] : []))
  if ((!S.following && !force) || S.stick) return placeEdge()
  if (phone.matches && sheet() === 'full' && !S.open) return // 正文全屏时地图看不见，放下来再动
  const see = p.kind === 'thought' ? [body] : two ? [body, p] : [p]
  const road = b.fit || (S.ch.old && !S.ch.mosaic && p.kind !== 'seen') // 第三章每一步都在同一段路上，镜头框住整条路
  // fit: true 框住这一章的第一条线，fit: 3 框住第三条，fit: 'viceroy' 框住叫这个名字的；正说到的点就在附近的话，一起框进来
  const mine = routes.filter(r => r.ep === S.ch.n), line = road && (mine.find(r => r.id === b.fit) || mine[b.fit > 1 ? b.fit - 1 : 0]).pts
  const pts = !line ? see.map(x => [x.lat, x.lon]) : b.fit && km(p, { lat: line[0][0], lon: line[0][1] }) < 5 ? [...line, [p.lat, p.lon]] : line, max = two ? 15.4 : S.ch.zoom || 15.8
  const z = camera(pts, max)?.zoom ?? max, d = map.getZoom() - z
  if (!force && !b.fit && see.every(inView) && d > -1.3 && d < 1.6) return placeEdge()
  moveTo(pts, max)
}
export function resume() {
  S.stick = false; setFollow(true); fire('usermove')
  if (S.open && S.beats[S.cur]) showCard(S.beats[S.cur].at)
  paint(); follow(true)
}
export function flyTo(id) {
  if (!ready) return
  const p = PL[id]
  if (S.beats[S.cur]?.at !== id || p.kind === 'thought') setFollow(false)
  moveTo([[p.lat, p.lon]], p.kind === 'present' && S.ch.zoom || (inOld(p) ? 16 : p.sure === 'symbolic' ? 11 : 13))
}
// 要看的点在画面外：在边上放个箭头
export function placeEdge() {
  const e = $('edge'), b = S.beats[S.cur]
  if (!ready || !b || S.stick || (phone.matches && S.open)) return e.hidden = true
  const p = PL[b.at]
  if (inView(p)) return e.hidden = true
  const a = area(), t = map.project(ll(p)), top = phone.matches ? topbar() + 6 : 118, low = phone.matches ? 68 : 90 // 让开图层按钮和定位按钮
  const cx = a.r / 2, cy = phone.matches ? (top + a.b - low) / 2 : a.b / 2, dx = t.x - cx, dy = t.y - cy
  e.querySelector('span').textContent = p === PL[b.body] ? p.zh : `${p.zh}，${far(km(PL[b.body], p))}外`
  e.hidden = false
  if (a.r < e.offsetWidth + 20) return e.hidden = true // 剩下的地方放不下
  const hw = e.offsetWidth / 2 + 10, k = Math.min((cx - hw) / Math.abs(dx || 1e-6), (dy < 0 ? cy - top : a.b - low - cy) / Math.abs(dy || 1e-6))
  e.style.transform = `translate(${cx + dx * k - e.offsetWidth / 2}px,${cy + dy * k - e.offsetHeight / 2}px)`
  e.querySelector('i').style.transform = `rotate(${Math.atan2(dy, dx)}rad)`
  e.dataset.p = b.at
}

// ── 我的位置（什么时候画由 locate.js 定）──
let me
export function drawMe(p, { acc = 0, head = null, fake = false } = {}) {
  if (!ready) return
  if (!p) { me?.remove(); me = null; map.getSource('me').setData(EMPTY); return }
  if (!me) {
    const el = document.createElement('div')
    el.className = 'me'; el.innerHTML = '<i></i><b></b><span></span>'
    me = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(ll(p)).addTo(map)
  }
  me.setLngLat(ll(p))
  const el = me.getElement()
  el.lastElementChild.textContent = fake ? '假装你在这' : '你'
  turnMe(head)
  const ring = [], n = 48, dy = acc / 111320, dx = dy / Math.cos(p.lat * Math.PI / 180)
  for (let i = 0; i <= n; i++) ring.push([p.lon + dx * Math.cos(i / n * 2 * Math.PI), p.lat + dy * Math.sin(i / n * 2 * Math.PI)])
  map.getSource('me').setData(acc > 8 ? { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } } : EMPTY)
}
// 朝向一秒变几十次，只转箭头，不重画地图
export function turnMe(head) {
  const el = me?.getElement(); if (!el) return
  el.classList.toggle('dir', head !== null)
  if (head !== null) el.firstElementChild.style.transform = `rotate(${head}deg)`
}
