// 首页的山画在水里：点一下，涟漪从那里荡开，山跟着晃。苹果设备上，月亮是一颗琉璃球，能拖到山前面去看。
// 平时看到的还是网页里那张线稿，要晃的时候才换成显卡画的这一张，两张一模一样，换的时候看不出来
import { program } from './gl.js'
import { calm } from './motion.js'
import { spring } from './spring.js'

const VERT = 'attribute vec2 a; uniform vec2 size; varying vec2 p; void main() { p = (a * vec2(.5, -.5) + .5) * size; gl_Position = vec4(a, 0., 1.); }'
const FRAG = `precision highp float;
uniform sampler2D pic; uniform vec2 size; uniform float now, full, night, high; uniform vec4 drops[8]; uniform vec4 ball; uniform vec3 sky, paper;
varying vec2 p;
vec4 at(vec2 q) { return texture2D(pic, q / size); }
vec3 air(float y) { float t = clamp(1. - y / high, 0., 1.); return mix(paper, sky, t * t * (1.2 - .2 * t)); }
void main() {
  vec2 push = vec2(0.); float lit = 0.;
  for (int i = 0; i < 8; i++) {
    vec4 d = drops[i]; float a = now - d.z;
    if (d.w <= 0. || a > 5.) continue;
    // 水面是斜着看的，圈是扁的；越往外越慢、越弱
    vec2 v = (p - d.xy) * vec2(1., 1.9); float r = length(v) + .001, x = r - 210. * a * (1. - .06 * a);
    float e = d.w * exp(-x * x / 3600.) * exp(-a * .95) * smoothstep(0., .1, a);
    push += v / r * sin(x * .085) * e; lit += cos(x * .085) * e;
  }
  vec4 c = vec4(0.);
  if (full > 0.) { c = at(p + push * 10.); c.rgb += c.a * lit * mix(.0, .16, night); }
  // 琉璃球：当中放大，边上把四周一圈都收进来
  if (ball.w > 0.) {
    vec2 v = (p - ball.xy) / ball.z; float d = length(v), edge = 1.2 / ball.z;
    if (d < 1. + edge) {
      float d2 = min(d, 1.), z = sqrt(1. - d2 * d2);
      vec3 body = vec3(0.);
      for (int k = 0; k < 3; k++) {
        float bend = .7 + (2.1 + .16 * float(k)) * pow(d2, 3.4);
        vec2 q = ball.xy + v * ball.z * bend; vec4 s = at(q + push * 10.); vec3 one = air(q.y) * (1. - s.a) + s.rgb;
        if (k == 0) body.r = one.r; else if (k == 1) body.g = one.g; else body.b = one.b;
      }
      vec3 day = mix(body, vec3(1.), .3 * z + .12) - .1 * pow(d2, 7.) * vec3(1., .55, .5);
      vec3 dark = body * 1.35 + vec3(.914, .922, .875) * (.3 * z * z + .08 + .42 * pow(d2, 4.) * (.55 - .45 * v.y));
      vec3 o = mix(day, dark, night);
      // 左上角一点高光，右下角一弯漏过来的光
      float hot = smoothstep(.34, .0, length((v - vec2(-.4, -.5)) * vec2(1., 1.55))), low = smoothstep(.2, 0., abs(d2 - .84)) * smoothstep(.2, 1., dot(v, vec2(.55, .83)));
      o += hot * mix(.75, .5, night) + low * mix(.32, .26, night) + pow(d2, 14.) * mix(.25, .3, night) * smoothstep(-.4, 1., -v.y);
      float a = ball.w * smoothstep(1. + edge, 1. - edge, d);
      c = c * (1. - a) + vec4(min(o, 1.), 1.) * a;
    }
  }
  gl_FragColor = c;
}`

// 把网页里那几张线稿照样画到一张图上。颜色粗细从网页里量，不另写一份
async function draw(hero, dpr) {
  const { left, top, width, height } = hero.getBoundingClientRect(), c = document.createElement('canvas'), g = c.getContext('2d')
  c.width = Math.round(width * dpr); c.height = Math.round(height * dpr)
  for (const svg of hero.querySelectorAll('.mountain svg')) {
    const r = svg.getBoundingClientRect(), look = getComputedStyle(svg), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr)
    if (!W || !H) continue
    const copy = svg.cloneNode(true), from = svg.querySelectorAll('path'), to = copy.querySelectorAll('path')
    from.forEach((el, i) => {
      if (el.closest('defs')) return
      const s = getComputedStyle(el)
      if (s.display === 'none') return to[i].remove()
      to[i].removeAttribute('class')
      to[i].setAttribute('style', `fill:${s.fill};fill-opacity:${s.fillOpacity};stroke:${s.stroke};stroke-opacity:${s.strokeOpacity};stroke-width:${parseFloat(s.strokeWidth) * dpr}px;vector-effect:non-scaling-stroke`)
    })
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); copy.setAttribute('width', W); copy.setAttribute('height', H)
    const img = new Image(), url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }))
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url })
    const x = (r.left - left) * dpr, y = (r.top - top) * dpr, fade = (look.maskImage || look.webkitMaskImage || '').match(/([\d.]+)%.*?([\d.]+)%/)
    let pic = img
    if (fade) {
      pic = document.createElement('canvas'); pic.width = W; pic.height = H
      const m = pic.getContext('2d'), l = m.createLinearGradient(0, 0, 0, H)
      m.drawImage(img, 0, 0, W, H); l.addColorStop(fade[1] / 100, '#000'); l.addColorStop(fade[2] / 100, 'transparent')
      m.globalCompositeOperation = 'destination-in'; m.fillStyle = l; m.fillRect(0, 0, W, H)
    }
    g.globalAlpha = +look.opacity; g.drawImage(pic, x, y, W, H); g.globalAlpha = 1
    URL.revokeObjectURL(url)
  }
  return c
}

const rgb = (s) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = s; const n = parseInt(c.fillStyle.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => v / 255) }

export function water(hero, canvas, moon, crystal) {
  const gl = !calm() && canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false })
  if (!gl) return () => {}
  let off, gone = false
  program(gl, VERT, FRAG).then((prog) => { if (!gone) off = flow(gl, prog, hero, canvas, moon, crystal) }, () => {})
  return () => { gone = true; off?.(); gl.getExtension('WEBGL_lose_context')?.loseContext() }
}

function flow(gl, prog, hero, canvas, moon, crystal) {
  const U = (n) => gl.getUniformLocation(prog, n), html = document.documentElement
  const u = Object.fromEntries(['size', 'now', 'full', 'night', 'high', 'drops', 'ball', 'sky', 'paper'].map((n) => [n, U(n)]))
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)

  let size, dpr, round, ready = false, dead = false, drops = [], raf = 0, seen = true, clear = 0, risen = false
  const t0 = performance.now(), clock = () => (performance.now() - t0) / 1000
  const paint = async () => {
    const { width, height } = hero.getBoundingClientRect()
    if (!width || dead) return
    dpr = Math.min(devicePixelRatio, 2, 4096 / Math.max(width, height)); size = [width, height]
    const pic = await draw(hero, dpr).catch(() => null)
    if (!pic || dead) return
    canvas.width = pic.width; canvas.height = pic.height
    gl.viewport(0, 0, pic.width, pic.height)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic)
    const css = getComputedStyle(html)
    gl.uniform2f(u.size, ...size); gl.uniform1f(u.night, +html.classList.contains('dark')); gl.uniform1f(u.high, height)
    gl.uniform3f(u.sky, ...rgb(css.getPropertyValue('--sky').trim())); gl.uniform3f(u.paper, ...rgb(css.getPropertyValue('--paper').trim()))
    round = parseFloat(getComputedStyle(moon, '::before').width) / 2
    ready = true
    wake()
  }
  const frame = () => {
    raf = 0
    if (!ready || dead) return
    const now = clock()
    drops = drops.filter((d) => now - d[2] < 5)
    const busy = drops.length > 0, box = canvas.getBoundingClientRect()
    let ball = [0, 0, 0, 0]
    if (crystal) {
      const r = moon.getBoundingClientRect()
      if (risen) clear = Math.min(1, clear + 0.02)
      ball = [r.left - box.left, r.top - box.top, round, clear * getComputedStyle(moon).opacity]
    }
    gl.uniform1f(u.now, now); gl.uniform1f(u.full, +busy); gl.uniform4f(u.ball, ...ball)
    gl.uniform4fv(u.drops, new Float32Array(32).map((_, i) => drops[i >> 2]?.[i & 3] ?? 0))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    hero.toggleAttribute('data-wave', busy)
    if (crystal && clear > 0) {
      hero.setAttribute('data-crystal', ''); moon.style.setProperty('--clear', `${100 - clear * 100}%`)
      grip.style.cssText = `width: ${round * 2}px; height: ${round * 2}px; transform: translate(${ball[0] - round}px, ${ball[1] - round}px)`
    }
    if (seen && (busy || held || (crystal && risen && clear < 1))) wake()
  }
  const wake = () => { raf ||= requestAnimationFrame(frame) }
  const drip = (x, y, force = 1) => {
    if (!ready) return
    drops.push([x, y, clock(), force]); if (drops.length > 8) drops.shift()
    wake()
  }

  // ---- 点和滑 ----
  let held = null, far = 0
  const local = (e) => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }
  const tap = (e) => {
    if (e.target.closest('a, .grip')) return
    const [x, y] = local(e)
    // 只在有山的地方起波纹
    if (y > size?.[1] * 0.3) drip(x, y, 1)
  }
  // 琉璃球画在山前面，月亮原来的光晕还留在山后面。手指按的是盖在球上的一个看不见的圆
  const grip = document.createElement('i')
  grip.className = 'grip'
  if (crystal) hero.append(grip)
  const drift = (e) => {
    if (held || e.pointerType !== 'mouse') return
    far += Math.hypot(e.movementX, e.movementY)
    if (far > 130) { far = 0; const [x, y] = local(e); if (y > size?.[1] * 0.4) drip(x, y, 0.32) }
  }
  // 拖着琉璃球走，松手它自己弹回天上
  const put = { x: 0, y: 0 }, sx = spring((v) => { put.x = v; place() }, 120, 11), sy = spring((v) => { put.y = v; place() }, 120, 11)
  const place = () => { moon.style.translate = `${put.x}px ${put.y}px`; wake() }
  const grab = (e) => { e.preventDefault(); held = { x: e.clientX - put.x, y: e.clientY - put.y }; grip.setPointerCapture(e.pointerId); wake() }
  const pull = (e) => { if (held) { sx.go(e.clientX - held.x); sy.go(e.clientY - held.y) } }
  let slid = false
  const drop = () => { if (!held) return; held = null; slid = Math.hypot(put.x, put.y) > 6; sx.go(0); sy.go(0) }
  // 拖过的不算点。只点一下是换昼夜，见 Home.vue
  const click = (e) => { if (slid) e.stopPropagation() }

  const on = [[hero, 'click', tap], [hero, 'pointermove', drift], [grip, 'pointerdown', grab], [grip, 'pointermove', pull], [grip, 'pointerup', drop], [grip, 'pointercancel', drop], [grip, 'click', click], [window, 'scroll', () => crystal && seen && wake()]]
  on.forEach(([el, k, f]) => el.addEventListener(k, f, { passive: k !== 'pointerdown' }))
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake() }); io.observe(hero)
  let later
  const redo = () => { clearTimeout(later); later = setTimeout(paint, 250) }
  let wide = innerWidth
  const ro = new ResizeObserver(() => { if (innerWidth !== wide || Math.abs(hero.offsetHeight - (size?.[1] ?? 0)) > 1) { wide = innerWidth; redo() } }); ro.observe(hero)
  const mo = new MutationObserver(redo); mo.observe(html, { attributes: true, attributeFilter: ['class'] })
  // 月亮升到位了，再化成琉璃
  if (crystal) Promise.all(moon.getAnimations({ subtree: true }).filter((a) => a.timeline === document.timeline).map((a) => a.finished)).catch(() => {}).then(() => { risen = true; wake() })
  // 开场放完，一滴水落在山脚
  let first
  paint().then(() => { first = setTimeout(() => { if (scrollY < 200 && size) drip(size[0] * 0.44, size[1] * 0.72, 1.1) }, 700) })
  return () => {
    dead = true; grip.remove(); hero.removeAttribute('data-wave'); hero.removeAttribute('data-crystal'); clearTimeout(first); clearTimeout(later); cancelAnimationFrame(raf); sx.stop(); sy.stop(); io.disconnect(); ro.disconnect(); mo.disconnect()
    on.forEach(([el, k, f]) => el.removeEventListener(k, f))
  }
}
