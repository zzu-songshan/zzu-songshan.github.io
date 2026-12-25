// 网页底下铺着一层水墨：石青石绿在水里慢慢化开。往下读，水跟着往上走；手指、鼠标划过，墨被带着走。
// 十几秒没人碰，就停在那儿，不耗电。系统关了动画的，墨是干的，像印在纸上，跟正文一起滚
import { program } from './gl.js'
import { lean } from './lean.js'
import { calm } from './motion.js'

const VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'
// 噪声套着噪声扭两遍，再横着拉开，就是远山间一层一层化开的墨。c0 到 c3 是留白、石绿、石青和最亮处。
// 墨干了边上会深一线，tide 画的是这个；最后加一点极淡的颗粒，免得大片渐变里看出一圈圈的台阶
const FRAG = `precision highp float;
uniform vec2 F, V; uniform float L, T, S, X; uniform vec3 c0, c1, c2, c3;
vec2 h(vec2 p){ vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy) * 2. - 1.; }
float n(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(dot(h(i), f), dot(h(i + vec2(1, 0)), f - vec2(1, 0)), u.x), mix(dot(h(i + vec2(0, 1)), f - vec2(0, 1)), dot(h(i + 1.), f - 1.), u.x), u.y); }
float g(vec2 p){ return n(p) + n(p * 2.03 + 7.) * .42 + n(p * 4.1 + 19.) * .14; }
float tide(float x){ return exp(-x * x * 1300.); }
void main(){
  vec2 p = gl_FragCoord.xy / L, q, r, w = p - F;
  p -= V * exp(-dot(w, w) * 14.);
  p = p * vec2(.64, 1.75) + vec2(X, -S);
  q = vec2(g(p + T * .02), g(p + vec2(5.2, 1.3) - T * .017));
  r = vec2(g(p + 1.3 * q + vec2(1.7, 9.2) + T * .03), g(p + 1.3 * q + vec2(8.3, 2.8) - T * .026));
  float f = g(p + vec2(1.7, .8) * r);
  vec3 o = mix(c0, c1, smoothstep(-.3, .5, f));
  o = mix(o, c2, smoothstep(-.15, .55, r.x));
  o = mix(o, c3, smoothstep(0., .7, f * .8 + q.y * .7) * .8);
  o = mix(o, c1, tide(f - .03) * .16 + tide(r.x - .14) * .1);
  gl_FragColor = vec4(o + (fract(dot(h(gl_FragCoord.xy), vec2(3.7, 9.1))) - .5) / 200., 1.);
}`
const INK = {
  light: ['#eff6f3', '#badbd2', '#c8dcea', '#ffffff'],
  dark: ['#0c171a', '#133332', '#142b41', '#1c4a49']
}
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

// 水墨画好了，首页的涟漪才来：两样都要显卡现编程序，挤在一起画面会顿一下
let done
export const inked = new Promise((ok) => { done = ok })

// 网页打开完、浏览器闲下来再画，画好之前是 leaf.css 里那几团淡色
export function scene() {
  const canvas = document.createElement('canvas')
  canvas.className = 'scene'
  canvas.setAttribute('aria-hidden', 'true')
  const go = () => (window.requestIdleCallback || setTimeout)(() => {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' })
    if (!gl) return done()
    program(gl, VERT, FRAG).then((prog) => flow(canvas, gl, prog)).catch(() => {}).then(() => setTimeout(done, 400))
  }, { timeout: 1500 })
  document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true })
}

function flow(canvas, gl, prog) {
  const at = Object.fromEntries(['F', 'V', 'L', 'T', 'S', 'X', 'c0', 'c1', 'c2', 'c3'].map((k) => [k, gl.getUniformLocation(prog, k)]))
  // 每次打开，水的样子都不一样
  const still = calm(), born = still ? 117 : Math.random() * 200
  let t = 0, y = scrollY, awake = 14, raf = 0, last = 0, H = 1, L = 1, fx = 0.2, fy = 0.6, vx = 0, vy = 0, lay = 0, side = 0
  const paint = () => {
    gl.uniform1f(at.T, born + t); gl.uniform1f(at.S, still ? (y * 1.75) / L : y / 2600); gl.uniform1f(at.X, side * 0.09)
    gl.uniform2f(at.F, fx, fy); gl.uniform2f(at.V, vx, vy)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const fit = () => {
    // 墨色都是化开的，画小图放大就够。屏幕越宽，墨铺得越开
    const W = canvas.clientWidth || innerWidth, k = 0.34
    H = canvas.clientHeight || innerHeight
    L = Math.max(H, W * 0.72)
    canvas.width = Math.round(W * k); canvas.height = Math.round(H * k)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform1f(at.L, L * k)
    paint()
  }
  const dye = () => {
    INK[document.documentElement.classList.contains('dark') ? 'dark' : 'light'].forEach((hex, i) => gl.uniform3fv(at[`c${i}`], rgb(hex)))
    paint()
  }
  const step = (now) => {
    raf = 0
    const dt = Math.min(0.05, (now - last) / 1000)
    // 一秒三十张够了
    if (dt < 0.03 && last) return (raf = requestAnimationFrame(step))
    last = now
    awake -= dt
    t += dt * Math.min(1, Math.max(0, awake / 4)) * 1.6
    y += (scrollY - y) * Math.min(1, dt * 7)
    vx *= 0.94; vy *= 0.94
    side += (lay - side) * Math.min(1, dt * 4)
    paint()
    if (awake > 0 && !document.hidden) raf = requestAnimationFrame(step)
  }
  const wake = (long = 14) => { awake = Math.max(awake, long); if (!raf && !still && !document.hidden) { last = 0; raf = requestAnimationFrame(step) } }
  let px, py
  const drag = ({ clientX, clientY, type }) => {
    if (type === 'pointerdown') { px = clientX; py = clientY }
    if (px !== undefined) { vx = Math.max(-0.16, Math.min(0.16, vx + ((clientX - px) / L) * 0.6)); vy = Math.max(-0.16, Math.min(0.16, vy - ((clientY - py) / L) * 0.6)) }
    px = clientX; py = clientY
    fx = clientX / L; fy = (H - clientY) / L
    wake()
  }
  document.body.prepend(canvas)
  new ResizeObserver(fit).observe(canvas)
  new MutationObserver(dye).observe(document.documentElement, { attributeFilter: ['class'] })
  canvas.addEventListener('webglcontextlost', () => canvas.remove())
  dye()
  if (!still) {
    addEventListener('scroll', () => wake(), { passive: true })
    for (const k of ['pointerdown', 'pointermove']) addEventListener(k, drag, { passive: true })
    document.addEventListener('visibilitychange', () => wake(6))
    lean((v) => { lay = v; wake(6) })
    wake()
  } else addEventListener('scroll', () => { y = scrollY; paint() }, { passive: true })
  requestAnimationFrame(() => canvas.setAttribute('data-on', ''))
}
