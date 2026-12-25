// 嵩山脚下的古迹，一页一处，立在页尾的山脊上。都是一根根线叠起来的，和首页的塔一样。
// 原点在脚下正中，往上是负。b 是挡住身后的纸色，f 是细线，l 是轮廓，t 是实心，
// o 是门洞和凹槽，w 是窗，夜里亮着灯，g 是窗格，h 是灯笼，只在夜里有
const r = (v) => +v.toFixed(1)
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const both = (f) => f(-1) + f(1)
const box = (x, y, w, h) => `M${r(x)} ${r(y)}h${r(w)}v${r(h)}h${r(-w)}z`
const draw = (o) => ['b', 'w', 'g', 'f', 'l', 'o', 't', 'h'].map((k) => (o[k] ? `<path class="${k}" d="${o[k]}"/>` : '')).join('')

// 屋顶：檐口半宽 a、高 y，屋脊半宽 b、高 top，lift 是翼角翘起多少，n 是瓦垄数，horn 是脊两头翘多高
function roof(cx, a, y, b, top, lift, n, horn = 3.4) {
  const X = (x) => r(cx + x), my = r(y - (y - top) * 0.24), end = (u) => r(y - lift * Math.max(0, (Math.abs(u) - 0.4) / 0.6) ** 2)
  const fall = (s) => `${X(s * (b + (a - b) * 0.36))} ${my}`
  const eave = lift ? `${X(a)} ${end(1)}Q${X(a * 0.74)} ${r(y)} ${X(a * 0.4)} ${r(y)}H${X(-a * 0.4)}Q${X(-a * 0.74)} ${r(y)} ${X(-a)} ${end(-1)}` : `${X(a)} ${r(y)}H${X(-a)}`
  const body = `M${X(-b)} ${r(top)}H${X(b)}Q${fall(1)} ${eave}Q${fall(-1)} ${X(-b)} ${r(top)}z`
  const tiles = list(n - 1, (i) => {
    const u = -1 + (2 * (i + 1)) / n, p = b * u, q = a * u * 0.985
    return `M${X(p)} ${r(top)}Q${X(p + (q - p) * 0.36)} ${my} ${X(q)} ${end(u)}`
  })
  // 屋脊是一道厚一点的线
  const ridge = box(cx - b, top - 2.2, 2 * b, 2.2)
  return { b: body + ridge, f: tiles, l: body + ridge + (horn ? both((s) => `M${X(s * b)} ${r(top - 2.2)}q${s * 1.2} ${-horn} ${-s * 2.2} ${r(-horn * 1.2)}`) : '') }
}
// 石墙：一层层平着垒，竖缝错开
const courses = (n, y, h, a, b, joint) => list(n, (i) => {
  const Y = y - h * i
  let s = i ? `M${r(a)} ${r(Y)}H${r(b)}` : ''
  for (let x = a + joint * (i % 2 ? 0.55 : 1.05); x < b - 2.5; x += joint) s += `M${r(x)} ${r(Y)}v${r(-h)}`
  return s
})

// 太室阙：汉代的一对石阙，外矮内高，进山先从中间过
function que() {
  return both((s) => {
    const X = (x) => r(s * x), poly = (P) => `M${P.map(([x, y]) => `${X(x)} ${y}`).join('L')}z`
    const main = poly([[15, 26], [15, -46], [12, -54], [42, -54], [39, -46], [39, 26]])
    const low = poly([[39, 26], [39, -32], [57, -32], [54, -26], [54, 26]])
    const cap = poly([[8, -54], [8, -57], [17, -67], [37, -67], [46, -57], [46, -54]])
    const lid = poly([[42, -32], [42, -42], [53, -42], [61, -35], [61, -32]])
    const tile = [18.5, 23, 27, 31, 35.5].map((x, i) => `M${X(x)} -67L${X([12, 20, 27, 34, 42][i])} -57`).join('') + `M${X(8)} -57H${X(46)}M${X(46.5)} -42L${X(48)} -35M${X(50.5)} -42L${X(55)} -35M${X(42)} -35H${X(61)}`
    const span = (p, q) => [Math.min(X(p), X(q)), Math.max(X(p), X(q))]
    const stone = courses(7, 0, 6.6, ...span(15, 39), 11) + `M${X(15)} -46H${X(39)}` + courses(4, 0, 6.6, ...span(39, 54), 12) + `M${X(39)} -26H${X(54)}`
    return draw({ b: low + lid + main + cap, f: stone + tile, l: low + lid + main + cap })
  })
}

// 观星台：元代量日影的台子，正中一道凹槽，地上伸出一条带刻度的石圭
function tai() {
  const H = 48, at = (y) => 42 + (20 * y) / H
  const body = `M${-at(0)} 26V0L${-at(-H)} ${-H}H${at(-H)}L${at(0)} 0V26z`
  const rail = both((s) => `M${s * 11} 0L${r(s * at(-24))} -24V-28.500L${s * 11} -5z`)
  const bricks = both((s) => list(10, (i) => {
    const y = -4.4 * (i + 1), b = at(y)
    if (y < -28.5) return `M${s * 5} ${r(y)}H${r(s * b)}`
    // 踏道的护栏斜着上去，砖缝到它那里断开
    const k = (at(-24) - 11) / 24, u = 11 - y * k, v = 11 - (y + 5) * k
    return `M${s * 5} ${r(y)}H${r(s * Math.max(11, v))}` + (u < b - 1 ? `M${r(s * u)} ${r(y)}H${r(s * b)}` : '')
  }))
  const hut = (s) => {
    const x = s * 14.5, R = roof(x, 9.4, -60, 7.6, -67, 0, 6, 0), wall = box(x - 7, -60, 14, 12)
    return draw({ b: wall + R.b, f: R.f, l: wall + R.l, o: box(x - 2, -56, 4, 8) })
  }
  const top = box(-23.5, -H - 3, 47, 3), rule = box(42, -5, 86, 31)
  return draw({ b: rule, f: list(16, (i) => `M${r(47 + i * 5.05)} -5v${i % 5 === 4 ? 5 : 2.6}`), l: rule + 'M42 0H128' })
    + draw({ b: body, f: bricks, l: body + rail, o: box(-5, -H, 10, H + 26) })
    + draw({ b: top, l: top + 'M-7.500 -57H7.500M-7.500 -54.500H7.500' }) + both(hut)
}

// 大唐碑：嵩阳书院门口的一通大碑，刻满了字，碑首像云托着宝珠
function bei() {
  const foot = box(-21, -4, 42, 30) + box(-18, -12, 36, 8)
  const slab = 'M-13.500 -12L-12.800 -55H12.800L13.500 -12z', head = box(-12.8, -66, 25.6, 11)
  const cloud = 'M-13.500 -66q-2.500 -1.800 -5.200 -1.400q-1.200 -3 -4.300 -3.200q-.7 -3.600 2.200 -5.400h41.600q2.900 1.800 2.200 5.400q-3.100 .2 -4.300 3.200q-2.700 -.4 -5.200 1.400z'
  const crown = 'M-13 -76q-2.600 -4 1.500 -5.200q1.600 -4.800 6.500 -4.400h10q4.900 -.4 6.500 4.400q4.100 1.200 1.500 5.200z'
  const pearl = 'M-3.800 -85.600q-1.700 -5.200 3.800 -9.800q5.500 4.600 3.800 9.800z'
  // 一列一列的碑文，一短划就是一个字
  const words = list(7, (i) => `M${r(-9.3 + i * 3.1)} -51${'v2.200m0 1.700'.repeat(i % 3 === 1 ? 8 : 9)}`)
  return draw({
    b: foot + slab + head + cloud + crown + pearl,
    f: words + list(5, (i) => box(-14.6 + i * 6.2, -9.6, 4.4, 3.6)) + 'M-18 -71.800H18M-9 -81H9',
    l: foot + slab + head + cloud + crown + box(-4.5, -64, 9, 7),
    t: pearl
  })
}

// 嵩阳书院：前面三间大门，后面一进讲堂，夜里亮着灯
function yuan() {
  const hall = roof(0, 55, -36, 53, -49, 0, 26, 2.6), gate = roof(0, 36, -23, 34, -37, 0, 17, 2.6)
  const wall = both((s) => {
    const x = s < 0 ? -86 : 36, body = box(x, -13, 50, 39), cap = box(x - 1.5, -16.5, 53, 3.5)
    return draw({ b: body + cap, f: list(13, (i) => `M${x + 1 + i * 4} -16.500v3.500`), l: body + cap })
  })
  const front = box(-33, -23, 66, 20), base = box(-39, -3, 78, 29)
  const bays = both((s) => box(s > 0 ? 13 : -30, -19.5, 17, 10)), grid = both((s) => list(4, (i) => `M${r(s * (16.4 + i * 3.4))} -19.500v10`) + `M${s * 13} -14.500H${s * 30}`)
  return draw({ b: box(-51, -36, 102, 40) + hall.b, f: hall.f, l: both((s) => `M${s * 51} -36V0`) + hall.l })
    + wall
    + draw({ b: front + gate.b + base, w: bays, g: grid, f: gate.f, l: gate.l + base + bays + [-33, -11, 11, 33].map((x) => `M${x} -23V-3`).join('') + box(-6.5, -25, 13, 5) + 'M-13 0H13', o: box(-7.6, -18, 15.2, 15) })
}

// 一根枝条：中线上每一点写 [横, 竖, 粗细]，两边各描一道顺滑的边
function limb(P) {
  const side = (s) => P.map(([x, y, w], i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], k = (s * w) / 2 / Math.hypot(dx, dy)
    return [x - dy * k, y + dx * k]
  })
  const to = ([x, y]) => `${r(x)} ${r(y)}`
  const curve = (Q) => `${to(Q[0])}` + Q.slice(1, -1).map((q, i) => `Q${to(q)} ${to([(q[0] + Q[i + 2][0]) / 2, (q[1] + Q[i + 2][1]) / 2])}`).join('') + `L${to(Q[Q.length - 1])}`
  return `M${curve(side(1))}L${curve(side(-1).reverse())}z`
}
// 两棵将军柏：一棵斜着身子，一棵树干中间是空的。枝叶也是一层层横线
function bai() {
  let s = 11
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  const tuft = ([cx, cy, w, h]) => {
    const n = Math.round(h / 1.2), rows = list(n, (i) => {
      const v = -1 + (2 * (i + 0.5)) / n, a = w * Math.sqrt(1 - v * v), p = cx - a * (0.82 + 0.26 * rnd()), q = cx + a * (0.82 + 0.26 * rnd()), y = cy + h * v
      return `M${r(p)} ${r(y)}Q${r((p + q) / 2)} ${r(y - h * 0.36)} ${r(q)} ${r(y)}`
    })
    return `<path class="b" d="M${r(cx - w * 0.92)} ${r(cy)}a${r(w * 0.92)} ${r(h * 1.15)} 0 1 1 ${r(w * 1.84)} 0a${r(w * 0.92)} ${r(h * 0.9)} 0 1 1 ${r(-w * 1.84)} 0z"/><path class="l" d="${rows}"/>`
  }
  const wood = [
    [[-46, 26, 11], [-46.500, 0, 9.500], [-52, -15, 7.500], [-62, -26, 5], [-73, -32, 3], [-84, -34, 1.800]],
    [[-54, -16, 5], [-60, -32, 3.800], [-65, -46, 2.600], [-67, -58, 1.600]],
    [[-49, -8, 5.500], [-46, -26, 4], [-46, -40, 2.600], [-43, -50, 1.600]],
    [[22, 26, 24], [22, 2, 20], [23, -14, 16.500], [23, -24, 15]],
    [[20, -16, 10], [12, -32, 7], [-2, -41, 4.500], [-16, -44, 2.800], [-28, -43, 1.800]],
    [[24, -18, 10], [23, -40, 6.500], [17, -58, 4], [13, -76, 2]],
    [[27, -16, 10], [36, -34, 7], [46, -46, 4.500], [58, -52, 2.800], [68, -53, 1.800]],
    [[4, -36, 4], [-2, -50, 3], [-6, -64, 1.800]], [[37, -34, 5], [40, -52, 3.500], [39, -70, 2]]
  ].map(limb).join('')
  const bark = 'M-43 0q-1 -12 -8 -21M-48 1q-1 -10 -5 -15M16 0q3 -12 0 -20q-2 -7 -8 -13M30 0q-3 -10 0 -18q3 -8 9 -14M22 -20q2 -12 0 -22'
  const leaves = [[-86, -36, 15, 6.500], [-74, -46, 13, 5], [-66, -60, 17, 7.500], [-40, -51, 14, 6.500], [-52, -69, 13, 5.500], [-31, -46, 14, 6], [-20, -57, 13, 5.500], [-7, -68, 16, 7.500], [70, -56, 16, 7], [58, -65, 14, 6], [42, -73, 16, 7.500], [12, -81, 18, 8], [29, -88, 14, 6], [27, -64, 9, 4]]
  return `<path class="k" d="${wood}"/>` + draw({ b: wood, f: bark, o: 'M19.500 2q-1.500 -9 3 -14q4.500 5 3.500 14z' }) + leaves.map(tuft).join('')
}

// 崧高峻极坊：四柱三间的牌坊，过去考中了才立得起来
function fang() {
  const mid = roof(0, 23, -52, 13, -62, 3, 10), low = both((s) => { const R = roof(s * 27, 17, -38, 10.5, -46, 2.6, 8, 2.8); return draw({ b: R.b, f: R.f, l: R.l }) })
  const posts = [[-39, 34], [-15, 47], [15, 47], [39, 34]].map(([x, h]) => box(x - 1.7, -h, 3.4, h + 26)).join('')
  const feet = [-39, -15, 15, 39].map((x) => box(x - 4, -8, 8, 34)).join('')
  const beams = box(-15, -31, 30, 3.4) + box(-15, -44, 30, 3.4) + both((s) => { const x = s < 0 ? -39 : 15; return box(x, -23, 24, 3) + box(x, -32.500, 24, 3) })
  // 斗拱：檐下一排小三角
  const bracket = (x0, n, y, h) => list(n, (i) => `M${r(x0 + i * 5)} ${y}l2.500 ${-h}l2.500 ${h}`)
  return draw({ b: posts + beams + box(-15, -52, 30, 8) + both((s) => box(s < 0 ? -39 : 15, -38, 24, 6)), f: bracket(-15, 6, -44, 6.5) + bracket(-39, 4, -32.5, 5) + bracket(19, 4, -32.5, 5) + both((s) => list(4, (i) => `M${s * 27 - 7 + i * 4.700} -29.500v6.500`)), l: posts + beams + box(-8, -40.6, 16, 9.6) })
    + draw({ b: feet, l: feet }) + low + draw({ b: mid.b, f: mid.f, l: mid.l })
}

// 轘辕关：太室和少室之间的山口，古时候进出的通道
function guan() {
  const wall = 'M-33 26V0L-30.500 -34H30.500L33 0V26z', teeth = `M-32 -34V-40${'h5v3h3.900v-3'.repeat(7)}h1.700V-34z`
  const wing = both((s) => `M${s * 31} -20L${s * 74} -9V26H${s * 31}z`)
  const arch = 'M-9.500 26V-13a9.500 9.500 0 0 1 19 0V26z', ring = 'M-13 0V-13a13 13 0 0 1 26 0V0'
  const stones = list(6, (i) => {
    const y = -5.4 * (i + 1), side = Math.max(0, 169 - Math.max(0, -y - 13) ** 2), a = -y - 13 >= 13 ? 0 : Math.sqrt(side), w = 33 + (2.5 * y) / 34
    return a ? both((s) => `M${r(s * a)} ${r(y)}H${r(s * w)}`) : `M${r(-w)} ${r(y)}H${r(w)}`
  }) + list(7, (i) => { const t = (Math.PI * (i + 0.5)) / 7; return `M${r(9.5 * Math.cos(t))} ${r(-13 - 9.5 * Math.sin(t))}L${r(13 * Math.cos(t))} ${r(-13 - 13 * Math.sin(t))}` })
  const joints = both((s) => [[18, 0], [25, 0], [21, -5.4], [29, -5.4], [17, -10.8], [25, -10.8], [21, -16.2], [28.500, -16.2], [18, -21.6], [25, -21.6]].map(([x, y]) => `M${s * x} ${y}v-5.400`).join('')) + both((s) => [42, 52, 62].map((x) => `M${s * x} ${r(-20 + ((x - 31) * 11) / 43)}V0`).join(''))
  const tower = roof(0, 23, -53, 17, -63, 1.6, 12, 2.8), room = box(-16, -53, 32, 17)
  return draw({ b: wing, l: wing }) + draw({ b: room + tower.b, w: list(3, (i) => box(-12.500 + i * 9.500, -49, 6, 7)), f: tower.f, l: room + tower.l + list(3, (i) => box(-12.500 + i * 9.500, -49, 6, 7)) })
    + draw({ b: wall + teeth, f: stones + joints, l: wall + teeth + ring + arch, o: arch })
}

// 亭子：上山的人在这里歇脚、打听路
function ting() {
  const Y = -34, top = -64, roofs = `M-3 ${top}Q-9 -46 -37 -40.500Q-24 ${Y + 1} -12 ${Y}H12Q24 ${Y + 1} 37 -40.500Q9 -46 3 ${top}z`
  const tiles = both((s) => [[1.8, 8, 20, 31, -37.8], [1.2, 5.500, 13.500, 23, -35.2], [0.6, 3, 7.500, 14.500, -34.2], [0.2, 1, 2.500, 5, -34]].map(([a, b, c, e, y]) => `M${r(s * a)} ${top}Q${s * b} -47 ${s * c} -41L${s * e} ${y}`).join(''))
  const posts = [-24, -9.500, 9.500, 24].map((x) => box(x - 1.2, Y, 2.4, 30)).join(''), base = box(-32, -4, 64, 30)
  const rail = both((s) => `M${s * 10.500} -12H${s * 23}M${s * 10.500} -9.500H${s * 23}` + list(4, (i) => `M${s * (12.500 + i * 2.900)} -9.500V-4`))
  const lintel = 'M-24 -29.500H24' + list(11, (i) => `M${-20 + i * 4} -34v4.500`)
  return draw({ b: `M-24 -34H24V-4H-24z`, f: rail + lintel, l: posts })
    + draw({ b: base, l: base + 'M-32 -1H32' })
    + draw({ b: roofs, f: tiles, l: roofs, t: 'M-3 -64q-1.600 -3 1.400 -4.400q-1.600 -2.200 1.600 -6.600q3.200 4.400 1.600 6.600q3 1.400 1.400 4.400z' })
}

// 首页：一个戴斗笠的行人，拄着竹杖，背着行李，从山脚出发。夜里杖头挑着一盏灯笼
function ren() {
  const robe = 'M-2.500 -24q-4.500 9 -7.500 20l4.600 1.200l4.200 -8.200l4.600 9l4.800 -.8q-1.600 -11 -3.200 -20.200q-3.400 -2.400 -7.500 -1z', pack = 'M-4 -23.500q-6.500 -1 -7.200 3.400q-.6 5 3.200 6.200q1.600 -5 4 -9.600z'
  const lamp = 'M10.400 -27.200l4.200 .3v2.100h-.5v-1.700l-3.700 -.2zM14.300 -24.900q2.100 .2 2.100 3.100t-2.100 3.100t-2.100 -3.100t2.100 -3.100z'
  return draw({ b: robe + pack + 'M-1.200 -27.500a3 3 0 0 0 6 0z', h: lamp, f: 'M0 -21q-1 6 -3.600 11M3.600 -21q1 6 2.400 10', l: pack + robe + 'M-1.200 -27.500a3 3 0 0 0 6 0M4.500 -20.500l7.700 3.500M10.500 -27L14.500 3', t: 'M-8 -27.200Q-1 -30.500 2 -35Q4.500 -30.500 11.500 -27.200Q2 -25.200 -8 -27.200z' })
}

// 找不到的页面：一条空船，夜里篷头挂着灯
function zhou() {
  const hull = 'M-46 -7Q-30 -1 -8 -1H16Q36 -1 50 -9Q44 5 30 6H-28Q-40 4 -46 -7z', tent = 'M-17 -1Q-19 -17 0 -18Q19 -17 17 -1z'
  return draw({ b: hull + tent, f: list(6, (i) => `M${r(-14.500 + i * 5.800)} -1Q${r(-16 + i * 6.400)} -14 ${r(-9 + i * 3.600)} -17.200`) + 'M-37 -1.500Q0 6 42 -3', l: hull + tent + 'M24 -1L60 -33', h: 'M16 -13.500l4.700 .3v1.800h-.6v-1.200l-4.100 -.3zM20.400 -11.700q2.200 .2 2.200 3.100t-2.200 3.100t-2.200 -3.100t2.200 -3.100z' })
}

// 哪一页立着哪一处，站在山脊的什么地方（从左到右 0 到 1，挑的都是平地）
export const sights = {
  '/guide/': [que, 0.158],
  '/guide/check': [tai, 0.243],
  '/files/': [bei, 0.426],
  '/files/prepare': [yuan, 0.48],
  '/stories/': [bai, 0.553],
  '/stories/2025-exchange': [fang, 0.638],
  '/stories/2026-green': [guan, 0.746],
  '/faq': [ting, 0.852]
}
export const walker = [ren, 0.074]
export const boat = [zhou, 0.2]
