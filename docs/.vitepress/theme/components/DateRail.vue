<script setup>
import { ref } from 'vue'
// 横轴：4 月 1 日到 7 月 31 日
const D = (m, d) => (Date.UTC(2026, m - 1, d) - Date.UTC(2026, 3, 1)) / 864e5
const span = D(7, 31) + 1
const rows = [
  { y: 2026, tag: '省内', pub: [5, 22], reg: [[6, 1], [6, 15]], exam: [[7, 10], [7, 10]], iv: [[7, 15], [7, 15]] },
  { y: 2025, tag: '省内', pub: [4, 1], reg: [[5, 20], [6, 2]], exam: [[7, 13], [7, 13]], iv: [[7, 20], [7, 21]] },
  { y: 2024, tag: '校内', pub: [4, 22], reg: [[5, 20], [6, 2]], exam: [[7, 13], [7, 13]], iv: [[7, 20], [7, 21]] },
  { y: 2023, tag: '校内', pub: [4, 26], reg: [[5, 20], [5, 30]], exam: [[7, 8], [7, 8]], iv: [[7, 15], [7, 16]] },
  { y: 2022, tag: '校内', pub: [4, 28], reg: [[5, 23], [5, 30]], exam: [[7, 2], [7, 3]], iv: [[7, 9], [7, 10]] },
  { y: 2021, tag: '校内', pub: [5, 25], reg: [[6, 1], [6, 3]], exam: [[7, 17], [7, 18]], iv: [[7, 24], [7, 25]] }
]
const pct = (v) => (v / span) * 100 + '%'
const f = ([m, d]) => `${m} 月 ${d} 日`
const r = (a) => (a[0].join() === a[1].join() ? f(a[0]) : `${f(a[0])}至${f(a[1])}`)
const marks = (x) => [
  { k: 'pub', a: D(...x.pub), w: 1, t: '简章发布', d: f(x.pub) },
  { k: 'reg', a: D(...x.reg[0]), w: D(...x.reg[1]) - D(...x.reg[0]) + 1, t: '报名', d: r(x.reg) },
  { k: 'exam', a: D(...x.exam[0]), w: D(...x.exam[1]) - D(...x.exam[0]) + 1, t: '笔试和机试', d: r(x.exam) },
  { k: 'iv', a: D(...x.iv[0]), w: D(...x.iv[1]) - D(...x.iv[0]) + 1, t: '面试', d: r(x.iv) }
]
const months = [4, 5, 6, 7].map((m) => ({ m, a: D(m, 1) }))
const tip = ref(null)
</script>

<template>
  <figure class="rail">
    <div class="legend"><span class="k pub">简章发布</span><span class="k reg">报名</span><span class="k exam">笔试和机试</span><span class="k iv">面试</span></div>
    <div class="grid">
      <div class="axis"><span></span><div><i v-for="m in months" :key="m.m" :style="{ left: pct(m.a) }">{{ m.m }} 月</i></div></div>
      <div v-for="x in rows" :key="x.y" class="row">
        <span class="yr">{{ x.y }}<small>{{ x.tag }}</small></span>
        <div class="track">
          <i v-for="m in months" :key="m.m" class="tick" :style="{ left: pct(m.a) }"></i>
          <b v-for="k in marks(x)" :key="k.k" :class="['mk', k.k]" tabindex="0"
             :style="{ left: pct(k.a), width: k.k === 'pub' ? undefined : pct(k.w) }" :aria-label="`${x.y} 年${k.t}：${k.d}`"
             @mouseenter="tip = `${x.y} 年${k.t}：${k.d}`" @focus="tip = `${x.y} 年${k.t}：${k.d}`" @click="tip = `${x.y} 年${k.t}：${k.d}`"></b>
        </div>
      </div>
    </div>
    <figcaption aria-live="polite">{{ tip || '指到或点一下色块，看具体日期。' }}</figcaption>
  </figure>
</template>

<style scoped>
.rail { margin: 20px 0 28px; }
.legend { display: flex; flex-wrap: wrap; gap: 6px 20px; font-size: 13.5px; color: var(--vp-c-text-2); margin-bottom: 10px; }
.k::before { content: ''; display: inline-block; width: 12px; height: 12px; border-radius: 2px; margin-right: 6px; vertical-align: -1px; background: var(--c); }
.k.pub::before { width: 10px; height: 10px; border-radius: 50%; background: var(--vp-c-bg); box-shadow: inset 0 0 0 2.5px var(--vp-c-text-2); }
.reg { --c: var(--azure); } .exam { --c: var(--ochre); } .iv { --c: var(--jade); }
.axis, .row { display: grid; grid-template-columns: 78px 1fr; align-items: center; }
.axis div { position: relative; height: 22px; } .axis i { position: absolute; font-style: normal; font-size: 13px; color: var(--vp-c-text-3); padding-left: 4px; }
.row { border-top: 1px solid var(--vp-c-divider); }
.yr { font-variant-numeric: tabular-nums; font-weight: 600; font-size: 15px; } .yr small { font-weight: 400; font-size: 12.5px; color: var(--vp-c-text-3); margin-left: 5px; }
.track { position: relative; height: 36px; }
.tick { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--vp-c-divider); }
.mk { position: absolute; top: 10px; height: 16px; min-width: 7px; border-radius: 3px; background: var(--c); cursor: pointer; box-shadow: 0 0 0 2px var(--vp-c-bg); }
.mk::after { content: ''; position: absolute; inset: -10px -4px; }
.mk.pub { width: 12px; height: 12px; top: 12px; margin-left: -2px; min-width: 0; border-radius: 50%; background: var(--vp-c-bg); box-shadow: inset 0 0 0 2.5px var(--vp-c-text-2); }
figcaption { margin-top: 8px; border-top: 1px solid var(--vp-c-divider); padding-top: 10px; font-size: 14.5px; color: var(--vp-c-text-2); }
@media (max-width: 640px) { .axis, .row { grid-template-columns: 52px 1fr; } .yr small { display: block; margin: 0; line-height: 1.1; } .yr { line-height: 1.2; font-size: 14px; } }
</style>
