<script setup>
import { computed, nextTick, watch } from 'vue'
import { useData, useRoute } from 'vitepress'
import { Drawn } from '../drawn.js'
import { calm } from '../motion.js'
import { foothill, ground } from '../ridge.js'
import { boat, sights, walker } from '../sights.js'
import { useWalk } from '../walk.js'

// 每一页的页尾。全站是同一道山脊，每页露出其中一段，翻页时跟着往前走，走到哪里都遇见一处古迹
const { page } = useData(), route = useRoute(), { here, at } = useWalk()
// 首页有个行人刚出发；找不到的页面是一条空船，停在山脚的水面上
const sight = computed(() => {
  const lost = page.value.isNotFound, spot = sights[here.value], [draw, x] = lost ? boat : spot || walker
  return { is: lost ? 'boat' : spot ? 'stand' : 'walk', draw, style: { left: `${x * 100}%`, top: `${lost ? 57 : ground(x)}%` } }
})

// 翻页时正文轻轻淡入。能整页化开的浏览器用 index.js 里那一种，不用这个
watch(() => route.path, async () => {
  if (document.startViewTransition || calm()) return
  await nextTick()
  document.querySelector('.VPDoc .content-container')?.animate(
    [{ opacity: 0 }, { opacity: 1 }],
    { duration: 600, easing: 'ease-out' }
  )
}, { flush: 'post' })
</script>

<template>
  <div class="foot" aria-hidden="true">
    <div class="ridge" :style="{ '--p': at }">
      <Drawn viewBox="0 0 24000 2000" preserveAspectRatio="none" :draw="foothill" />
      <Drawn :key="route.path" :class="['sight', sight.is]" viewBox="-140 -104 280 134" :style="sight.style" :draw="sight.draw" />
    </div>
  </div>
</template>

<style scoped>
/* --tall 是山有多高，在 style.css 里。--room 是山脊上面留给古迹的地方，大半不占版面 */
.foot { --room: 120px; position: relative; height: calc(var(--tall) + var(--room)); margin-top: -88px; padding-top: var(--room); overflow: hidden; overflow: clip; container-type: inline-size; pointer-events: none; mask-image: linear-gradient(#000 calc(var(--room) + var(--tall) * 0.45), transparent); }
.ridge { position: relative; width: max(190%, 1500px); height: 100%; transform: translateX(calc(var(--p) * (100cqw - 100%))); transition: transform 1.6s cubic-bezier(0.22, 0.8, 0.24, 1); }
.ridge > svg:first-child { position: relative; z-index: 1; display: block; width: 100%; height: 100%; }
.ridge > svg:first-child :deep(path) { fill: none; stroke: var(--qing-line); stroke-width: 1; stroke-opacity: 0.34; vector-effect: non-scaling-stroke; }
.ridge > svg:first-child :deep(.ext) { stroke: var(--lan-line); stroke-opacity: 0.5; }
.ridge > svg:first-child :deep(.ground) { fill: var(--paper); stroke: none; }
/* 古迹站在山脊后面，脚被山脊挡住。--u 是一格多大 */
.sight { --u: clamp(0.7px, 0.042vw, 1.15px); position: absolute; width: calc(280 * var(--u)); height: calc(134 * var(--u)); transform: translate(-50%, calc(-77.6% + 2 * var(--u))); }
.boat { z-index: 2; }
/* 翻到页尾时，古迹从山脊后面升起来，行人沿着山脊走过来，到页底刚好站定；空船在水上轻轻晃 */
@media (prefers-reduced-motion: no-preference) {
  @keyframes sway { from { rotate: -1.4deg; } to { rotate: 1.6deg; translate: 0 2px; } }
  .boat { transform-origin: 50% 90%; animation: sway 3.6s ease-in-out infinite alternate; }
  @supports (animation-timeline: view()) {
    @keyframes stand { from { translate: 0 72%; } }
    @keyframes walk { from { translate: calc(max(190cqw, 1500px) * -0.05) calc(var(--tall) * 0.029); } }
    .foot { view-timeline: --foot; }
    .stand, .walk { animation: stand 1ms linear both; animation-timeline: --foot; animation-range: entry 40% entry 96%; }
    .walk { animation-name: walk; animation-range: entry 20% entry 100%; }
  }
}
@media (max-width: 767px) { .foot { margin-top: -76px; } }
</style>
