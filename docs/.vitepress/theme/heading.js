// 手机和平板顶上那块“本页内容”，读到哪一节就换成那一节的名字，点开还是全页的目录
import { calm } from './motion.js'
import { below, pace } from './pace.js'

// 返回一个函数，每翻到一页叫一次
export function heading() {
  if (!window.IntersectionObserver) return
  let box, name, y = 0, pages = []
  const inside = new Set()
  const say = (to) => {
    const text = document.querySelector('.VPLocalNavOutlineDropdown > button > .menu-text')
    if (!text || (to === name && box?.isConnected)) return
    const down = scrollY >= y
    y = scrollY; name = to
    if (!box?.isConnected) {
      box = document.createElement('span')
      box.className = 'at-page'
      text.after(box)
      text.parentElement.setAttribute('data-now', '')
    }
    // 甩得快的直接换字。放动画时玻璃要跟着伸缩，手机跟不上
    const old = box.lastElementChild, next = document.createElement('span'), quick = calm() || pace() > 0.9, from = old && !quick ? box.offsetWidth : 0
    next.textContent = to || text.textContent
    // 念出来是“本页内容”加上小节名；还没读到小节时不重复念
    if (!to) next.setAttribute('aria-hidden', 'true')
    box.append(next)
    if (!old) return
    if (quick) { while (box.children.length > 1) box.firstChild.remove(); return }
    // 往下读，字往上翻；往回读，字往下翻
    const step = down ? 100 : -100, move = { duration: 420, easing: 'cubic-bezier(0.3, 0.9, 0.3, 1)' }
    next.animate([{ transform: `translateY(${step}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], move)
    box.animate([{ width: `${from}px` }, { width: `${next.offsetWidth}px` }], move)
    old.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${-step}%)`, opacity: 0 }], move).finished.finally(() => old.remove())
  }
  const title = (page) => [...page.querySelector('h2').childNodes].filter((n) => !n.classList?.contains('header-anchor')).map((n) => n.textContent).join('').trim()
  // 屏幕上边往下 14% 的地方拉一条线，线压着哪一节，就是读到哪一节。滚到底了，就是最后一节
  let at = '', end = false
  const tell = () => say(end ? title(pages.at(-1)) : at)
  const io = new IntersectionObserver((all) => {
    for (const { target, isIntersecting } of all) isIntersecting ? inside.add(target) : inside.delete(target)
    const [on] = inside
    if (on) at = title(on)
    else if (!pages[0] || pages[0].getBoundingClientRect().top > innerHeight * 0.14) at = ''
    tell()
  }, { rootMargin: '-14% 0px -85% 0px' })
  addEventListener('scroll', () => {
    const now = pages.length > 0 && scrollY > 0 && below() < 6
    if (now !== end) { end = now; tell() }
  }, { passive: true })
  return () => {
    io.disconnect(); inside.clear()
    pages = [...document.querySelectorAll('.vp-doc .leaf')].filter((el) => el.querySelector('h2'))
    at = ''; end = false
    say('')
    pages.forEach((el) => io.observe(el))
  }
}
