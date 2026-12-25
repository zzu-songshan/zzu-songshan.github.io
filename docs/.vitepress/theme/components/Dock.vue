<script setup>
// 手机上的底栏：首页、四个栏目和搜索。苹果设备上是一条玻璃，别的手机上是一张题签。
// 点一下，那滴水弹过去；按住能拖着走，走到哪儿就放大哪儿，松手就去那一页。往下读时收成一小块，往回一拨又展开
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useData, useRouter } from 'vitepress'
import { glass, lens } from '../glass.js'
import { calm } from '../motion.js'
import { below } from '../pace.js'
import { page as href } from '../page.js'
import { spring } from '../spring.js'

const { theme, page } = useData(), router = useRouter()
const tabs = [{ text: '首页', link: '/' }, ...theme.value.nav]
// 现在在哪一栏
const here = computed(() => {
  const at = '/' + page.value.relativePath.replace(/index\.md$/, '')
  return page.value.isNotFound ? -1 : tabs.findIndex((t) => (t.link === '/' ? at === '/' : at.startsWith(t.link)))
})

const bar = ref(), row = ref(), drop = ref()
const tiny = ref(false), live = ref(false), lifted = ref(false), over = ref(-1)
// 水滴的大小。比底栏高一点，提起来时上下都鼓出去
const W = 84, H = 66
let spots = [], x, w, off = [], wetId

const measure = () => {
  spots = [...row.value.children].map((a) => ({ x: a.offsetLeft + a.offsetWidth / 2, w: a.offsetWidth }))
  const s = spots[here.value]
  // 收起来时，只留现在这一栏
  bar.value.style.setProperty('--tw', `${s ? Math.max(s.w + 10, 52) : 52}px`)
  bar.value.style.setProperty('--tx', `${s ? Math.max(s.w + 10, 52) / 2 - s.x : 0}px`)
  if (s && !grab) { x.set(s.x); w.set(s.w) }
}
const near = (p) => spots.reduce((best, s, i) => (Math.abs(s.x - p) < Math.abs(spots[best].x - p) ? i : best), 0)
const to = (i) => { x.go(spots[i].x); w.go(spots[i].w) }

// ---- 拖 ----
let grab, still
const down = (e) => {
  if (e.button || tiny.value || !spots.length) return
  const { left, width } = bar.value.getBoundingClientRect()
  grab = { id: e.pointerId, from: e.clientX, left, width, moved: false }
  // 按住一会儿不动，水滴也提起来
  still = setTimeout(() => lift(near(grab.from - grab.left)), 160)
}
const lift = (i) => {
  if (calm()) return
  lifted.value = true
  over.value = i
  to(i)
}
const move = (e) => {
  if (!grab || e.pointerId !== grab.id) return
  if (!grab.moved && Math.abs(e.clientX - grab.from) < 7) return
  if (!grab.moved) { grab.moved = true; clearTimeout(still); bar.value.setPointerCapture(grab.id); lifted.value = !calm() }
  const at = e.clientX - grab.left, p = Math.max(spots[0].x, Math.min(spots.at(-1).x, at)), i = near(p)
  x.go(p)
  // 拖过了头，整条底栏跟着手指伸出去一点，越拉越紧
  const past = at - Math.max(0, Math.min(grab.width, at)), give = past && !calm() ? Math.sign(past) * (1 - Math.exp(-Math.abs(past) / 50)) : 0, { style } = bar.value
  bar.value.toggleAttribute('data-tug', !!give)
  style.translate = give ? `${give * 13}px` : ''
  style.scale = give ? `${1 + Math.abs(give) * 0.045} ${1 - Math.abs(give) * 0.05}` : ''
  if (i !== over.value) { over.value = i; w.go(spots[i].w); navigator.vibrate?.(6) }
}
let slid
const up = (e) => {
  if (!grab || e.pointerId !== grab.id) return
  clearTimeout(still)
  slid = grab.moved
  const go = slid && e.type === 'pointerup' ? over.value : -1
  grab = null
  bar.value.removeAttribute('data-tug'); bar.value.style.translate = bar.value.style.scale = ''
  if (go > -1) { to(go); visit(go) }
  else if (slid || e.type !== 'pointerup') settle()
  setTimeout(() => { slid = false; lifted.value = false }, 260)
}
const settle = () => { if (spots[here.value]) to(here.value) }
const visit = (i) => {
  const url = href(tabs[i].link)
  // 已经在这一页了，就回到顶上
  if (i === here.value && [url, url.replace(/\.html$/, '')].includes(location.pathname)) return scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' })
  router.go(url)
}
const tap = (e, i) => {
  if (e.metaKey || e.ctrlKey) return
  e.preventDefault()
  e.stopPropagation()
  if (slid) return
  if (tiny.value) return (tiny.value = false)
  if (i !== here.value && !calm()) { lifted.value = true; setTimeout(() => (lifted.value = false), 300) }
  to(i)
  visit(i)
}
const search = () => document.querySelector('.VPNavBarSearch button')?.click()

// ---- 收和放 ----
let turn = 0, dir = 0
const scroll = () => {
  const y = scrollY, d = Math.sign(y - turn)
  if (d !== dir) { if (Math.abs(y - turn) > 14) dir = d } else turn = y
  if (dir < 0 || y < 90 || below() < 90) tiny.value = false
  else if (dir > 0 && !grab) tiny.value = true
  if (d === dir) turn = y
}

onMounted(() => {
  x = spring((p, v) => {
    // 跑得快就拉长一点、压扁一点
    const k = Math.min(0.26, Math.abs(v) / 5200)
    bar.value?.style.setProperty('--x', `${p}px`)
    bar.value?.style.setProperty('--sx', 1 + k)
    bar.value?.style.setProperty('--sy', 1 - k * 0.55)
  })
  w = spring((p) => bar.value?.style.setProperty('--w', `${p}px`))
  const small = matchMedia('(max-width: 767px)')
  const ready = () => {
    if (!small.matches) return
    measure()
    live.value = true
    if (glass() !== undefined && !wetId) wetId = lens(W, H, { rim: 20, bend: 15, zoom: 1.12 }).id
    drop.value?.style.setProperty('--wet', wetId ? `url(#${wetId})` : 'none')
  }
  document.fonts.ready.then(ready)
  const ro = new ResizeObserver(ready)
  ro.observe(row.value)
  addEventListener('scroll', scroll, { passive: true })
  off = [() => ro.disconnect(), () => removeEventListener('scroll', scroll), () => { x.stop(); w.stop() }]
})
onUnmounted(() => off.forEach((f) => f()))
watch(here, () => nextTick(() => {
  if (!live.value) return
  tiny.value = false
  const s = spots[here.value]
  if (!s) return
  bar.value.style.setProperty('--tw', `${Math.max(s.w + 10, 52)}px`)
  bar.value.style.setProperty('--tx', `${Math.max(s.w + 10, 52) / 2 - s.x}px`)
  calm() ? (x.set(s.x), w.set(s.w)) : to(here.value)
}))
</script>

<template>
  <!-- vp-raw：点底栏由这里自己翻页，框架不插手 -->
  <nav :class="['dock vp-raw', { tiny, live, lifted, none: here < 0 }]" aria-label="快捷导航">
    <div ref="bar" class="bar glass" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up">
      <i class="pill" aria-hidden="true"></i>
      <span ref="row" class="row">
        <a v-for="(t, i) in tabs" :key="t.link" :href="href(t.link)" :aria-current="i === here ? 'page' : null" :aria-label="i ? null : t.text" :class="{ over: lifted && i === over }" draggable="false" @click="tap($event, i)"><svg v-if="!i" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 18.500 9 7l4.200 7.200M11.500 18.500 16.200 10l5.300 8.500M2.500 18.500h19" /></svg><template v-else>{{ t.text }}</template></a>
      </span>
      <i ref="drop" class="drop" aria-hidden="true"><i class="skin"><i class="wet"><span class="row"><b v-for="(t, i) in tabs" :key="t.link"><svg v-if="!i" viewBox="0 0 24 24"><path d="M2.5 18.500 9 7l4.200 7.200M11.500 18.500 16.200 10l5.300 8.500M2.500 18.500h19" /></svg><s v-else :data-t="t.text"></s></b></span></i></i></i>
    </div>
    <button class="find glass" type="button" aria-label="搜索" @click="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.200" /><path d="m15.200 15.200 5 5" /></svg></button>
  </nav>
</template>

<style scoped>
.dock { --full: calc(min(100vw - 32px, 400px) - 60px); --gap: 8px; display: none; position: fixed; z-index: 25; left: 50%; bottom: calc(14px + env(safe-area-inset-bottom) * 0.5); width: min(100vw - 32px, 400px); margin-left: calc(min(100vw - 32px, 400px) / -2); justify-content: space-between; align-items: flex-end; pointer-events: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
.bar, .find { pointer-events: auto; height: 52px; }
.bar { width: var(--full); touch-action: pan-y; transition: width 0.55s var(--jelly), height 0.55s var(--jelly), scale 0.55s var(--jelly), translate 0.55s var(--jelly); }
.bar[data-tug] { transition: scale 0.09s linear, translate 0.09s linear !important; }
.find { flex: none; display: grid; place-items: center; width: 52px; color: var(--ink); transition: width 0.55s var(--jelly), height 0.55s var(--jelly); }
/* 手机或微信里把字调大了的（--tz 是调了几倍，见 motion 里），这几个字最多跟着大一成，再大就排不下了 */
.row { --k: calc(min(var(--tz, 1), 1.1) / var(--tz, 1)); position: absolute; inset: 0 auto 0 0; width: var(--full); padding: 0 4px; display: flex; transition: transform 0.55s var(--jelly); }
.row > * { flex: 1 1 auto; display: grid; place-items: center; font-weight: 400; font-size: calc(clamp(13px, 3.85vw, 15.5px) * var(--k)); letter-spacing: 0.04em; line-height: 1; white-space: nowrap; color: var(--ink); transition: color 0.25s, opacity 0.3s; -webkit-tap-highlight-color: transparent; }
.row > [aria-current] { color: var(--qing); }
svg { width: 23px; height: 23px; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
s { text-decoration: none; }
s::before { content: attr(data-t); }
/* 停着的时候，垫在现在这一栏底下的一小片 */
.pill { position: absolute; left: 0; top: 4px; bottom: 4px; width: var(--w, 0); transform: translateX(calc(var(--x, 0px) - 50%)) scale(var(--sx, 1), var(--sy, 1)); opacity: 0; }
.live .pill { opacity: 1; }
.none .pill { opacity: 0; }
/* 提起来的水滴：里面是同一排字，跟着水滴反着挪，所以看上去是透过它看底下 */
.drop { position: absolute; left: -42px; top: -7px; width: 84px; height: 66px; border-radius: 33px; opacity: 0; translate: var(--x, 0px); scale: 0.7 0.64; transform: scale(var(--sx, 1), var(--sy, 1)); transition: opacity 0.2s, scale 0.5s var(--jelly); pointer-events: none; }
.lifted .drop { opacity: 1; scale: 1; }
.skin { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; }
.wet { position: absolute; inset: 0; filter: var(--wet, none); }
/* 水滴盖住的地方，原来那排字让开，只看水滴里放大的 */
[data-glass] .lifted .bar > .row { --hole: linear-gradient(90deg, #000 calc(var(--x) - 40px), transparent calc(var(--x) - 35px), transparent calc(var(--x) + 35px), #000 calc(var(--x) + 40px)); -webkit-mask-image: var(--hole); mask-image: var(--hole); }
.wet .row { inset: 7px auto 7px 42px; transform: translateX(calc(-1 * var(--x, 0px))); transition: none; }
/* 收起来：只剩现在这一栏和一个小放大镜 */
.tiny .bar { width: var(--tw); height: 44px; }
.tiny .find { width: 44px; height: 44px; }
.tiny .row { transform: translateX(var(--tx)); }
.tiny .row > :not([aria-current]) { opacity: 0; pointer-events: none; }
.tiny .pill { opacity: 0; }
/* 展开时，等底栏伸开了，垫底的那片再显出来 */
@keyframes settle { from, 45% { opacity: 0; } }
.dock:not(.tiny) .pill { animation: settle 0.5s; }
@media (max-width: 767px) and (min-height: 481px) { .dock { display: flex; } }
/* 折叠屏的外屏 */
@media (max-width: 310px) { .row > * { font-size: calc(12px * var(--k)); letter-spacing: 0; } .row svg { width: 18px; height: 18px; } }

/* 没有玻璃的手机：一张题签（样子在 leaf.css），现在这一栏底下洇开一点青 */
html:not([data-glass]) .pill { inset-block: 9px; background: radial-gradient(closest-side, var(--qing-pale), transparent); }
html:not([data-glass]) .drop { display: none; }
/* 字到了底栏跟前，像沉进雾里，不从缝里露出半行来 */
html:not([data-glass]) .dock::before { content: ''; position: fixed; z-index: -1; inset: auto 0 0; height: calc(108px + env(safe-area-inset-bottom)); background: linear-gradient(transparent, var(--paper) 56%); background: linear-gradient(transparent, color-mix(in srgb, var(--paper) 20%, transparent) 14%, color-mix(in srgb, var(--paper) 72%, transparent) 34%, color-mix(in srgb, var(--paper) 94%, transparent) 54%); transition: translate 0.55s var(--jelly); }
html:not([data-glass]) .dock.tiny::before { translate: 0 18px; }
/* 拖着走时，墨点到哪个字，哪个字就变青、长大一点 */
html:not([data-glass]) .row > * { transition: color 0.25s, opacity 0.3s, scale 0.45s var(--jelly); }
html:not([data-glass]) .lifted .row > .over { color: var(--qing); scale: 1.14; }
html:not([data-glass]) .lifted .row > [aria-current]:not(.over) { color: var(--ink); }
</style>
