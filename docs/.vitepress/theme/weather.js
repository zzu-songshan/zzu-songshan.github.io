// 首页天上落的东西，跟着时令走：冬天下雪，春天落花，夏天白日飘柳絮、夜里飞萤火虫，秋天落叶。隔一阵飞过一队雁。
// 每样东西先画好几张小图，动的时候只挪图，手机上不费电；首屏一滚出去就停
import { lean } from './lean.js'
import { calm } from './motion.js'

const KINDS = {
  snow: { n: 1, fall: 27, sway: 15, spin: 0, size: [1, 3.4] },
  petal: { n: 0.42, fall: 30, sway: 34, spin: 1.1, size: [3.6, 6] },
  fluff: { n: 0.4, fall: 8, sway: 30, spin: 0, size: [1.2, 2.4] },
  firefly: { n: 0.4, fall: -4, sway: 26, spin: 0, size: [1.4, 2.4] },
  leaf: { n: 0.26, fall: 34, sway: 44, spin: 1.5, size: [4.4, 7] }
}
const kindOf = (month, night) => (month < 3 || month === 12 ? 'snow' : month < 5 ? 'petal' : month < 9 ? (night ? 'firefly' : 'fluff') : 'leaf')

// 一张小图：r 是半径，四周留出晕开的地方
function sprite(kind, r, night, dpr) {
  const pad = kind === 'firefly' ? 12 : 4, c = document.createElement('canvas'), g = c.getContext('2d'), size = Math.ceil((r + pad) * 2 * dpr)
  c.width = c.height = size
  g.scale(dpr, dpr); g.translate(size / dpr / 2, size / dpr / 2)
  g.beginPath()
  if (kind === 'petal') { g.moveTo(0, -r); g.bezierCurveTo(r, -r * 0.7, r * 0.8, r * 0.7, 0, r); g.bezierCurveTo(-r * 0.8, r * 0.7, -r, -r * 0.7, 0, -r); g.fillStyle = night ? 'rgba(238,214,212,0.72)' : 'rgba(222,160,158,0.78)' }
  else if (kind === 'leaf') { g.moveTo(0, r); for (const s of [1, -1]) { g.moveTo(0, r); g.quadraticCurveTo(s * r * 1.2, r * 0.1, s * r * 0.9, -r * 0.7); g.quadraticCurveTo(s * r * 0.4, -r * 0.9, 0, -r * 0.45) } g.fillStyle = night ? 'rgba(198,178,130,0.6)' : 'rgba(176,146,86,0.6)' }
  else {
    // 白天的雪落在浅色的天上，靠底下一圈淡淡的影子显出来
    const glow = kind === 'firefly' ? 'rgba(206,232,140,0.95)' : night ? 'rgba(220,232,236,0.5)' : 'rgba(52,92,108,0.6)'
    g.shadowColor = glow; g.shadowBlur = (kind === 'firefly' ? 9 : night ? 3 : 2.6) * dpr
    g.arc(0, 0, r, 0, 7); g.fillStyle = kind === 'firefly' ? 'rgba(240,242,200,1)' : night ? 'rgba(236,242,240,0.92)' : '#fff'
  }
  g.fill()
  return c
}

// 一队雁排成人字，领头的在 x、y。way 是往左还是往右飞，open 是散开几成。远处的一笔勾出来，near 是飞到跟前的，像毛笔撇的，当中粗两头尖
function flock(g, x, y, z, size, t, dpr, way, open, near) {
  g.lineWidth = 1.3 / size * dpr; g.lineCap = 'round'
  for (let i = 0; i < 9; i++) {
    const n = (i + 1) >> 1, wing = 0.75 + 0.45 * Math.sin(t * 5 + i * 1.9), u = (z / 24) * size
    g.setTransform(u, 0, 0, u * wing, (x - way * n * z * 1.5 * open) * dpr, (y + (i % 2 ? 1 : -1) * n * z * 0.6 * open + Math.sin(t * 0.9 + i) * 1.5) * dpr)
    g.beginPath(); g.moveTo(-11, -2); g.quadraticCurveTo(-5.5, -7.5, 0, near ? -1.2 : 0); g.quadraticCurveTo(5.5, -7.5, 11, -2)
    if (near) { g.quadraticCurveTo(5, -4.7, 0, 2.3); g.quadraticCurveTo(-5, -4.7, -11, -2); g.fill() } else { g.setTransform(size, 0, 0, size, 0, 0); g.stroke() }
  }
  g.globalAlpha = 1
}
// 隔一阵飞过一队，从右边山后出来，往左上飞远。phone 时压低一点，不从标题上穿过去
const TRIP = 44, FLIGHT = 25
function geese(g, t, W, H, dpr, ink) {
  const k = ((t + TRIP - 5) % TRIP) / FLIGHT
  if (t < 5 || k >= 1) return
  const phone = W < 768, z = Math.max(15, Math.min(26, W * 0.0115)), size = (0.72 + 0.4 * k) * dpr
  const x = ((phone ? 1.02 : 0.8) - k * (phone ? 1.35 : 0.95)) * W, y = ((phone ? 0.555 : 0.46) - k * (phone ? 0.11 : 0.24)) * H
  g.strokeStyle = ink; g.globalAlpha = 0.78 * Math.min(1, k * 14, (1 - k) * 7)
  flock(g, x, y, z, size, t, dpr, -1, 1)
}
// 自查够线了，一队雁从那句话上飞起来，先往上冲，再排成人字往右飞远。取“雁塔题名”的意思，见 Eligibility.vue
let up
export function lift(el) {
  if (up || calm()) return
  const c = document.createElement('canvas'), g = c.getContext('2d'), W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio, 2), r = el.getBoundingClientRect(), z = W < 768 ? 25 : 36, long = W < 768 ? 4.2 : 5.2
  const x0 = r.left + Math.min(r.width * 0.3, 120), y0 = r.top, ink = getComputedStyle(el).color, t0 = performance.now()
  c.width = W * dpr; c.height = H * dpr; c.className = 'geese'; c.setAttribute('aria-hidden', 'true')
  document.body.append(up = c)
  const step = (now) => {
    const t = (now - t0) / 1000, k = t / long, s = k * (0.55 + 0.45 * k), m = 1 - s
    if (k >= 1) { c.remove(); return (up = undefined) }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height)
    // 一条弯路：起点、拐弯处、右边屏幕外
    const x = m * m * x0 + 2 * m * s * (x0 + W * 0.12) + s * s * (W + z * 8), y = m * m * y0 + 2 * m * s * y0 * 0.3 + s * s * y0 * 0.2
    g.fillStyle = ink; g.globalAlpha = Math.min(1, k * 9)
    flock(g, x, y, z, (0.5 + 0.6 * Math.min(1, k * 1.8)) * dpr, t * 1.5, dpr, 1, Math.min(1, 0.2 + k * 2.4), true)
    requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

export function weather(hero, canvas, month = new Date().getMonth() + 1) {
  if (calm()) return () => {}
  const g = canvas.getContext('2d'), html = document.documentElement
  let W, H, dpr, bits = [], art = [], raf = 0, last = 0, seen = true, K, kind, night, ink, dead = false, time = 0, words = [], lay = 0, side = 0
  const rnd = (a, b) => a + Math.random() * (b - a)
  // z 是远近：远的小、淡、慢
  const born = (b, top) => { const z = Math.random() ** 1.6; return Object.assign(b, { z, x: rnd(-20, W + 20), y: K.fall < 0 ? rnd(H * 0.35, H * 0.8) : top ? rnd(-40, -6) : rnd(-H * 0.7, H * 0.7), s: 0.55 + 0.9 * z, p: rnd(0, 6.3), a: rnd(0, 6.3), v: rnd(-1, 1) }) }
  const set = () => {
    night = html.classList.contains('dark'); kind = kindOf(month, night); K = KINDS[kind]
    ink = getComputedStyle(html).getPropertyValue('--ink-2').trim()
    W = hero.clientWidth; H = hero.clientHeight; dpr = Math.min(devicePixelRatio, 2)
    canvas.width = W * dpr; canvas.height = H * dpr
    const box = hero.getBoundingClientRect()
    words = [...hero.querySelectorAll('h1, .sub, .act')].map((e) => { const r = e.getBoundingClientRect(); return [r.left - box.left, r.top - box.top, r.right - box.left, r.bottom - box.top] })
    art = Array.from({ length: 5 }, (_, i) => sprite(kind, K.size[0] + ((K.size[1] - K.size[0]) * i) / 4, night, dpr))
    bits = Array.from({ length: Math.round(Math.min(120, Math.sqrt(W * H) / 11) * K.n) }, () => born({}))
  }
  const step = (now) => {
    raf = 0
    if (dead) return
    const dt = Math.min(0.05, (now - last) / 1000), end = H * 0.9
    last = now; time += dt
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height)
    geese(g, time, W, H, dpr, ink)
    // 风一阵一阵的
    side += (lay - side) * Math.min(1, dt * 3)
    const wind = Math.sin(now / 5200) * 9 + Math.sin(now / 2100) * 4 + 7 + side * 46
    for (const b of bits) {
      b.p += dt * b.s; b.a += dt * K.spin * b.v
      b.y += dt * K.fall * b.s; b.x += dt * (wind * b.s + Math.cos(b.p) * K.sway * 0.5)
      if (b.y > end || (K.fall < 0 && b.y < H * 0.12)) born(b, true)
      if (b.x > W + 24) b.x = -20; else if (b.x < -24) b.x = W + 20
      if (b.y < -10) continue
      const img = art[Math.round(b.z * 4)], turn = K.spin ? 0.3 + 0.7 * Math.abs(Math.cos(b.p * 1.3)) : 1
      // 飘到字跟前就淡下去，不跟笔画混在一起
      let near = 1
      for (const [l, t, r, o] of words) near = Math.min(near, Math.hypot(Math.max(l - b.x, 0, b.x - r), Math.max(t - b.y, 0, b.y - o)) / 34)
      // 快落到山脚时化在雾里；萤火虫一明一灭
      g.globalAlpha = (0.22 + 0.78 * near) * Math.max(0, Math.min(1, (end - b.y) / (H * 0.26))) * (0.45 + 0.55 * b.z) * (kind === 'firefly' ? Math.max(0, Math.sin(b.p * 1.7)) : 1)
      if (K.spin) { const c = Math.cos(b.a) * dpr, s = Math.sin(b.a) * dpr; g.setTransform(c / dpr * 1, s / dpr * 1, -s / dpr * turn, c / dpr * turn, b.x * dpr, b.y * dpr) } else g.setTransform(1, 0, 0, 1, b.x * dpr, b.y * dpr)
      g.drawImage(img, -img.width / 2, -img.height / 2)
    }
    g.globalAlpha = 1
    go()
  }
  const go = () => { if (seen && !dead && !document.hidden && !raf) raf = requestAnimationFrame(step) }
  const back = () => { last = performance.now(); go() }
  set(); back()
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; back() }); io.observe(hero)
  const ro = new ResizeObserver(() => { if (hero.clientWidth !== W || Math.abs(hero.clientHeight - H) > 1) set() }); ro.observe(hero)
  const mo = new MutationObserver(() => { if (html.classList.contains('dark') !== night) set() }); mo.observe(html, { attributes: true, attributeFilter: ['class'] })
  document.addEventListener('visibilitychange', back)
  const level = lean((v) => { lay = v; hero.style.setProperty('--lay', v) })
  return () => { dead = true; level(); cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); mo.disconnect(); document.removeEventListener('visibilitychange', back) }
}
