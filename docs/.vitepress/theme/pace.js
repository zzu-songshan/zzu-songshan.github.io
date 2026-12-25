// 滚得多快、离页底还有多远。好几处要用，在这里量一次：滚动时现问浏览器页面多高，它得把整页重排一遍
let y = 0, t = 0, speed = 0, leap = -1e4, tall = 0
if (!import.meta.env.SSR) {
  y = scrollY
  addEventListener('scroll', () => {
    const now = performance.now(), at = scrollY
    // 每毫秒滚了多少像素，取最近几次的平均
    const far = Math.abs(at - y)
    // 一下子跳出大半屏的，是点了目录：接下来半秒都算快，到了地方字就在，不用等它浮上来
    if (far > innerHeight * 0.7) leap = now
    speed = now - t > 160 ? 0 : speed * 0.6 + (far / Math.max(8, now - t)) * 0.4
    y = at; t = now
  }, { passive: true })
}
export const pace = () => {
  const now = performance.now()
  // 点了目录，人已经跳过去了，滚动的消息可能下一帧才到
  if (Math.abs(scrollY - y) > innerHeight * 0.7) leap = now
  return now - leap < 500 ? 9 : now - t > 160 ? 0 : speed
}
// 读者自己停在哪儿：只听滚动事件，浏览器退回时替他滚的那一下还没报到这里
export const stood = () => y
export const below = () => {
  if (!tall) new ResizeObserver(() => { tall = document.documentElement.scrollHeight }).observe(document.body)
  tall ||= document.documentElement.scrollHeight
  return tall - innerHeight - scrollY
}
