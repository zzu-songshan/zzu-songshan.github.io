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
const r = (a) => (a[0].join() === a[1].join() ? f(a[0]) : `${f(a[0])}至 ${f(a[1])}`)
const marks = (x) => [
  { k: 'pub', a: D(...x.pub), w: 1, t: '简章发布', d: f(x.pub) },
  { k: 'reg', a: D(...x.reg[0]), w: D(...x.reg[1]) - D(...x.reg[0]) + 1, t: '报名', d: r(x.reg) },
  { k: 'exam', a: D(...x.exam[0]), w: D(...x.exam[1]) - D(...x.exam[0]) + 1, t: '笔试和机试', d: r(x.exam) },
  { k: 'iv', a: D(...x.iv[0]), w: D(...x.iv[1]) - D(...x.iv[0]) + 1, t: '面试', d: r(x.iv) }
].map((m) => ({ ...m, s: `${x.y} 年${m.t}：${m.d}` }))
const months = [4, 5, 6, 7].map((m) => ({ m, a: D(m, 1) }))
// 正在看的是哪一个。色块小，手指点不准，所以一行里点到哪儿都行，就近认一个
const tip = ref()
const near = (e, x) => {
  const { left, width } = e.currentTarget.getBoundingClientRect(), day = ((e.clientX - left) / width) * span
  const far = (m) => Math.max(m.a - day, day - m.a - m.w)
  tip.value = marks(x).sort((a, b) => far(a) - far(b))[0].s
}
</script>

<template>
  <figure class="rail">
    <div class="legend"><span class="k pub">简章发布</span><span class="k reg">报名</span><span class="k exam">笔试和机试</span><span class="k iv">面试</span></div>
    <div class="grid">
      <div class="axis"><span></span><div><i v-for="m in months" :key="m.m" :style="{ left: pct(m.a) }">{{ m.m }} 月</i></div></div>
      <div v-for="x in rows" :key="x.y" :class="['row', { ext: x.tag === '省内' }]">
        <span class="yr">{{ x.y }}<small>{{ x.tag }}</small></span>
        <div class="track" @mousemove="near($event, x)" @click="near($event, x)">
          <i v-for="m in months" :key="m.m" class="tick" :style="{ left: pct(m.a) }"></i>
          <b v-for="k in marks(x)" :key="k.k" :class="['mk', k.k, { on: tip === k.s }]" role="img" tabindex="0" :aria-label="k.s"
             :style="{ left: pct(k.a), width: k.k === 'pub' ? undefined : pct(k.w) }" @focus="tip = k.s"></b>
        </div>
      </div>
    </div>
    <figcaption aria-live="polite">{{ tip || '指到或点一下色块，看具体日期。' }}</figcaption>
  </figure>
</template>

<style scoped>
.rail { margin: 30px 0 36px; font-family: var(--hei); }
.legend { display: flex; flex-wrap: wrap; gap: 6px 26px; margin-bottom: 16px; font-size: 13.5px; line-height: 1.8; letter-spacing: var(--air); color: var(--ink-2); }
/* 四种日期靠形状和深浅分开：圈、浅青长条、青块、空心块 */
.k::before { content: ''; display: inline-block; width: 10px; height: 10px; margin-right: 8px; vertical-align: -0.5px; }
.pub { --c: transparent; --r: 50%; --s: inset 0 0 0 1.5px var(--ink-3); }
.reg { --c: var(--qing-pale); --r: 1px; --s: none; }
.exam { --c: var(--qing); --r: 1px; --s: none; }
.iv { --c: var(--paper); --r: 1px; --s: inset 0 0 0 1.5px var(--qing); }
/* 省内两行用蓝色，和首页的人数图一样；图例只说形状，用墨色 */
.ext { --qing: var(--lan-line); --qing-pale: var(--lan-pale); }
.legend { --qing: var(--ink-2); --qing-pale: var(--rule-2); }
.k::before, .mk { background: var(--c); border-radius: var(--r); box-shadow: var(--s); }
.k.reg::before { width: 22px; }
.grid { border-bottom: 1px solid var(--ink-2); }
.axis, .row { display: grid; grid-template-columns: 82px 1fr; align-items: center; }
.axis div { position: relative; height: 26px; }
.axis i { position: absolute; padding-left: 7px; font-style: normal; font-size: 13px; line-height: 20px; color: var(--ink-3); }
.row { border-top: 1px solid var(--rule); }
.yr { font: 16px/1 var(--song); } .yr small { margin-left: 6px; font: 12.5px/1 var(--hei); color: var(--ink-3); } .ext small { color: var(--lan-line); }
.track { position: relative; height: 42px; cursor: pointer; }
.tick { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--rule); }
.mk { position: absolute; top: 15px; height: 12px; min-width: 9px; transition: transform 0.2s; }
.mk.on { transform: scaleY(1.35); }
.mk.pub { width: 11px; height: 11px; min-width: 0; margin-left: -1px; }
.mk.pub.on { transform: scale(1.35); }
figcaption { padding-top: 12px; font-size: 14px; line-height: 1.8; letter-spacing: var(--air); color: var(--ink-2); }
@media (max-width: 640px) {
  .axis, .row { grid-template-columns: 50px 1fr; }
  .yr { font-size: 15px; } .yr small { display: block; margin: 5px 0 0; font-size: 12px; }
  .track { height: 50px; } .mk { top: 19px; }
  .legend { gap: 4px 20px; }
}
@media (max-width: 380px) {
  .legend { gap: 4px 12px; }
}
</style>
