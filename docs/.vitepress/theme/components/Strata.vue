<script setup>
import { ref, computed } from 'vue'
import { Drawn } from '../drawn.js'
import { layers, total } from '../people.js'
import { Ph } from '../phrase.js'
import { folds, UNIT, RISE } from '../ridge.js'

// 山脚剖面：一根线一个人，厚度就是人数，新年份压在老年份上面
let acc = 0
const beds = layers.map((l) => {
  const top = acc
  acc += l.n
  return { ...l, at: top }
})
// 一开始选中的，是第一次向省内其他高校开放的那一年
const on = ref(layers.map((l) => l.ch).lastIndexOf('ext'))
const cur = computed(() => layers[on.value])
</script>

<template>
  <figure class="strata" :style="{ '--all': total, '--rise': RISE }" :aria-label="`${layers[layers.length - 1].y} 至 ${layers[0].y} 年大一选拔进入嵩山班的人数`">
    <div class="cut">
      <svg :viewBox="`0 0 6400 ${(total + RISE) * UNIT * 10}`" preserveAspectRatio="none" aria-hidden="true">
        <Drawn v-for="(b, i) in beds" :key="i" tag="g" :class="[b.ch, { plan: b.plan, on: on === i }]" :draw="() => folds()[i]" />
      </svg>
      <button
        v-for="(b, i) in beds" :key="i" type="button" :class="['bed', b.ch, { on: on === i, same: i && beds[i - 1].y === b.y }]"
        :style="{ '--t': b.at, '--n': b.n }" :aria-pressed="on === i"
        :aria-label="`${b.y} 年${b.name}${b.n} 人。${b.note}`"
        @mouseenter="on = i" @focus="on = i" @click="on = i"
      >
        <span class="yr">{{ i && beds[i - 1].y === b.y ? '' : b.y }}</span>
        <span class="nm">{{ b.name }}{{ b.plan ? '（计划）' : '' }}</span>
        <span class="note">{{ b.note }}</span>
        <span class="num">{{ b.n }}<i>人</i></span>
      </button>
    </div>
    <figcaption aria-live="polite"><b>{{ cur.y }} 年，{{ cur.name }}</b><Ph :t="cur.note" /></figcaption>
  </figure>
</template>

<style scoped>
.strata { --u: 4px; --table: 700px; margin: 56px 0 0; }
.cut { position: relative; height: calc(var(--all) * var(--u)); }
svg {
  position: absolute; left: calc(var(--edge) + var(--table)); right: 0; bottom: 0; width: calc(100% - var(--edge) - var(--table)); height: calc((var(--all) + var(--rise)) * var(--u));
  display: block; pointer-events: none;
}
/* 每层最上面那根和左边的横线是同一根，其余的从纸里慢慢显出来。--k 是背光的程度，--f 是显出来几成 */
svg { --line: var(--qing-line); }
.ext { --line: var(--lan-line); }
svg :deep(path) { fill: none; stroke-width: 1; vector-effect: non-scaling-stroke; }
svg :deep(stop) { stop-color: var(--line); stop-opacity: calc(var(--f) * (0.24 + 0.72 * var(--k))); }
.dark svg :deep(stop) { stop-opacity: calc(var(--f) * (0.9 - 0.72 * var(--k))); }
svg :deep(g g) { opacity: 0.8; transition: opacity 0.35s; }
/* 只有计划数的那一年，线画得淡一些 */
svg .plan :deep(g) { opacity: 0.42; }
svg :deep(.top) { stroke: var(--line); }
.cut:hover svg :deep(g g) { opacity: 0.4; }
.cut:hover svg .on :deep(g) { opacity: 1; }
/* 键盘走到哪一层也一样。单独写，不认 :has 的旧浏览器才不会连上面两句一起丢掉 */
.cut:has(:focus-visible) svg :deep(g g) { opacity: 0.4; }
.cut:has(:focus-visible) svg .on :deep(g) { opacity: 1; }

.bed {
  position: absolute; left: var(--edge); width: var(--table); top: calc(var(--t) * var(--u)); height: calc(var(--n) * var(--u));
  display: grid; grid-template-columns: 80px 142px 1fr 54px; align-items: start; padding-top: 10px;
  text-align: left; color: inherit; cursor: default;
}
.bed::before { content: ''; position: absolute; inset: 0 0 auto; height: 1px; background: var(--qing-line); }
.bed.ext::before { background: var(--lan-line); }
/* 同一年的第二层，横线从名称那里起 */
.bed.same::before { left: 80px; }
.bed::after { content: ''; position: absolute; inset: 0 -100vw 0 calc(-1 * 100vw); }
span { line-height: 1.35; }
.yr { font-size: 21px; font-variant-numeric: lining-nums; }
.nm { font-size: 16px; padding-top: 4px; white-space: nowrap; }
.ext .nm { color: var(--lan-line); }
.note { font: 13.5px/1.7 var(--hei); letter-spacing: var(--air); padding: 3px 8px 0 0; text-wrap: pretty; color: var(--ink-3); }
.num { font-size: 23px; line-height: 1.2; text-align: right; }
.num i { margin-left: 4px; font: 13px/1 var(--hei); color: var(--ink-3); }
figcaption { display: none; }
@media (max-width: 960px) {
  .strata { --u: 3.5px; --table: min(236px * var(--tz), 100vw - 2 * var(--edge)); --y: calc(54px * var(--tz)); margin-top: 60px; }
  .bed.same::before { left: var(--y); }
  svg { width: max(320px, calc(100% - var(--edge) - var(--table))); right: auto; }
  .bed { grid-template-columns: var(--y) minmax(0, 1fr) var(--y); padding-top: 6px; }
  .bed::after { inset: 0 -100vw 0 calc(-1 * var(--edge)); }
  .bed.on .nm, .bed.on .yr, .bed.on .num { font-weight: 600; }
  svg .on :deep(g) { opacity: 1; }
  .note { display: none; }
  .yr { font-size: 17px; }
  .nm { font-size: 14px; padding-top: 3px; }
  /* 字被读者调大了，放不下就换行 */
  [data-large] .nm { white-space: normal; }
  .num { font-size: 18px; }
  figcaption { display: block; margin: 26px var(--edge) 0; padding-top: 14px; border-top: 1px solid var(--rule); font-size: 15.5px; line-height: 1.9; min-height: 6.4em; color: var(--ink-2); text-wrap: pretty; }
  figcaption b { display: block; font-weight: 600; color: var(--ink); }
}

/* 往下滚时，山从左边一点点铺到屏幕边上。动的只有盖在线上的一张纸，字一直都在 */
@media screen and (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    @keyframes spread { to { transform: translateX(100%); } }
    .cut { view-timeline: --cut; }
    .cut::after { content: ''; position: absolute; left: calc(var(--edge) + var(--table)); right: 0; top: calc(-1 * var(--rise) * var(--u)); bottom: 0; background: linear-gradient(90deg, transparent, var(--paper) 36%); pointer-events: none; animation: spread 1ms linear both; animation-timeline: --cut; animation-range: entry 12% entry 92%; }
  }
}
</style>
