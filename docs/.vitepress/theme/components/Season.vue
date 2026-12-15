<script setup>
import { ref, onMounted } from 'vue'
// 一条上山的路，五个歇脚点。当前月份所在的点会亮起来
const stages = [
  { m: [12, 1], when: '12 月—1 月', what: '考好期末', how: '预审看第一学期成绩：全部及格，专业排名前 60%。这是第一道门槛，也最难事后补救。' },
  { m: [2], when: '寒假', what: '补编程', how: 'C/C++ 语法、数组、字符串，能在评测平台上独立提交通过。' },
  { m: [3, 4], when: '3 月—4 月', what: '学算法', how: '排序、二分、贪心、搜索。学校还没开线性代数的，自己先学。' },
  { m: [5, 6], when: '5 月—6 月', what: '报名，保住排名', how: '隔几天看一次教务部通知，备好盖章的成绩单。期末后专业排名要进前 50%。' },
  { m: [7], when: '7 月', what: '笔试、机试、面试', how: '往年理论考核在 7 月上中旬，面试在一周左右之后。' }
]
const PATH = 'M0 226C70 222 110 190 200 178S330 150 400 134S530 116 600 92S740 72 800 46S930 20 1000 8'
const now = ref(-1)
onMounted(() => {
  const m = new Date().getMonth() + 1
  now.value = stages.findIndex((s) => s.m.includes(m))
})
</script>

<template>
  <div class="climb">
    <svg viewBox="0 0 1000 250" preserveAspectRatio="none" aria-hidden="true">
      <path class="path" pathLength="1" :d="PATH" />
    </svg>
    <ol>
      <li v-for="(s, i) in stages" :key="s.when" :class="{ now: i === now }" :style="{ '--i': i }">
        <i class="dot"></i>
        <p class="when">{{ s.when }}<span v-if="i === now">你在这里</span></p>
        <p class="what">{{ s.what }}</p>
        <p class="how">{{ s.how }}</p>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.climb { position: relative; }
svg { position: absolute; left: 0; top: 0; width: 100%; height: 250px; overflow: visible; }
.path { fill: none; stroke: var(--jade); stroke-width: 2; vector-effect: non-scaling-stroke; }
ol { position: relative; list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, 1fr); }
/* 每个点落在路上，竖直位置跟着坡度走 */
li { position: relative; margin: 0; padding: calc(254px - var(--i) * 45px) 24px 0 0; }
.dot { position: absolute; left: 0; top: calc(219px - var(--i) * 45px); width: 13px; height: 13px; border-radius: 50%; background: var(--vp-c-bg); border: 3px solid var(--jade); }
p { margin: 0; line-height: 1.75; }
.when { font-size: 14.5px; color: var(--vp-c-text-2); font-variant-numeric: tabular-nums; }
.when span { margin-left: 8px; color: var(--cinnabar-ink); font-weight: 600; }
.what { font-family: var(--display); font-weight: 900; font-size: 22px; line-height: 1.4; margin: 4px 0 8px; }
.how { font-size: 15px; color: var(--vp-c-text-2); }
.now .dot { background: var(--cinnabar); border-color: var(--cinnabar); box-shadow: 0 0 0 6px color-mix(in srgb, var(--cinnabar) 20%, transparent); }
@keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .path { stroke-dasharray: 1; animation: draw linear both; animation-timeline: view(); animation-range: entry 20% cover 46%; }
} }
@media (max-width: 960px) {
  svg { display: none; }
  ol { grid-template-columns: 1fr; border-left: 2px solid var(--jade); margin-left: 6px; }
  li { padding: 0 0 30px 24px; }
  li:last-child { padding-bottom: 0; }
  .dot { left: -8px; top: 6px; }
  .what { font-size: 20px; }
}
</style>
