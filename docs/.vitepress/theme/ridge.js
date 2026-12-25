// 全站的山都在这里画，只算线的位置，颜色和粗细写在各组件的样式里
import { layers, total } from './people.js'

// 画过一次就记住，翻页回来不用重画
const once = (f) => { let v; return () => (v ??= f()) }

// ---- 起伏 ----
const rng = (s) => () => {
  s = (s + 0x6d2b79f5) | 0
  let t = Math.imul(s ^ (s >>> 15), 1 | s)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
function noise(seed) {
  const r = rng(seed)
  const g = Array.from({ length: 512 }, () => r() * 2 - 1)
  return (x) => {
    const i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10)
    return g[i & 511] * (1 - u) + g[(i + 1) & 511] * u
  }
}
function fbm(n, x, octaves, gain = 0.5) {
  let a = 1, s = 0, t = 0
  for (let i = 0; i < octaves; i++) { s += a * n(x); t += a; a *= gain; x = x * 2.03 + 17.3 }
  return s / t
}

// ---- 天际线：[横坐标，高度]，都是 0 到 1 ----
// 从登封城里往北望嵩山：左边少室山，右边太室山，中间是关口
const SONG = [
  [-0.05, 0.05], [0, 0.1], [0.038, 0.155], [0.068, 0.2], [0.09, 0.29], [0.111, 0.43], [0.126, 0.5], [0.137, 0.6], [0.15, 0.655],
  [0.161, 0.615], [0.174, 0.645], [0.186, 0.56], [0.201, 0.55], [0.216, 0.42], [0.234, 0.315], [0.255, 0.25], [0.28, 0.31],
  [0.303, 0.42], [0.323, 0.5], [0.343, 0.6], [0.362, 0.7], [0.378, 0.77], [0.395, 0.875], [0.412, 0.93], [0.427, 0.905],
  [0.443, 0.925], [0.461, 0.85], [0.48, 0.8], [0.499, 0.79], [0.521, 0.69], [0.543, 0.62], [0.565, 0.605], [0.59, 0.5],
  [0.615, 0.42], [0.65, 0.375], [0.685, 0.29], [0.725, 0.215], [0.775, 0.185], [0.825, 0.13], [0.875, 0.11], [0.965, 0.05], [1.2, 0.03]
]
const FAR = [
  [-0.05, 0.1], [0.1, 0.16], [0.25, 0.2], [0.4, 0.16], [0.5, 0.26], [0.58, 0.4], [0.64, 0.47], [0.69, 0.44], [0.74, 0.36],
  [0.79, 0.33], [0.83, 0.38], [0.87, 0.35], [0.92, 0.25], [0.97, 0.29], [1.05, 0.24]
]
// 几个控制点之间连成平滑的曲线
function spline(P, x) {
  let i = 0
  while (i < P.length - 2 && P[i + 1][0] < x) i++
  const at = (j) => P[Math.max(0, Math.min(P.length - 1, j))]
  const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
  const h = p2[0] - p1[0], t = (x - p1[0]) / h, t2 = t * t, t3 = t2 * t
  const m1 = (p2[1] - p0[1]) / (p2[0] - p0[0]), m2 = (p3[1] - p1[1]) / (p3[0] - p1[0])
  return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * h * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * h * m2
}
// 返回 (k, t) => 山高。t 是深度，从山脊 0 到山脚 1，越往下山势越缓。山有 wide 个画布那么宽，每个画布取 K 个点
function profile(P, K, seed, rough, wide = 1) {
  const n = noise(seed), M = K * wide
  const crest = Array.from({ length: M + 1 }, (_, k) => {
    const h = spline(P, k / K)
    return h + rough * (0.35 + h) * fbm(n, (k / K) * 26, 5, 0.56)
  })
  // 往下一共 8 层，一层比一层平缓。用到哪一层才算哪一层
  const L = 8, lv = [crest]
  const level = (l) => {
    if (lv[l]) return lv[l]
    const s = K * 0.0026 * l ** 1.7 + 0.8, R = Math.ceil(s * 2.6)
    const g = Array.from({ length: 2 * R + 1 }, (_, j) => Math.exp(-((j - R) ** 2) / (2 * s * s)))
    const w = g.reduce((a, b) => a + b)
    return (lv[l] = crest.map((_, k) => g.reduce((a, b, j) => a + b * crest[Math.min(M, Math.max(0, k + j - R))], 0) / w))
  }
  return (k, t) => {
    const u = Math.min(L - 0.001, t ** 0.62 * L), i = Math.floor(u)
    const kk = Math.max(0, Math.min(M, k)), k0 = Math.floor(kk), k1 = Math.min(M, k0 + 1)
    const v = (q) => level(q)[k0] * (1 - kk + k0) + level(q)[k1] * (kk - k0)
    return u === i ? v(i) : v(i) * (1 - u + i) + v(i + 1) * (u - i)
  }
}

// ---- 写成路径：等距取点，点与点之间用曲线过渡（二次 B 样条），放大了也没有折角 ----
// 坐标放大十倍、取偶数，中点就是整数；t 命令自己会推控制点，所以每个点只用写两个数。
// 每一小段都从两点的正中接到正中，所以可以只写第 a 到第 b 个点，几段接起来还是一条顺的线
const even = (v) => Math.round(v * 5) * 2
function d(pts, a = 0, b = pts.length - 1) {
  const n = pts.length - 1, first = Math.max(1, a), last = Math.min(n - 1, b)
  const at = (i) => [even(pts[i][0]), even(pts[i][1])]
  const mid = (i) => { const [x, y] = at(i), [u, v] = at(i + 1); return [(x + u) / 2, (y + v) / 2] }
  const go = (u, v) => `${u < 0 ? '' : ' '}${u}${v < 0 ? '' : ' '}${v}`
  let [x, y] = mid(first - 1)
  let s = a ? `M${x} ${y}` : `M${at(0).join(' ')}L${x} ${y}`
  for (let i = first; i <= last; i++) {
    const [u, v] = mid(i), [cx, cy] = at(i)
    s += (i === first ? `q${go(cx - x, cy - y).trim()}` : i === first + 1 ? 't' : '') + go(u - x, v - y)
    x = u; y = v
  }
  return b === n ? `${s}L${at(n).join(' ')}` : s
}
// 横着走一遍：每隔 step 取一个点。步子一样长，压缩后很小。off 是第一步提前多少，0 到 1
const walk = (w, step, f, off = 0) => { const h = even(step) / 10, x0 = even(off * h) / 10; return Array.from({ length: Math.ceil((w + x0) / h) + 1 }, (_, k) => f((k * h - x0) / w)) }

// ---- 首页的山：一根线一个人，按年份分层，画布 1440 × 900 ----
// 月亮挂在横坐标 MOON 的地方。朝着月亮的坡亮，背着的坡暗，靠同一根线上的浓淡画出来
const W = 1440, H = 900, K = 480, MOON = 0.255, TONES = 8
const hump = (x, a, b) => (x <= a || x >= b ? 0 : Math.sin((Math.PI * (x - a)) / (b - a)))
// 支脉从两座山顶往下散开，越往山脚离得越远
const spread = (x) => 0.03 * hump(x, 0.148, MOON) + 0.1 * hump(x, 0.415, 1.15) - 0.05 * hump(x, -0.12, 0.148) - 0.045 * hump(x, MOON, 0.415)
function range(P, { n, amp, base, pitch, seed, rough, pow, open = 0, moon = MOON, soft = true, wide = 1 }) {
  const M = K * wide, pr = profile(P, K, seed, rough, wide), w = noise(91), grain = noise(37), r = rng(7)
  let y = 0, up
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1), A = amp * (1 - t) ** pow
    if (i) y += pitch * (1 + 0.45 * fbm(w, i * 0.21 + seed * 3, 2))
    // 后一根总在前一根下面，挤到一起也不穿过去
    const Y = Array.from({ length: M + 1 }, (_, k) => {
      const x = k / K, v = base + y - A * pr((x - open * Math.sqrt(t) * spread(x)) * K, t) + 1.6 * fbm(w, x * 8 + i * 0.12 + seed, 3) * (1 + 2 * t)
      return up ? Math.max(v, up[k] + 1.1) : v
    })
    up = Y
    const at = (x) => { const u = Math.max(0, Math.min(wide, x)) * K, k = Math.min(M - 1, Math.floor(u)); return Y[k] + (Y[k + 1] - Y[k]) * (u - k) }
    // 浓淡 0 到 1：看这一点的坡朝哪边。每根线错开一点，明暗交界处就不会齐刷刷一条边
    const shift = (r() - 0.5) * 0.018, jump = (r() - 0.5) * 0.7
    const tone = (x) => {
      const slope = (at(x + 0.009) - at(x - 0.009)) / (0.018 * W), away = Math.max(-1, Math.min(1, (x - moon) * 7))
      return Math.max(0, 0.5 + 0.5 * Math.tanh(1.5 * slope * away - 0.08)) * (1 + 0.24 * fbm(grain, x * 46 + i * 0.7, 2))
    }
    // 越往山脚线越平，点也取得越稀
    const level = (x) => tone(x + shift) * TONES + jump, row = walk(W * wide, 9 + 9 * t, (u) => { const x = u * wide; return [x * W, at(x), level(x)] }, i && r())
    // 明暗变得快的地方，在原来的弧线上多补几个点，好一档一档地过渡，线不会突然亮起来。最上面的山脊不用补
    return soft && i ? row.flatMap((p, k) => {
      const q = row[k + 1] || p, n = Math.min(4, Math.ceil(Math.abs(q[2] - p[2]) / 0.9)) || 1
      return Array.from({ length: n }, (_, j) => { const x = p[0] + ((q[0] - p[0]) * j) / n; return j ? [x, spline(row, x), level(x / W)] : p })
    }) : row
  }).filter((row) => row.some(([, y]) => y < H * 0.97))
}
// 把每根线按浓淡切成几段，浓淡一样的写进同一条路径，--k 从 1 最亮到 8 最暗。差得够多才换一档，不切得太碎
function shade(rows) {
  const out = [], level = (v) => Math.max(1, Math.min(TONES, Math.round(v)))
  for (const row of rows) {
    for (let a = 0, i = 1, k = level(row[0][2]); i <= row.length; i++) {
      if (i < row.length && Math.abs(row[i][2] - k) < 0.8) continue
      ;(out[k] ||= []).push(d(row, a, i - 1))
      if (i < row.length) { a = i; k = level(row[i][2]) }
    }
  }
  return out.map((p, k) => `<path style="--k:${k}" d="${p.join('')}"/>`).join('')
}
const song = once(() => range(SONG, { n: total, amp: 372, base: 768, pitch: 3.3, seed: 11, rough: 0.07, pow: 1.45, open: 1 }))
// 山体单独一张，垫在线的后面。手机上线往下淡出，山体不跟着变透，落在山后的月亮就不会露出来
export const rock = () => `<path d="${d(song()[0])}V9000H0z"/>`
export const mountain = once(() => {
  const far = range(FAR, { n: 40, amp: 230, base: 735, pitch: 3.4, seed: 5, rough: 0.035, pow: 1.2 }), near = song()
  // 山脊是有粗细的一笔，跟着浓淡走。白天背光处粗，夜里朝月亮的一面粗
  const w = noise(91), crest = near[0]
  // 最细的地方也留 0.7，坡越陡，竖着量就要越厚，不然会细到断开
  const steep = (i) => { const [p, q] = [crest[Math.max(0, i - 1)], crest[i + 1] || crest[i]]; return Math.hypot(1, (q[1] - p[1]) / (q[0] - p[0])) }
  const stroke = (f) => `${d(crest)}L${d(crest.map(([x, y, k], i) => [x, y + 0.7 * steep(i) + f(Math.max(0, Math.min(1, k / TONES))) * (0.75 + 0.6 * fbm(w, (x / W) * 17, 3))]).reverse()).slice(1)}z`
  // 最上面那根就是山脊，不重复画
  let at = 0
  const beds = layers.map((l) => `<g class="${l.ch}">${shade(near.slice(at || 1, (at += l.n)))}</g>`)
  const fog = [[300, 712, 380, 60], [860, 748, 450, 60], [1290, 800, 360, 68], [40, 796, 320, 62]]
  return `<defs>
<linearGradient id="fall" x2="0" y2="1"><stop offset=".58" stop-color="#fff"/><stop offset=".97" stop-color="#000"/></linearGradient>
<radialGradient id="fog"><stop offset="0" stop-color="#000" stop-opacity=".88"/><stop offset=".4" stop-color="#000" stop-opacity=".6"/><stop offset=".75" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<mask id="mist" maskUnits="userSpaceOnUse" x="0" y="0" width="14400" height="9000"><path fill="url(#fall)" d="M0 0h14400v9000H0z"/>${fog.map(([x, y, a, b]) => `<ellipse fill="url(#fog)" cx="${x * 10}" cy="${y * 10}" rx="${a * 10}" ry="${b * 10}"/>`).join('')}</mask>
<clipPath id="behind"><path d="${d(crest)}V0H0z"/></clipPath></defs>
<g mask="url(#mist)"><g class="far" clip-path="url(#behind)">${shade(far)}</g>${beds.join('')}</g><path class="crest day" d="${stroke((k) => 2 * k)}"/><path class="crest night" d="${stroke((k) => 1.6 * (1 - k))}"/>`
})

// ---- 宽屏上，内页两边各露出一段山坡，正文坐在当中，光从中间来。手机菜单底下也用左边这座。画布高同上 ----
// 两道山都比露出来的长。翻一页往前走一段：左边的少室山慢慢退到身后，右边的太室山迎面过来
export const LONG = 1.75
export function valley(i, wide = LONG) {
  const [P, seed, moon] = [
    [[...SONG.filter(([x]) => x < 0.26).map(([x, y]) => [x / 0.27, y]), [1.037, 0.31], [1.12, 0.35], [1.22, 0.3], [1.34, 0.2], [1.48, 0.14], [1.62, 0.07], [1.8, 0.03]], 11, 9],
    [[[-0.05, 0.02], [0.18, 0.05], [0.34, 0.12], [0.47, 0.21], [0.55, 0.23], [0.66, 0.34], [0.74, 0.36], [0.82, 0.33], [0.93, 0.42], [1.05, 0.5], [1.13, 0.56], [1.21, 0.64], [1.29, 0.735], [1.36, 0.785], [1.42, 0.765], [1.48, 0.78], [1.55, 0.72], [1.62, 0.68], [1.7, 0.67], [1.82, 0.56]], 23, -9]
  ][i]
  return shade(range(P, { n: 48, amp: 540, base: 600, pitch: 7.6, seed, rough: 0.014, pow: 1.3, moon, wide }))
}

// ---- 书皮上的暗纹：一本书一座山，头一本是太室山，下一本是少室山。画布 360 × 225 ----
export function cover(i) {
  const [from, wide, seed] = [[0.135, 0.46, 11], [-0.03, 0.27, 23]][i % 2]
  const P = SONG.map(([x, y]) => [(x - from) / wide, y])
  return range(P, { n: 34, amp: 560, base: 600, pitch: 9, seed, rough: 0.02, pow: 1.2, soft: false })
    .map((row) => `<path d="${d(row.filter((_, k) => k % 4 === 0 || k === row.length - 1).map(([x, y]) => [x / 4, y / 4]))}"/>`).join('')
}

// ---- 页尾的山脊：每一届只留最上面那根线，画布 2400 × 200 ----
// 和首页是同一座山，只把关口里的平地放宽一点，好立下一座观星台
const FOOT = [...SONG.filter(([x]) => x < 0.22 || x > 0.3), [0.23, 0.32], [0.243, 0.275], [0.268, 0.27], [0.285, 0.31]].sort((a, b) => a[0] - b[0])
function slope() {
  const K = 420, pr = profile(FOOT, K, 11, 0.075), w = noise(91)
  return (x, t, at) => 88 + 96 * t ** 0.8 - 86 * (1 - t) ** 1.2 * pr(x * K, t) + 2 * fbm(w, x * 9 + at, 3)
}
// 山脊在 x 处有多高，从上往下算的百分比。古迹按这个站上去
export const ground = (x) => slope()(x, 0, 0) / 2
export const foothill = once(() => {
  const y = slope()
  let at = 0
  const rows = layers.map((l) => {
    const t = at / (total - 1), row = walk(2400, 10 + 20 * t, (x) => [x * 2400, y(x, t, at)])
    at += l.n
    return d(row)
  })
  // 先铺一层纸色，把古迹的脚挡在山脊后面
  return `<path class="ground" d="${rows[0]}V2000H0z"/>` + rows.map((s, i) => `<path class="${layers[i].ch}" d="${s}"/>`).join('')
})

// ---- 山脚剖面：左边是平的，往右顺着山坡起来。画布 640 × (RISE + 人数) × UNIT ----
export const UNIT = 4, RISE = 44
// 渐变只留转折的地方：两头连一条直线，中间差得最远的那个不到 0.05，中间的就都不要
function bends(P, a = 0, b = P.length - 1) {
  const off = (i) => { const u = (P[i][0] - P[a][0]) / (P[b][0] - P[a][0]); return Math.max(...[1, 2].map((j) => Math.abs(P[i][j] - P[a][j] - u * (P[b][j] - P[a][j])))) }
  let far = a
  for (let i = a + 1; i < b; i++) if (off(i) > off(far)) far = i
  return off(far) < 0.05 ? [P[a], P[b]] : [...bends(P, a, far), ...bends(P, far, b).slice(1)]
}
// 一层一段，最上面那根线单独写
export const folds = once(() => {
  const slope = noise(3), own = noise(19), r = rng(5)
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
  // 起伏每往下一层就往右挪一点，坡面有了纵深
  const wave = (x, i) => 30 * ease(x * 1.5) * fbm(slope, x * 3.4 - i * 0.0075, 2)
  const y = (x, i) => (RISE + i) * UNIT + 0.5 - (RISE - 5) * UNIT * Math.max(0, x) ** 1.75 + wave(x, i)
  let at = 0
  return layers.map((l, n) => {
    const rows = Array.from({ length: l.n }, (_, j) => walk(640, 16, (x) => [x * 640, y(x, at + j) + 1.4 * ease(x * 3) * fbm(own, x * 7 + (at + j) * 0.17, 3)], j && r()))
    // 光还是从左上方来：往上抬的一面亮，往下落的一面暗。明暗也跟着起伏往右挪，
    // 所以整层用一条斜着的渐变就够了：沿着这一层正中的线取明暗，算出每一处落在渐变的哪个位置
    const mid = at + l.n / 2, dir = [UNIT, (-640 * 0.0075) / 3.4], size = dir[0] ** 2 + dir[1] ** 2
    const stops = bends(Array.from({ length: 49 }, (_, k) => {
      const x = k / 48
      return [(x * 640 * dir[0] + y(x, mid) * dir[1]) / size, 0.5 + 0.5 * Math.tanh((wave(x + 0.02, mid) - wave(x - 0.02, mid)) * 0.42), Math.min(1, x / 0.23)]
    }))
    const [a, b] = [stops[0][0], stops[stops.length - 1][0]], end = (t) => dir.map((v) => even(v * t))
    const [[x1, y1], [x2, y2]] = [end(a), end(b)]
    at += l.n
    return `<g><linearGradient id="fold-${n}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([t, k, f]) => `<stop offset="${((t - a) / (b - a)).toFixed(3)}" style="--k:${k.toFixed(2)};--f:${f.toFixed(2)}"/>`).join('')}</linearGradient><path stroke="url(#fold-${n})" d="${rows.slice(1).map((row) => d(row)).join('')}"/></g><path class="top" d="${d(rows[0])}"/>`
  })
})
