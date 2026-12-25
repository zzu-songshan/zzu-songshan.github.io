<script setup>
import { ref, onMounted } from 'vue'
import { Ph } from '../phrase.js'
import { walker } from '../sights.js'
// 上山的五级台阶。当前月份所在的那一级点朱色，行人正走到这里
const stages = [
  { m: [12, 1], when: '12 月—1 月', what: '考好期末', how: '预审看第一学期成绩：全部及格，专业排名前 60%。这是第一道门槛，也最难事后补救。' },
  { m: [2], when: '寒假', what: '补编程', how: 'C/C++ 语法、数组、字符串，能在评测平台上独立提交通过。' },
  { m: [3, 4], when: '3 月—4 月', what: '学算法', how: '排序、二分、贪心、搜索。学校还没开线性代数的，自己先学。' },
  { m: [5, 6], when: '5 月—6 月', what: '报名，保住排名', how: '隔几天看一次教务部通知，备好盖章的成绩单。期末后专业排名要进前 50%。' },
  { m: [7], when: '7 月', what: '笔试、机试、面试', how: '往年理论考核在 7 月上中旬，面试在一周左右之后。' }
]
const now = ref(-1)
onMounted(() => {
  const m = new Date().getMonth() + 1
  now.value = stages.findIndex((s) => s.m.includes(m))
})
</script>

<template>
  <ol class="climb">
    <li v-for="(s, i) in stages" :key="s.when" :class="{ now: i === now }" :style="{ '--i': i }">
      <p class="when">{{ s.when }}<span v-if="i === now">你在这里</span></p>
      <p class="what">{{ s.what }}</p>
      <p class="how"><Ph :t="s.how" /></p>
      <svg v-if="i === now" class="sight" viewBox="-14 -37 31 34.4" aria-hidden="true" v-html="walker[0]()"></svg>
    </li>
  </ol>
</template>

<style scoped>
/* 每一级往上抬 --up，横线是台阶面，竖线是台阶立面 */
.climb { --up: 46px; position: relative; list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, 1fr); align-items: start; }
/* 山脚往左、山顶往右，各有一段平路，淡到屏幕边上 */
.climb::before, .climb::after { content: ''; position: absolute; width: calc((100vw - 100%) / 2); height: 1px; background: linear-gradient(to left, var(--rule-2), transparent); }
.climb::before { right: 100%; top: calc(4 * var(--up)); }
.climb::after { left: 100%; top: 0; transform: scaleX(-1); }
li { position: relative; margin: calc((4 - var(--i)) * var(--up)) 0 0; padding: 20px 0 0 16px; border-top: 1px solid var(--rule-2); }
li:first-child { padding-left: 0; }
li + li::before { content: ''; position: absolute; left: 0; top: 0; height: var(--up); border-left: 1px solid var(--rule-2); }
p { margin: 0; }
.when { font: 13.5px/1.7 var(--hei); letter-spacing: 0.08em; color: var(--ink-3); }
.what { margin: 4px 0 8px; font-size: 21px; line-height: 1.6; letter-spacing: 0.04em; word-break: keep-all; }
/* 最长的一句 14 个字，正好占一级台阶的宽 */
.how { font-size: clamp(15px, calc(var(--wide) / 75.7), 17px); line-height: 1.95; color: var(--ink-2); text-wrap: pretty; }
/* 站在台阶上的那个点 */
.now { border-top-color: var(--zhu); }
.now::after { content: ''; position: absolute; left: 20px; top: -4px; width: 7px; height: 7px; border-radius: 50%; background: var(--zhu); }
.now:first-child::after { left: 0; }
.when span { position: absolute; left: 36px; top: -30px; font: 400 14px/20px var(--song); letter-spacing: 0.1em; color: var(--zhu); }
.now:first-child .when span { left: 0; }
/* 行人站在这一级的尽头，再往前就要抬脚上去 */
.sight { position: absolute; right: 14px; bottom: calc(100% + 1px); width: 38px; }
/* 横放的平板：字小一点，一句还是占一行；再窄就连着排 */
@media (min-width: 961px) and (max-width: 1210px) {
  .what { font-size: 19px; }
  .how { font-size: calc((100vw - 84px) / 75.7); }
}
@media (min-width: 961px) and (max-width: 1129px) {
  .how { font-size: 15px; }
  .how :deep(.ph) { display: inline; }
}
@media (max-width: 960px) {
  .climb { grid-template-columns: 1fr; }
  .climb::before, .climb::after, .sight { display: none; }
  li, li:first-child { margin: 0; padding: 0 0 34px 26px; border: 0; border-left: 1px solid var(--rule-2); }
  li:last-child { padding-bottom: 0; }
  li::before, li + li::before { content: ''; position: absolute; left: 0; top: 11px; width: 13px; height: 0; border: 0; border-top: 1px solid var(--rule-2); }
  .now::before { border-color: var(--zhu) !important; }
  .now::after, .now:first-child::after { left: -4px; top: 8px; }
  .when span, .now:first-child .when span { position: static; margin-left: 12px; }
}
/* 手机上没有台阶，行人站在旁边一小段地上 */
@media (max-width: 719px) {
  .sight { display: block; right: -8px; top: 6px; bottom: auto; width: 92px; padding: 0 28px; border-bottom: 1px solid; border-image: linear-gradient(90deg, transparent, var(--qing-line) 30% 70%, transparent) 1; box-sizing: border-box; }
}

/* 往下滚时，台阶一级一级画上去。动的只有线，字一直都在 */
@media screen and (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    @keyframes tread { from { background-size: 0 1px; } }
    @keyframes riser { from { clip-path: inset(100% 0 0); } }
    @keyframes top { from { opacity: 0; } }
    .climb { view-timeline: --climb; }
    li { --c: var(--rule-2); --at: calc(12% + var(--i) * 7.5%); border-color: transparent; background: linear-gradient(var(--c), var(--c)) 0 0 / 100% 1px border-box no-repeat; animation: tread 1ms linear both; animation-timeline: --climb; animation-range: cover var(--at) cover calc(var(--at) + 6%); }
    .now { --c: var(--zhu); }
    @keyframes arrive { from { opacity: 0; translate: -120px 0; } }
    .sight { animation: arrive 1ms linear both; animation-timeline: --climb; animation-range: cover calc(var(--at) + 1%) cover calc(var(--at) + 12%); }
    li + li::before { animation: riser 1ms linear both; animation-timeline: --climb; animation-range: cover calc(var(--at) - 1.5%) cover var(--at); }
    .climb::after { animation: top 1ms linear both; animation-timeline: --climb; animation-range: cover 48% cover 56%; }
    @media (max-width: 960px) {
      @keyframes down { from { background-size: 1px 0; } }
      li, li:first-child { --c: var(--rule-2); border-color: transparent; background-size: 1px 100%; animation: down 1ms linear both; animation-timeline: view(); animation-range: entry 0% cover 40%; }
      li::before, li + li::before, .sight { animation: none; }
    }
  }
}
</style>
