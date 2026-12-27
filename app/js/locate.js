// 我在哪：浏览器的定位，画在地图上；离打卡点近了提醒一声
import { $, S, PL, km, far, on, keyOf } from './state.js'
import { centre, drawMe, map, onReady, setFollow, turnMe } from './map.js'
import { closeCard, syncAway } from './card.js'
import { setBeen, markOf } from './marks.js'
import { openPlace } from './panel.js'
import { say, hush } from './tip.js'
import { showMap } from './sheet.js'

const TOWER = 'tower', CITY = { lat: 53.3498, lon: -6.2603 }
let mode = 'off'  // off 没开 / wait 在找 / on 有位置 / stick 地图跟着我
let me = null     // {lat, lon, acc, head}
let watch = 0, fake = false
const told = new Set()
export const here = () => me

const TITLE = { off: '我在哪', wait: '正在找你的位置', on: '回到我的位置', stick: '关掉定位' }
function set(m) {
  mode = m; S.stick = m === 'stick'
  const b = $('locate'); b.dataset.mode = m; b.title = b.ariaLabel = TITLE[m]
  b.setAttribute('aria-pressed', m === 'on' || m === 'stick')
}
export function tapLocate() {
  if (mode === 'on') stick()
  else if (mode === 'off') start()
  else off()
}
function start() {
  if (!isSecureContext || !navigator.geolocation) {
    return say('这个网址拿不到定位，手机只让加密的网址（https 开头）用。回到 Mac 上“在手机上打开”那一页，扫第二个码。', { stay: true, acts: [['先假装在都柏林', pretend]] })
  }
  set('wait'); showMap(); compass()
  watch = navigator.geolocation.watchPosition(p => fix(p.coords), fail, { enableHighAccuracy: true, maximumAge: 4000, timeout: 25000 })
}
function off() {
  if (watch) navigator.geolocation.clearWatch(watch)
  watch = 0; me = null; fake = false; told.clear()
  onReady(() => drawMe(null)); set('off'); syncAway(); hush()
}
function fail(e) {
  if (e.code === 1) { off(); return say(/iPhone|iPad/.test(navigator.userAgent) ? '没有定位权限。到“设置 → 隐私与安全性 → 定位服务 → Safari 网站”改成“使用期间”，再回来点一次。' : '没有定位权限。点地址栏左边的图标，把“位置”改成允许，再点一次。', { stay: true }) }
  if (!me) say('还没找到你的位置。走到室外，或者打开 Wi-Fi 再等一会儿。')
}
function fix(c) {
  const first = !me
  me = { lat: c.latitude, lon: c.longitude, acc: c.accuracy, head: c.speed > .4 && c.heading >= 0 ? c.heading : me?.head ?? null }
  onReady(() => drawMe(me, { ...me, fake }))
  syncAway()
  if (first) arrive()
  near() // 可能弹出提示条，所以放在居中前面
  if (mode === 'stick') toMe(first)
}
const toMe = zoom => onReady(() => centre(me, zoom ? { zoom: Math.max(map.getZoom(), 16), duration: 1100 } : {}))
// 第一次找到：在都柏林就跟着走；离得远就说清楚有多远，不把地图拖走
function arrive() {
  const d = km(me, CITY)
  if (d < 60) { stick(); return }
  set('on')
  const [id, p] = nearest()
  say(`你离都柏林 ${far(d)}。书里提到的地方，离你最近的是${p.zh}（第 ${p.ep} 章），${far(km(me, p))}。`, { stay: true, acts: [['看看它', () => openPlace(id)], ['看我在哪', stick], ['假装在都柏林', pretend]] })
}
function stick() {
  closeCard(); setFollow(false); set('stick'); showMap(); toMe(true)
}
on('usermove', () => { if (mode === 'stick') set('on') })

// 不在都柏林也能先试：把自己放到塔楼边上
function pretend() {
  if (watch) navigator.geolocation.clearWatch(watch)
  watch = 0; fake = true; me = null; told.clear()
  fix({ latitude: PL[TOWER].lat + .00035, longitude: PL[TOWER].lon + .0006, accuracy: 18, speed: 0, heading: null })
}

const real = Object.entries(PL).filter(([, p]) => !p.same && p.sure !== 'symbolic')
const nearest = () => real.reduce((a, b) => km(me, b[1]) < km(me, a[1]) ? b : a)
// 同一处在几章里都有卡片，先给正在读的那一章的
const cardOf = id => Object.keys(PL).filter(k => PL[k].ep === S.ch.n && keyOf(k) === id).sort((a, b) => km(me, PL[a]) - km(me, PL[b]))[0] || id
function near() {
  const [id, p] = nearest(), d = km(me, p) * 1000
  if (d > Math.max(45, Math.min(me.acc, 70)) || told.has(id)) return
  told.add(id)
  const card = cardOf(id), acts = [['看卡片', () => openPlace(card)]]
  if (!markOf(id).been && !fake) acts.push(['打卡：去过', () => setBeen(id)])
  say(`你就在${p.zh}旁边，约 ${Math.max(5, Math.round(d / 5) * 5)} 米。`, { stay: true, acts })
}
export function awayText(p) {
  if (!me || p.sure === 'symbolic') return ''
  const d = km(me, p), min = Math.max(1, Math.round(d * 1.3 / 4.8 * 60)) // 走路要绕，按直线的 1.3 倍算
  return `离你 ${far(d)}` + (d < 6 ? `，走路约 ${min} 分钟` : '')
}

// ── 朝向 ── 安卓直接给；苹果要在点按钮时另外问一次。不给也没关系，走起来就用行进方向
function face(deg) {
  if (!me || !Number.isFinite(deg)) return
  me.head = (deg + (screen.orientation?.angle || 0)) % 360 // 手机横过来时补上转的角度
  turnMe(me.head)
}
const iosFace = e => face(e.webkitCompassHeading)
function compass() {
  const D = window.DeviceOrientationEvent
  D?.requestPermission?.().then(r => { if (r === 'granted') addEventListener('deviceorientation', iosFace) }).catch(() => {})
}
addEventListener('deviceorientationabsolute', e => face(e.alpha === null ? NaN : 360 - e.alpha))
