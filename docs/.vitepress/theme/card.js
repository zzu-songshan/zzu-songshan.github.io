// 手机上点一张卡片，卡片就地长成那一页；退回来，那一页再收回卡片里。
// 点一本心得，书皮掀开，里面那一页迎着人铺满；退回来，书合上放回架上。书皮电脑上也这样
const CARDS = '.home .parts a, .VPDocFooter .pager-link, .tale'
const plain = (path) => path.replace(/index(\.html)?$/, '').replace(/\.html$/, '')
const plate = (a) => a?.querySelector('.cover') ?? a?.closest('li') ?? a
export const isBook = (el) => !!el?.matches('.cover')
const seen = (el) => { const r = el.getBoundingClientRect(); return (innerWidth < 768 || isBook(el)) && r.top < innerHeight - 90 && r.bottom > 90 }

// 刚点的是哪一张
let tapped
if (!import.meta.env.SSR) addEventListener('click', (e) => { tapped = plate(e.target.closest?.(CARDS)) }, true)
export const pressed = () => { const el = tapped; tapped = null; return el?.isConnected && seen(el) ? el : null }
// 退回来以后，通到刚才那页的卡片还在屏幕上的话，是哪一张
export const same = (a, b) => plain(a) === plain(b)
export const cardTo = (path) => { const el = plate([...document.querySelectorAll(CARDS)].find((a) => plain(a.pathname) === plain(path))); return el && seen(el) ? el : null }

// open 是长开，不然就是收回。位置问过渡自己要：手机的地址栏露着时，它量的起点比网页高一截
export function morph(open, box, round, book) {
  const html = document.documentElement, at = getComputedStyle(html, '::view-transition-group(card)').transform
  const { e: x, f: y } = at && at !== 'none' ? new DOMMatrix(at) : { e: box.left, f: box.top }, k = box.width / innerWidth
  const small = { transform: `translate(${x}px, ${y}px) scale(${k})`, clipPath: `inset(0 0 calc(100% - ${box.height / k}px) 0 round ${round / k}px)` }, full = { transform: 'translate(0, 0) scale(1)', clipPath: 'inset(0 0 0% 0 round 0px)' }
  const near = { opacity: 1, transform: 'scale(1)' }, back = { opacity: 0.12, transform: 'scale(0.93)' }
  const play = (part, name, frames, easing = book ? 'cubic-bezier(0.5, 0.05, 0.12, 1)' : open ? 'cubic-bezier(0.22, 0.85, 0.2, 1)' : 'cubic-bezier(0.5, 0, 0.15, 1)') => html.animate(open ? frames : frames.toReversed(), { pseudoElement: `::view-transition-${part}(${name})`, duration: book ? 1000 : 640, easing, fill: 'both' })
  // 从 a 到 b 这一段里淡完，前后都不动。收回时整个倒过来放
  const fade = (part, name, from, to, a, b) => play(part, name, [[from, 0], [from, a], [to, b], [to, 1]].map(([opacity, at]) => ({ opacity, offset: open ? at : 1 - at })), 'linear')
  const page = open ? 'new' : 'old', under = open ? 'old' : 'new'
  // 线装书的书脊在右边，书皮从左边掀起来，往右翻过去；转过一半就只剩背面，看不见了
  const lift = () => play(under, 'card', [[0, 0, 1], [0, 0.04, 1], [-58, 0.36, 0.86], [-96, 0.66, 0.6], [-96, 1, 0.6]].map(([deg, at, lit]) => ({ transform: `rotateY(${-deg}deg)`, filter: `brightness(${lit})`, offset: open ? at : 1 - at })), 'linear')
  return [
    play(page, 'root', [small, full]),
    play(under, 'root', [near, back]),
    play('group', 'card', [{ transform: `translate(${x}px, ${y}px) scale(1)` }, { transform: `translate(0, 0) scale(${1 / k})` }]),
    // 卡片上的字先化开，那一页再显出来，两边的字不叠在一起
    ...(book ? [lift()] : [fade(under, 'card', 1, 0, 0.02, 0.26), fade(page, 'root', 0, 1, 0.14, 0.44)])
  ]
}
