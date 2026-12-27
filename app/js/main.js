// 入口：把点按、键盘接到各个部分
import { $, S, CH, PL, phone } from './state.js'
import { flyTo, paint, placeEdge, resume, reveal, setFollow, userOld } from './map.js'
import { closeCard, focusCard, showCard } from './card.js'
import { forget, onScroll, step, toBeat, toScene } from './read.js'
import { fromHash, goChapter, setHash } from './route.js'
import { big, doExport, doImport, openPlace, places, showNote, toc } from './panel.js'
import { reload, toggle } from './marks.js'
import { sheetNext, showMap } from './sheet.js'
import { tapLocate } from './locate.js'
import { setSize } from './size.js'

$('chapters').innerHTML = CH.map(c => `<button type="button" data-c="${c.n}" class="${c.done ? 'has' : ''}" title="${c.zh}，${c.span}，${c.place}${c.done ? '' : '（还没做）'}"><span>${c.n}</span><small>${c.time}</small></button>`).join('')
const shut = () => { closeCard(); paint(); setHash(false) }
const CLICK = {
  c: v => { $('toc').close(); goChapter(+v) },
  n: (v, t) => showNote(t),
  p: (v, t, e) => {
    const edge = t.id === 'edge'
    showMap(); showCard(v); paint(); setHash(false) // 先开卡片，镜头才知道要让开多少
    if (edge) flyTo(v)
    else if (PL[v].kind !== 'thought') reveal(PL[v])
    focusCard(e, edge ? $('scroll') : t) // 箭头随后会藏起来，焦点还给正文
  },
  goto: v => { $('sceneList').hidePopover(); toScene(+v) },
  big: v => big(v),
  m: v => toggle(S.open, v),
  read: v => { const i = S.beats[S.cur]?.at === S.open ? S.cur : +v; if (phone.matches) shut(); setFollow(true); toBeat(i) },
  fly: v => flyTo(v),
  x: shut,
  close: (v, t) => t.closest('dialog').close(),
  open: v => openPlace(v),
  scope: v => places('', v),
  size: v => setSize(+v),
  export: doExport,
  import: doImport,
}
document.addEventListener('click', e => {
  const t = e.target.closest('button,[role=button]'); if (!t) return
  for (const k in CLICK) if (k in t.dataset) return CLICK[k](t.dataset[k], t, e)
})
const on = { tocBtn: toc, checkBtn: () => places(), layNew: () => userOld(0), layOld: () => userOld(1), resume, prevScene: () => step(-1), nextScene: () => step(1), sheetBtn: sheetNext, locate: tapLocate }
for (const id in on) $(id).addEventListener('click', () => on[id]())
$('fade').addEventListener('input', e => userOld(e.target.value / 100))
document.addEventListener('input', e => { if (e.target.closest('.cmp')) e.target.parentElement.style.setProperty('--x', e.target.value + '%') })
document.querySelector('.brand').addEventListener('click', e => { e.preventDefault(); goChapter(1) })

let downOn; addEventListener('pointerdown', e => { downOn = e.target }, true)
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d && downOn === d) d.close() }))
// 从按钮下面弹出来的两个小面板
$('sceneList').addEventListener('beforetoggle', e => { if (e.newState === 'open') { const r = $('sceneNow').getBoundingClientRect(); Object.assign($('sceneList').style, { left: r.left + 'px', top: r.bottom + 6 + 'px', width: r.width + 'px', maxHeight: innerHeight - r.bottom - 14 + 'px' }) } })
$('sizeBox').addEventListener('beforetoggle', e => { if (e.newState === 'open') { const r = $('sizeBtn').getBoundingClientRect(); Object.assign($('sizeBox').style, { right: innerWidth - r.right + 'px', top: r.bottom + 8 + 'px' }) } })
for (const t of ['wheel', 'touchmove']) $('scroll').addEventListener(t, forget, { passive: true })
let raf; $('scroll').addEventListener('scroll', () => { if ($('note').matches(':popover-open')) $('note').hidePopover(); raf ||= requestAnimationFrame(() => { raf = 0; onScroll() }) }, { passive: true })
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('span[role=button]')) { e.preventDefault(); e.target.click() }
  if (e.key === 'Escape' && S.open && !document.querySelector('dialog[open],:popover-open')) shut()
})
addEventListener('popstate', () => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); fromHash() })
phone.addEventListener('change', () => { paint(); placeEdge() })
fromHash(); reload()
