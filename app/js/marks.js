// 打卡：存在浏览器里
import { fire, has, keyOf } from './state.js'
import { say } from './tip.js'

export const MARK = { read: '读到了', want: '想去', been: '去过' }
const KEY = 'ulysses.checkin.v1'
let marks = {}, stored = true
export const markOf = id => marks[keyOf(id)] || {}
export const anyMark = () => Object.keys(marks).length > 0
export const count = () => Object.keys(marks).filter(has).length

// 每次改之前都重读一遍：别的标签页可能刚打过卡
function read() {
  const mine = stored ? {} : marks // 上次没存进去的，读完要并回来
  let raw
  try { raw = localStorage.getItem(KEY) } catch { return }
  try { marks = clean(JSON.parse(raw || '{}')) } catch { // 存坏了：原样留一份再重新开始
    marks = {}
    try { localStorage.getItem(KEY + '.bad') || localStorage.setItem(KEY + '.bad', raw) } catch { /* 存不下就算了 */ }
  }
  for (const k in mine) marks[k] = { ...marks[k], ...mine[k] }
}
// 不认识的地点也留着：地点表以后会改名、会增加，不能因此丢了打卡
function clean(o) {
  const r = {}
  for (const [id, v] of Object.entries(o || {})) if (/^\w+$/.test(id) && id !== '__proto__' && v && typeof v === 'object') {
    const k = keyOf(id), m = {} // 后来和别章并成一处的地点，旧打卡跟过去
    for (const t in MARK) if (typeof v[t] === 'string' && !isNaN(Date.parse(v[t]))) m[t] = v[t]
    if (Object.keys(m).length) r[k] = { ...m, ...r[k] }
  }
  return r
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(marks)); stored = true } catch { stored = false; say('浏览器没让保存，关掉页面后打卡会丢。') }
  fire('marks')
}
export function reload() { read(); fire('marks') }
export function toggle(id, t) {
  read()
  const k = keyOf(id), m = marks[k] ||= {}
  if (m[t]) delete m[t]; else m[t] = new Date().toISOString()
  if (!Object.keys(m).length) delete marks[k]
  save()
}
export function setBeen(id) { if (!markOf(id).been) toggle(id, 'been') }

export function exportMarks() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'ulysses-map', v: 1, marks }, null, 1)], { type: 'application/json' }))
  a.download = `尤利西斯打卡-${new Date().toLocaleDateString('sv')}.json`
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4)
}
export function importMarks(done) {
  const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'
  f.onchange = async () => {
    try {
      const o = JSON.parse(await f.files[0].text()); if (o.app !== 'ulysses-map') throw 0
      const inc = clean(o.marks); read()
      for (const k in inc) marks[k] = { ...inc[k], ...marks[k] } // 合并，不覆盖已有的
      save(); done(`导入了 ${Object.keys(inc).filter(has).length} 个地点，原来的记录都还在。`)
    } catch { done('这个文件读不出来，原来的记录没有动。') }
  }
  f.click()
}
addEventListener('storage', e => { if (e.key === KEY || e.key === null) reload() })
