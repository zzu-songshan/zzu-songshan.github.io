// 系统里关了动画的，网页默认也不动。这样的设备上，导航栏会多一个“动”字按钮，点了就在这台设备上放开；
// 网址后面加 ?motion 也一样，加 ?motion=0 收回
const read = () => { try { return localStorage.getItem('motion') === 'on' } catch { return false } }
const write = (on) => { try { on ? localStorage.setItem('motion', 'on') : localStorage.removeItem('motion') } catch {} }

// 系统关了动画吗
export const quiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches
// 现在该不该静着：系统关了，读者也没有点过“动”
export const calm = () => quiet() && !read()
// 放开时画面先淡下去，再从头开场
export const stir = (on) => {
  write(on)
  const go = () => location.reload()
  on && document.body.animate ? document.body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, easing: 'ease-in', fill: 'forwards' }).finished.then(go, go) : go()
}

// 样式里分“关了动画”和“没关”两种写法，都在 @media 里。放开以后，把这两种条件对调过来
function swap(rules) {
  for (const r of rules) {
    const s = r.media?.mediaText
    if (s?.includes('prefers-reduced-motion')) r.media.mediaText = s.includes('motion: reduce') ? 'not all' : s.replace(/(\s+and\s+)?\(prefers-reduced-motion: no-preference\)/, '') || 'all'
    if (r.cssRules) swap(r.cssRules)
  }
}
// 网页一启动就调一次
export function wake() {
  const ask = /[?&]motion(=0)?(?=&|$)/.exec(location.search)
  if (ask) write(!ask[1])
  if (!quiet() || !read()) return
  const all = () => { for (const s of document.styleSheets) try { if (!s.woken) { swap(s.cssRules); s.woken = true } } catch {} }
  all()
  // 本地预览时样式是一份一份塞进来的，来一份换一份
  if (import.meta.env.DEV) new MutationObserver(all).observe(document.head, { childList: true })
  document.documentElement.setAttribute('data-stir', '')
}
