<script setup>
import { Drawn } from '../drawn.js'
import { mountain, rock } from '../ridge.js'

// 山脚下的嵩岳寺塔：十五层密檐，也是一根根线叠起来的。画布 40 × 100，塔底正中是 (20, 98)
const eaves = Array.from({ length: 15 }, (_, i) => ({ y: 68 - i * 3.3, r: 12 * (1 - 0.68 * (i / 14) ** 2.2) }))
const side = (s) => eaves.map(({ y, r }) => `${20 + s * r} ${y}L${20 + s * (r - 1.3)} ${y - 2}`)
const body = `M9.6 98V70L${side(-1).join('L')}L${side(1).reverse().join('L')}L30.4 70V98z`
const lines = eaves.map(({ y, r }) => `M${20 - r} ${y}q${r} 1.5 ${2 * r} 0`).join('') + 'M9.6 98V70M30.4 70V98M9.6 85H30.4'
</script>

<template>
  <div class="mountain" aria-hidden="true">
    <Drawn class="rock" viewBox="0 0 14400 9000" preserveAspectRatio="none" :draw="rock" />
    <Drawn class="lines" viewBox="0 0 14400 9000" preserveAspectRatio="none" :draw="mountain" />
    <div class="pagoda"><svg viewBox="0 0 40 100"><path class="b" :d="body" /><path :d="lines" /><path class="t" d="M17.6 20q.6-1.8 1.5-2.6q-1-1.6 0-3.2q.6-1.8.7-6.2h.4q.1 4.4.7 6.2q1 1.6 0 3.2q.9.8 1.5 2.6zM18 98v-5a2 2.4 0 0 1 4 0v5z" /></svg><i></i></div>
  </div>
</template>

<style>
/* 一根线上的浓淡：--k 从 1 朝着月亮，到 8 背着月亮。白天背光的坡墨色重，夜里朝月亮的坡亮。
   --w 是线宽，画面放大多少，线就粗多少。
   浓淡写在 stroke-opacity 上，不用 opacity：看着一样，但用 opacity 时，电脑上第一次打开要多等一秒才出画面 */
.mountain { --w: clamp(1px, calc(100 * var(--vh) / 900), 1.44px); }
.rock, .lines { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.mountain [mask] path { fill: none; stroke: var(--qing-line); stroke-width: calc(var(--w) * (0.74 + 0.06 * var(--k))); stroke-opacity: calc(var(--o, 1) * (0.05 + 0.0165 * var(--k) * var(--k))); vector-effect: non-scaling-stroke; }
.dark .mountain [mask] path { stroke-width: var(--w); stroke-opacity: calc(var(--o, 1) * (0.07 + 0.0135 * (9 - var(--k)) * (9 - var(--k)))); }
.mountain [mask] .ext path { stroke: var(--lan-line); }
.mountain .far { --o: 0.42; }
/* 山体是纸色，月亮落下去时被它挡住 */
.rock { fill: var(--paper); }
.mountain .crest { fill: var(--lan-line); fill-opacity: 0.94; }
.dark .mountain .day, html:not(.dark) .mountain .night { display: none; }
/* 塔不跟着画面拉宽，按标题的大小走 */
.pagoda { position: absolute; left: 31.6%; top: 77.6%; width: calc(var(--f) * 0.328); height: calc(var(--f) * 0.82); transform: translate(-50%, -98%); }
.pagoda svg { display: block; width: 100%; height: 100%; mask-image: linear-gradient(#000 74%, transparent 98%); }
.pagoda path { fill: none; stroke: var(--ink-2); stroke-width: var(--w); vector-effect: non-scaling-stroke; }
.pagoda .b { fill: var(--paper); stroke: none; }
.pagoda .t { fill: var(--ink-2); stroke: none; }
/* 夜里塔门亮着一盏灯，开场时最后才点上 */
.dark .pagoda i { position: absolute; left: 44%; bottom: 2%; width: 12%; height: 8%; border-radius: 50% 50% 0 0; background: var(--moon); box-shadow: 0 0 3px var(--moon), 0 0 calc(var(--f) * 0.14) var(--moon); }
@media screen and (prefers-reduced-motion: no-preference) {
  @keyframes lit { from { opacity: 0; } }
  .dark .pagoda i { animation: lit 1.4s 2.4s ease-out backwards; }
}
</style>
