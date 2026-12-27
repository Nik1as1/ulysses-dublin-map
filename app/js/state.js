// 全站共用的状态和小工具
import CH, { routes } from '../data/chapters.js'
import raw from '../data/places.js'
import PHOTO from '../data/photos.js'
export { CH, routes, PHOTO }

export const $ = id => document.getElementById(id)
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const KIND = { present: '人到了', seen: '只看见', thought: '只想到' }

// 同一个地方在几章里都出现：后面那条写 same，坐标、照片、今昔从头一条拿，打卡也算同一处
export const PL = {}
for (const [id, p] of Object.entries(raw)) PL[id] = p.same ? { ...raw[p.same], ...p } : p
export const has = id => Object.hasOwn(PL, id)
export const keyOf = id => PL[id]?.same || id

export const phone = matchMedia('(max-width:940px) and (min-height:501px)') // 手机、竖着的平板：正文是抽屉
export const calm = matchMedia('(prefers-reduced-motion:reduce)')

// ch 当前章；beats 这一章的每一段 {at, body, scene, el, fit, ids（文字里提到的地点）}；cur 正在读第几段
// open 打开的地点卡片；following 地图跟着正文；stick 地图跟着我
export const S = { ch: null, beats: [], cur: -1, open: null, following: true, stick: false }

// 模块之间互相通知：usermove 有人自己动了地图；marks 打卡变了
const subs = {}
export const on = (name, f) => { (subs[name] ||= []).push(f) }
export const fire = name => subs[name]?.forEach(f => f())

const R = Math.PI / 180
export function km(a, b) { const h = Math.sin((b.lat - a.lat) * R / 2) ** 2 + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.sin((b.lon - a.lon) * R / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)) }
export const far = d => d < .095 ? Math.max(1, Math.round(d * 100)) * 10 + ' 米' : d < .95 ? Math.round(d * 10) * 100 + ' 米' : d < 10 ? d.toFixed(1) + ' 公里' : Math.round(d).toLocaleString('zh-CN') + ' 公里'
