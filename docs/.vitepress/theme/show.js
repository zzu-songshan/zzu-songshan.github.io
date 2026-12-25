// 往下读时、点按时的动效，每一样都只动一下。字平时都在原处：脚本没到、关了动画，都照常看得见
import { calm } from './motion.js'
import { pace } from './pace.js'

const EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)'
// 还没露过面的东西先藏着，从屏幕底下进来时浮上来。套在里面的不重复算
const LOW = '.vp-doc > div > p, .leaf > :is(p, h2, h3, ul, ol, blockquote, .rail), .elig, .vp-doc :is(tr, li, .src, .dl, .person, details), .VPDocFooter, .home .wrap > :is(h2, p), .home .parts li, .home .kinds > div'
const RISE = [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }]
// 小标题像写字一样，从左往右显出来
const pen = 'linear-gradient(90deg, #000 40%, transparent 60%)'
const WRITE = ['100% 0', '0 0'].map((maskPosition) => ({ maskImage: pen, maskSize: '250% 100%', maskPosition }))

// 古迹一笔一笔画出来
function sketch(svg) {
  for (const p of svg.querySelectorAll('path')) {
    if (getComputedStyle(p).stroke === 'none') { p.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: 1700 }); continue }
    const long = p.getTotalLength() * 1.1
    p.animate([{ strokeDasharray: `${long} ${long}`, strokeDashoffset: long }, { strokeDasharray: `${long} ${long}`, strokeDashoffset: 0 }], { duration: 1900, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' })
  }
}

// 自查的结论变了，也重新写一遍
export const write = (el) => { if (el && !calm()) el.animate(WRITE, { duration: 900, easing: 'cubic-bezier(0.4, 0.1, 0.4, 1)' }) }

// 返回一个函数，每翻到一页叫一次
export function show() {
  if (calm() || !window.IntersectionObserver) return
  const up = (el, n, quick) => {
    el.removeAttribute('data-low')
    if (quick) return
    const h2 = el.matches('h2'), delay = Math.min(n, 9) * 45
    el.animate(h2 ? WRITE : RISE, { duration: h2 ? 1100 : 750, delay, easing: h2 ? 'cubic-bezier(0.4, 0.1, 0.4, 1)' : EASE, fill: 'backwards' })
    el.querySelectorAll('.sight').forEach(sketch)
  }
  const io = new IntersectionObserver((all) => {
    let n = 0
    // 甩得快的是在找东西，点目录跳过来的也是，直接给他看；慢下来才放动画，手机也省力
    const quick = pace() > 1.5
    for (const { target, isIntersecting, boundingClientRect: r } of all) {
      // 已经跑到上面去的，也算露过面了
      if (!isIntersecting && r.bottom > 0) continue
      io.unobserve(target)
      isIntersecting ? up(target, n++, quick) : target.removeAttribute('data-low')
    }
  }, { rootMargin: '0px 0px -5% 0px' })
  // 点了目录：要去的那一屏先把字放出来，落地时不闪一下空白
  addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href*="#"]'), to = a?.pathname === location.pathname && document.getElementById(decodeURIComponent(a.hash.slice(1)))?.getBoundingClientRect().top
    if (!Number.isFinite(to)) return
    const near = [...document.querySelectorAll('[data-low]')].filter((el) => { const r = el.getBoundingClientRect(); return r.bottom > to - 200 && r.top < to + innerHeight })
    for (const el of near) el.removeAttribute('data-low')
  }, true)
  return () => {
    io.disconnect()
    const all = [...document.querySelectorAll(LOW)].filter((el) => !el.parentElement.closest(LOW)), low = all.filter((el) => el.getBoundingClientRect().top > innerHeight)
    for (const el of low) { el.setAttribute('data-low', ''); io.observe(el) }
  }
}

// 点一下，墨在那里洇开。玻璃有自己的亮光，不重复
export function ink() {
  if (calm()) return
  // 苹果的 Safari 要有人在听触摸，按下去的样子才显示
  addEventListener('touchstart', () => {}, { passive: true })
  addEventListener('click', (e) => {
    if (!e.clientX || !e.target.closest?.('a, button, summary, label') || e.target.closest('.dock, .VPSwitch, .search-actions')) return
    const i = document.createElement('i')
    i.className = 'ink-drop'
    i.style.cssText = `left: ${e.clientX}px; top: ${e.clientY}px`
    document.body.append(i)
    i.animate([{ opacity: 1, scale: 0.12 }, { opacity: 0.75, scale: 0.7, offset: 0.4 }, { opacity: 0, scale: 1 }], { duration: 900, easing: 'cubic-bezier(0.1, 0.6, 0.3, 1)' }).finished.finally(() => i.remove())
  }, { passive: true, capture: true })
}

// 鼠标移到书上，书皮跟着侧一侧，反光从上面滑过去
export function tilt() {
  if (calm() || !matchMedia('(hover: hover)').matches) return
  addEventListener('pointermove', ({ target, clientX, clientY }) => {
    const book = target.closest?.('.tale')?.querySelector('.cover')
    if (tilt.on && tilt.on !== book) for (const k of ['--rx', '--ry', '--gloss']) tilt.on.style.removeProperty(k)
    tilt.on = book
    if (!book) return
    const r = book.getBoundingClientRect(), x = Math.max(0, Math.min(1, (clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (clientY - r.top) / r.height))
    book.style.setProperty('--ry', `${(x - 0.5) * 22}deg`); book.style.setProperty('--rx', `${(0.5 - y) * 14}deg`); book.style.setProperty('--gloss', `${(x - 0.5) * 120}%`)
  }, { passive: true })
}

// 鼠标移到一页上，离得近的那一段边亮起来，像手里提着灯。只变颜色不动位置，关了动画的也有
export function glow() {
  if (!matchMedia('(hover: hover)').matches) return
  let on, at
  addEventListener('pointermove', ({ target, clientX, clientY, pointerType }) => {
    if (pointerType === 'touch') return
    const page = target.closest?.('.leaf, .elig, .home .parts li, .home .kinds, .pager-link')
    if (page !== on) { on?.removeAttribute('data-near'); page?.setAttribute('data-near', ''); on = page }
    if (!page) return
    // 一帧只算一次
    at ??= (requestAnimationFrame(() => {
      const r = on?.getBoundingClientRect()
      if (r) { on.style.setProperty('--mx', `${at[0] - r.left}px`); on.style.setProperty('--my', `${at[1] - r.top}px`) }
      at = undefined
    }), [])
    at[0] = clientX; at[1] = clientY
  }, { passive: true })
}
