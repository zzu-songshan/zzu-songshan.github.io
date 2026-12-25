// 液体玻璃：苹果设备上，浮在页面上的东西都换成一块玻璃，样子写在 glass.css。
// 玻璃边上会把后面的东西弯过去，靠一张折射图：红是左右挪多少，绿是上下挪多少。
// 苹果的 Safari 只肯弯元素自己的内容，不肯弯它背后的页面，所以它只用在底栏那滴水上；Chrome 都能弯
import { calm } from './motion.js'

export const glass = () => document.documentElement.dataset.glass

let defs, count = 0
const S = 'http://www.w3.org/2000/svg'
const make = (tag, at, up) => { const e = document.createElementNS(S, tag); for (const k in at) e.setAttribute(k, at[k]); up?.append(e); return e }

// w、h 是玻璃多大，r 是圆角，rim 是弯的那一圈有多宽，bend 是最边上挪多少，zoom 是当中放大几倍
function bent(w, h, r, rim, bend, zoom) {
  const at = new Float32Array(w * h * 2)
  let max = 0.01
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 2) {
    const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy), deep = r - len - Math.min(Math.max(qx, qy), 0)
    const [nx, ny] = len ? [ox / len, oy / len] : qx > qy ? [1, 0] : [0, 1], m = bend * Math.max(0, 1 - Math.max(0, deep) / rim) ** 2.6
    at[i] = -Math.sign(px) * nx * m - px * (1 - 1 / zoom)
    at[i + 1] = -Math.sign(py) * ny * m - py * (1 - 1 / zoom)
    max = Math.max(max, Math.abs(at[i]), Math.abs(at[i + 1]))
  }
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })
  c.width = w; c.height = h
  const img = g.createImageData(w, h)
  for (let i = 0, k = 0; i < at.length; i += 2, k += 4) img.data.set([128 + (at[i] / max) * 127, 128 + (at[i + 1] / max) * 127, 128, 255], k)
  g.putImageData(img, 0, 0)
  return { href: c.toDataURL(), scale: max * 2.008 }
}

// 做一个滤镜，返回它的名字。同一个名字 Safari 会一直用旧的，所以每次都换新名字
export function lens(w, h, { r = Math.min(w, h) / 2, rim = 16, bend = 14, zoom = 1, split = 0 } = {}) {
  defs ||= document.body.appendChild(make('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }))
  const id = `lens-${++count}`, { href, scale } = bent(w, h, r, rim, bend, zoom), box = { x: 0, y: 0, width: w, height: h }
  const f = make('filter', { id, ...box, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, defs)
  make('feImage', { ...box, href, preserveAspectRatio: 'none', result: 'map' }, f)
  const push = (k, result) => make('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: scale * k, xChannelSelector: 'R', yChannelSelector: 'G', result }, f)
  if (!split) push(1, 'out')
  else {
    // 三种颜色弯得不一样多，边上就有一点点虹彩
    const only = (n) => [0, 1, 2].map((i) => [0, 1, 2, 3, 4].map((j) => +(i === n && j === n)).join(' ')).join(' ') + ' 0 0 0 1 0'
    ;[1 + split, 1, 1 - split].forEach((k, n) => { push(k, `d${n}`); make('feColorMatrix', { in: `d${n}`, values: only(n), result: `c${n}` }, f) })
    make('feBlend', { in: 'c0', in2: 'c1', mode: 'screen', result: 'c' }, f)
    make('feBlend', { in: 'c', in2: 'c2', mode: 'screen' }, f)
  }
  return { id, drop: () => f.remove() }
}

// ---- 按下去：亮光从手指那里散开。按住往旁边拖，玻璃像果冻一样被拉长，越拉越紧，松手弹回去 ----
const PIECES = '.glass, .VPLocalNav .menu, .VPLocalNavOutlineDropdown > button, .VPNavBar .content-body, .VPNavBar .VPNavBarTitle .title, .home .act a'
export function light() {
  let lit, box, x0, y0
  const off = () => {
    if (!lit) return
    lit.removeAttribute('data-lit'); lit.removeAttribute('data-tug')
    lit.style.translate = lit.style.scale = ''
    lit = null
  }
  const glow = (e) => { lit.style.setProperty('--px', `${e.clientX - box.left}px`); lit.style.setProperty('--py', `${e.clientY - box.top}px`) }
  addEventListener('pointerdown', (e) => {
    off()
    lit = e.target.closest?.(PIECES)
    if (!lit) return
    box = lit.getBoundingClientRect(); x0 = e.clientX; y0 = e.clientY
    glow(e)
    lit.setAttribute('data-lit', '')
  }, { passive: true })
  addEventListener('pointermove', (e) => {
    // 底栏展开时拖的是那滴水，不拉整条
    if (!lit || calm() || lit.matches('.dock:not(.tiny) .bar')) return
    const x = e.clientX - x0, y = e.clientY - y0, far = Math.hypot(x, y)
    if (far < 4) return
    const give = 1 - Math.exp(-far / 70), ux = (x / far) * give, uy = (y / far) * give
    glow(e)
    lit.setAttribute('data-tug', '')
    // 往哪边拉，哪边伸出去，对面那条边不动；横着拉长了，上下就瘦一点
    const long = Math.abs(ux) * 18 - Math.abs(uy) * 5, tall = Math.abs(uy) * 18 - Math.abs(ux) * 5
    lit.style.scale = `${1.03 + long / box.width} ${1.03 + tall / box.height}`
    lit.style.translate = `${ux * 13}px ${uy * 13}px`
  }, { passive: true })
  for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, off, { passive: true })
}

// ---- Chrome：每块玻璃按自己的大小配一张折射图 ----
// 正在变大变小的，先用着原来那张，停稳了再换。同样大小的只算一次，留着下回用
export function dress() {
  if (glass() !== 'lens') return
  const worn = new Map(), made = new Map()
  const fit = (el) => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight), key = `${w}x${h}`
    if (!w || !h || worn.get(el)?.key === key) return
    if (!made.has(key)) made.set(key, lens(w, h, { rim: Math.min(h * 0.42, 22), bend: Math.min(h * 0.42, 24), split: 0.018 }).id)
    el.style.setProperty('--lens', `url(#${made.get(key)})`)
    el.setAttribute('data-lens', '')
    worn.set(el, { ...worn.get(el), key })
  }
  const ro = new ResizeObserver((all) => all.forEach(({ target }) => {
    const was = worn.get(target)
    if (!was) return
    clearTimeout(was.later)
    was.key ? (was.later = setTimeout(() => fit(target), 160)) : fit(target)
  }))
  return () => {
    for (const el of worn.keys()) if (!el.isConnected) { ro.unobserve(el); worn.delete(el) }
    for (const el of document.querySelectorAll(PIECES)) if (!worn.has(el)) { worn.set(el, {}); ro.observe(el) }
  }
}
