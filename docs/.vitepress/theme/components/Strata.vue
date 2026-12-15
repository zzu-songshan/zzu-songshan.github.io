<script setup>
import { ref, computed } from 'vue'

// 山脚剖面：厚度 = 人数，新年份压在老年份上面
const layers = [
  { y: 2026, ch: 'ext', n: 10, name: '省内高校', note: '计划 10 人，公示 10 人。当年的校内选拔简章没有查到。' },
  { y: 2025, ch: 'ext', n: 20, name: '省内高校', note: '第一次向省内其他高校开放，计划 20 人，录取 20 人。' },
  { y: 2025, ch: 'zzu', n: 30, name: '郑大校内', note: '计划 30 人，录取 30 人。同年高考另招 50 人，不计入本图。' },
  { y: 2024, ch: 'zzu', n: 30, name: '郑大校内', plan: true, note: '这是计划数，当年的录取公示没有查到。' },
  { y: 2023, ch: 'zzu', n: 18, name: '郑大校内', note: '7 月计划 30 人，公示 15 人；8 月加选，计划 10 人，公示 3 人。' },
  { y: 2022, ch: 'zzu', n: 24, name: '郑大校内', note: '计划 30 人，公示 24 人。' },
  { y: 2021, ch: 'zzu', n: 30, name: '郑大校内', note: '第一届，计划 30 人，公示 30 人。当年在信息工程大学上课。' }
]
const FILL = ['#1b5a9b', '#22699f', '#23736f', '#216a62', '#1d6156', '#19564c', '#144a42']
const total = layers.reduce((s, l) => s + l.n, 0)

// 画布横向 100，纵向一个单位等于一人。褶皱每层共用，另加一点各自的起伏
const fold = (t) => 2.1 * Math.sin(t * 5.2 + 0.6) + 1.1 * Math.sin(t * 11 + 2.2)
const own = (t, i) => 0.34 * Math.sin(t * 23 + i * 2.1) + 0.2 * Math.sin(t * 41 + i * 4.7)
const PAD = 5
const curve = (y, i) => Array.from({ length: 61 }, (_, k) => [(k / 60) * 100, y + PAD + fold(k / 60) + own(k / 60, i)])
const str = (pts) => pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')
let acc = 0
const beds = layers.map((l, i) => {
  const a = acc
  acc += l.n
  const bottom = i === layers.length - 1 ? [[100, total + PAD * 2], [0, total + PAD * 2]] : curve(acc + 0.4, i + 1).reverse()
  const seams = Math.round(l.n / 6)
  return {
    ...l,
    top: a,
    d: `M${str(curve(a, i))}L${str(bottom)}Z`,
    edge: `M${str(curve(a, i))}`,
    seams: Array.from({ length: seams }, (_, k) => `M${str(curve(a + (l.n * (k + 1)) / (seams + 1), i + (k + 1) / (seams + 1)))}`)
  }
})
const [L, M, R] = [0.1, 0.45, 0.92].map((t) => fold(t).toFixed(2))
const on = ref(1)
const cur = computed(() => layers[on.value])
</script>

<template>
  <figure class="strata" :style="{ '--all': total + PAD * 2 }" aria-label="2021 至 2026 年大一选拔进入嵩山班的人数">
    <div class="cut">
      <svg :viewBox="`0 0 100 ${total + PAD * 2}`" preserveAspectRatio="none" aria-hidden="true">
        <g v-for="(b, i) in beds" :key="i" :class="{ on: on === i }">
          <path :d="b.d" :fill="FILL[i]" />
          <path v-for="(s, k) in b.seams" :key="k" :d="s" :class="['seam', { plan: b.plan }]" />
          <path :d="b.edge" class="edge" />
        </g>
      </svg>
      <button
        v-for="(b, i) in beds" :key="i" type="button" :class="['bed', { on: on === i }]"
        :style="{ '--t': b.top + PAD, '--n': b.n }" :aria-pressed="on === i"
        :aria-label="`${b.y} 年${b.name}${b.n} 人。${b.note}`"
        @mouseenter="on = i" @focus="on = i" @click="on = i"
      >
        <span class="yr" :style="{ '--o': L }">{{ i && beds[i - 1].y === b.y ? '' : b.y }}</span>
        <span class="nm" :style="{ '--o': L }">{{ b.name }}{{ b.plan ? '（计划）' : '' }}</span>
        <span class="note" :style="{ '--o': M }">{{ b.note }}</span>
        <span class="num" :style="{ '--o': R }">{{ b.n }}<i>人</i></span>
      </button>
    </div>
    <figcaption aria-live="polite"><b>{{ cur.y }} 年，{{ cur.name }}</b>{{ cur.note }}</figcaption>
  </figure>
</template>

<style scoped>
.strata { --u: 4.1px; margin: 0; }
.cut { position: relative; height: calc(var(--all) * var(--u)); }
svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; transition: filter 0.6s; }
svg path { vector-effect: non-scaling-stroke; }
g { transition: filter 0.3s; }
g.on { filter: brightness(1.16) saturate(1.05); }
.seam { fill: none; stroke: #fff; stroke-opacity: 0.11; stroke-width: 1; }
.seam.plan { stroke-opacity: 0.34; stroke-dasharray: 7 7; }
.edge { fill: none; stroke: #e6c987; stroke-opacity: 0.5; stroke-width: 1.4; }
g:first-child .edge { stroke-opacity: 1; stroke-width: 2; }
.bed {
  position: absolute; left: 0; right: 0; top: calc(var(--t) * var(--u)); height: calc(var(--n) * var(--u));
  padding: 0 max(32px, calc((100vw - 1200px) / 2 + 32px)); display: grid; grid-template-columns: 128px 150px 1fr auto;
  align-items: center; text-align: left; color: #fff; cursor: pointer;
}
.bed span { transform: translateY(calc(var(--o) * var(--u))); line-height: 1; white-space: nowrap; }
.yr { font-family: var(--display); font-weight: 900; font-size: 27px; }
.nm { font-size: 16px; }
.note { font-size: 15.5px; opacity: 0; translate: -10px 0; transition: opacity 0.3s, translate 0.3s; }
.bed.on .note { opacity: 0.95; translate: 0 0; }
.num { font-family: var(--display); font-weight: 900; font-size: 34px; }
.num i { font: 500 14px/1 var(--vp-font-family-base); margin-left: 5px; }
.bed:focus-visible { outline: 2px solid #fff; outline-offset: -6px; }
figcaption { display: none; }
.dark svg { filter: brightness(0.82); }
@media (max-width: 960px) {
  .strata { --u: 3.4px; }
  .bed { padding: 0 24px; grid-template-columns: 78px 1fr auto; }
  .note { display: none; }
  .yr { font-size: 20px; }
  .nm { font-size: 15px; }
  .num { font-size: 25px; }
  figcaption { display: block; padding: 18px 24px 0; font-size: 15px; line-height: 1.75; min-height: 5em; color: var(--vp-c-text-2); }
  figcaption b { display: block; color: var(--vp-c-text-1); }
}
</style>
