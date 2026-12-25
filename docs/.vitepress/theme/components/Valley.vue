<script>
import { onMounted, onUnmounted, ref } from 'vue'
import { LONG, valley } from '../ridge.js'
import { useWalk } from '../walk.js'

// 画好的两边，画过一次就留着，翻页不再重画
const sides = ref([])
</script>

<script setup>
const { at } = useWalk()
let off
onMounted(() => {
  // 只有宽屏两边才有空地，窄屏不画。画一边要几十毫秒，等浏览器闲下来再画，一次一边
  const wide = matchMedia('(min-width: 1700px)'), later = window.requestIdleCallback || setTimeout
  const draw = () => later(() => {
    if (!wide.matches || sides.value.length > 1) return
    sides.value.push(valley(sides.value.length))
    draw()
  })
  draw()
  wide.addEventListener?.('change', draw)
  off = () => wide.removeEventListener?.('change', draw)
})
onUnmounted(() => off?.())
</script>

<template>
  <div class="valley" aria-hidden="true" :style="{ '--p': at, '--long': LONG }">
    <div v-for="(s, i) in sides" :key="i"><svg :viewBox="`0 0 ${14400 * LONG} 9000`" preserveAspectRatio="none" v-html="s"></svg></div>
  </div>
</template>

<style scoped>
/* --e 是正文两边空出来的宽，山跟着它放大缩小 */
.valley { --e: calc((100vw - var(--wide)) / 2); display: none; }
.valley > div { position: absolute; left: 0; top: 260px; width: var(--e); height: calc(var(--e) * 1.36); overflow: hidden; pointer-events: none; mask: linear-gradient(90deg, #000 40%, transparent 96%), linear-gradient(#000 56%, transparent 94%); mask-composite: intersect; }
.valley > div + div { left: auto; right: 0; mask-image: linear-gradient(-90deg, #000 40%, transparent 96%), linear-gradient(#000 56%, transparent 94%); }
/* 整道山比露出来的长，翻页时跟着往前走 */
svg { display: block; width: calc(100% * var(--long)); height: 100%; transform: translateX(calc(var(--p) * (100% / var(--long) - 100%))); transition: transform 1.6s cubic-bezier(0.22, 0.8, 0.24, 1); }
svg :deep(path) { fill: none; stroke: var(--qing-line); stroke-width: 1; stroke-opacity: calc(0.06 + 0.0085 * var(--k) * var(--k)); vector-effect: non-scaling-stroke; }
.dark svg :deep(path) { stroke-opacity: calc(0.09 + 0.0095 * (9 - var(--k)) * (9 - var(--k))); }
@media (min-width: 1700px) { .valley { display: block; } }
@media (prefers-reduced-motion: no-preference) {
  @keyframes rise { from { opacity: 0; } }
  .valley > div { animation: rise 1.6s ease-out; }
  /* 往下滚时山走得慢一点，像在远处 */
  @supports (animation-timeline: scroll()) {
    @keyframes lag { to { transform: translateY(18%); } }
    .valley > div { animation: rise 1.6s ease-out, lag 1ms linear both; animation-timeline: auto, scroll(); animation-range: normal, 0 100svh; }
  }
}
@media print { .valley { display: none; } }
</style>
