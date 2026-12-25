<script>
import { reactive, computed, onMounted } from 'vue'
import { page } from '../page.js'
import { Ph } from '../phrase.js'
import { walker } from '../sights.js'

// 填过的留着，去看别的页面再回来不用重填；刷新网页就清空
const f = reactive({ who: 'ext', grade: '1', pass: 'yes', rank: '', total: '', green: 'none' })

// 网慢时脚本还没到就先填了的，先抄下来，等会儿接着用，不让默认值盖掉
const typed = () => (import.meta.env.SSR || !window.early?.typed ? [] : [...document.querySelectorAll('.elig input')]).filter((e) => e.value && (e.type !== 'radio' || e.checked)).map((e) => [e.name, e.type === 'number' ? +e.value : e.value])
</script>

<script setup>
import { onUnmounted, ref, watch } from 'vue'
import { calm } from '../motion.js'
import { write } from '../show.js'

const early = typed()
onMounted(() => early.forEach(([k, v]) => { f[k] = v }))
const n = (v) => { const x = parseInt(v, 10); return x > 0 ? x : null }
// 填完数字往下滚，鼠标还停在框里，滚轮会把数字改掉。一滚就让框放手
const off = (e) => e.target.blur()
const rank = computed(() => n(f.rank))
const total = computed(() => n(f.total))
const bad = computed(() => rank.value && total.value && rank.value > total.value)
const ready = computed(() => rank.value && total.value && !bad.value)
const pct = computed(() => (ready.value ? (rank.value / total.value) * 100 : null))
// 前百分之几是第几名以内。先乘后除，免得小数误差少算一名
const line = (p) => Math.floor((total.value * p) / 100)

const res = computed(() => {
  if (f.who === 'hs') return { t: '你该看高考招生', s: 'info', p: ['嵩山班从 2025 年起列入郑大本科招生目录，高考志愿直接填报，从大一开始读。2026 年河南最低 628 分，位次 13,376。'], l: ['/guide/', '看一页速览'] }
  if (f.who === 'zzu') return { t: '你该看校内选拔', s: 'info', p: ['郑大在校生走校内选拔，规则和省内选拔相近，但名额、学籍处理不同。2026 年的校内选拔简章在教务部通知里没有查到，建议直接问网络空间安全学院教学办。'], l: ['/files/', '看历年校内选拔的简章'] }
  if (f.grade === '2') return { t: '跨校选拔只招大一', s: 'no', p: ['历年简章写的都是“一年级学生”。大二以后想去郑大网安学院，可以考虑考研。'], l: ['/faq', '看常见问题'] }
  if (f.pass === 'no') return { t: '先问清楚补考算不算及格', s: 'wait', p: ['两条通道都要求第一学期所有课程及格。简章没有写补考通过怎么算，发邮件或打电话问网安学院教学办，以答复为准。'], l: ['/guide/#报名要交什么', '看报名材料和联系方式'] }
  const green = f.green === 'hs' || f.green === 'hw'
  if (bad.value) return { t: '名次比总人数大，检查一下', s: 'wait', p: [] }
  if (!ready.value) return { t: '填上排名，看看离线有多远', s: 'info', p: ['用专业（类）排名，不是行政班排名。还没出成绩可以先按预估的名次填。'] }
  const p = []
  let t, s
  if (pct.value <= 60) { t = '成绩预审这一关，你够线'; s = 'yes'; p.push(`你在前 ${pct.value.toFixed(1)}%，预审线是前 60%，也就是第 ${line(60)} 名以内。`) }
  else if (green) { t = '走普通通道不够，绿色通道可以试'; s = 'wait'; p.push(`你在前 ${pct.value.toFixed(1)}%，没到普通通道的前 60%。绿色通道的预审只要求第一学期全部及格，但你的经历要先得到认定。`) }
  else { t = '离预审线还差一点'; s = 'no'; p.push(`你在前 ${pct.value.toFixed(1)}%，预审要求前 60%，也就是第 ${line(60)} 名以内，还差 ${rank.value - line(60)} 名。`) }
  p.push(`${green ? '走普通通道，' : ''}学年结束时全部课程要及格，排名进前 50%，也就是第 ${line(50)} 名以内。${rank.value > line(50) ? '下学期还得往前追。' : '保持住就行。'}`)
  if (green) p.push(`走绿色通道，经历得到认定后，学年只要求全部课程及格，没有 50% 的线。如果还能进前 35%（第 ${line(35)} 名以内），可以免笔试和机试，直接面试。`)
  if (f.green === 'uni') p.push('大学期间的蓝桥杯、CTF 获奖，简章没有列进绿色通道。它们能写进申请表和面试 PPT，但请照常准备笔试和机试。')
  return { t, s, p, l: ['/guide/#报名要交什么', '下一步：看报名要交什么'] }
})

// 结论变了，重新写一遍。够线的那一刻，一队雁从这句话上飞起来；手机上键盘还挡着，就等看得见了再飞
const say = ref()
let wait
watch(() => res.value.t, () => write(say.value), { flush: 'post' })
watch(() => res.value.s === 'yes', (yes) => {
  clearInterval(wait)
  if (!yes || calm()) return
  let seen = 0
  wait = setInterval(() => {
    const r = say.value.getBoundingClientRect(), v = window.visualViewport
    if (r.top < 90 || r.bottom > (v ? v.offsetTop + v.height : innerHeight) - 90) return (seen = 0)
    if (++seen < 4) return
    clearInterval(wait)
    import('../weather.js').then(({ lift }) => say.value && lift(say.value)).catch(() => {})
  }, 200)
})
onUnmounted(() => clearInterval(wait))
</script>

<template>
  <div class="elig">
    <form @submit.prevent>
      <fieldset><legend>你现在在哪</legend>
        <label><input type="radio" name="who" value="ext" v-model="f.who">河南省内其他高校</label>
        <label><input type="radio" name="who" value="zzu" v-model="f.who">郑州大学</label>
        <label><input type="radio" name="who" value="hs" v-model="f.who">高中</label>
      </fieldset>
      <template v-if="f.who === 'ext'">
        <fieldset><legend>年级</legend>
          <label><input type="radio" name="grade" value="1" v-model="f.grade">大一</label>
          <label><input type="radio" name="grade" value="2" v-model="f.grade">大二及以上</label>
        </fieldset>
        <template v-if="f.grade === '1'">
          <fieldset><legend>第一学期的课都及格了吗</legend>
            <label><input type="radio" name="pass" value="yes" v-model="f.pass">都及格</label>
            <label><input type="radio" name="pass" value="no" v-model="f.pass">有挂科或补考</label>
          </fieldset>
          <fieldset class="rank"><legend>专业（类）绩点排名</legend>
            <label>第 <input type="number" name="rank" autocomplete="off" inputmode="numeric" min="1" v-model="f.rank" aria-label="你的名次" @wheel.passive="off"> 名</label>
            <label>共 <input type="number" name="total" autocomplete="off" inputmode="numeric" min="1" v-model="f.total" aria-label="专业总人数" @wheel.passive="off"> 人</label>
          </fieldset>
          <fieldset class="col"><legend>有没有这些经历</legend>
            <label><input type="radio" name="green" value="none" v-model="f.green">都没有</label>
            <label><input type="radio" name="green" value="hs" v-model="f.green">高中时参加程序设计或 CTF 竞赛并获奖</label>
            <label><input type="radio" name="green" value="hw" v-model="f.green">大一参加过护网等重大网络安全活动</label>
            <label><input type="radio" name="green" value="uni" v-model="f.green">大学里参加蓝桥杯、CTF 等比赛</label>
          </fieldset>
        </template>
      </template>
    </form>
    <div :class="['out', res.s]" aria-live="polite">
      <p ref="say" class="t"><Ph :t="res.t" /></p>
      <div v-if="ready && f.who === 'ext' && f.grade === '1' && f.pass === 'yes'" class="scale" aria-hidden="true">
        <i class="a" style="left: 35%"><em>35%</em></i><i style="left: 50%"><em>50%</em></i><i style="left: 60%"><em>60%</em></i>
        <svg class="sight" viewBox="-14 -37 31 34.4" :style="{ left: pct + '%' }" v-html="walker[0]()"></svg>
      </div>
      <p v-for="x in res.p" :key="x"><Ph :t="x" /></p>
      <p v-if="res.l"><a :href="page(res.l[0])">{{ res.l[1] }}</a></p>
    </div>
  </div>
</template>

<style scoped>
.elig { margin: 40px 0 16px; border-top: 2px solid var(--ink); box-shadow: inset 0 3px var(--paper), inset 0 4px var(--ink-2); padding-top: 10px; font-family: var(--hei); }
fieldset { min-width: 0; margin: 0; border: 0; border-bottom: 1px solid var(--rule); padding: 18px 0; display: grid; grid-template-columns: 200px 1fr; }
legend { float: left; grid-column: 1; padding: 0; font: 600 15.5px/2 var(--song); }
label { grid-column: 2; display: inline-flex; align-items: center; gap: 10px; min-height: 32px; font-size: 15px; line-height: 1.6; cursor: pointer; color: var(--ink-2); transition: color 0.2s; }
label:has(:checked) { color: var(--ink); }
@media (hover: hover) { label:hover { color: var(--ink); } }
/* 选中的圈里点一点墨 */
input[type='radio'] { appearance: none; flex: none; width: 15px; height: 15px; margin: 0; border: 1px solid var(--ink-3); border-radius: 50%; background: radial-gradient(circle, var(--ink) 0 3.5px, transparent 4px) center / 0 0 no-repeat; transition: background-size 0.2s, border-color 0.2s; cursor: pointer; }
input[type='radio']:checked { border-color: var(--ink); background-size: 100% 100%; }
input[type='number'] { width: min(76px, 19vw); margin: 0 2px; padding: 2px 4px; border: 0; border-bottom: 1px solid var(--ink-3); border-radius: 0; background: none; font: 18px/1.5 var(--song); text-align: center; font-variant-numeric: tabular-nums; appearance: textfield; }
input[type='number']::-webkit-inner-spin-button { appearance: none; }
input[type='radio']:focus-visible { outline: 1.5px solid var(--qing); outline-offset: 3px; }
input[type='number']:focus { outline: 0; border-bottom-color: var(--qing); box-shadow: 0 1px var(--qing); }
.rank { grid-template-columns: 200px auto 1fr; column-gap: 0; }
.rank label { grid-column: auto; margin-right: 32px; }
.out { padding: 34px 0 30px; border-bottom: 1px solid var(--ink-2); }
.out p { margin: 10px 0 0 !important; font: 16px/2 var(--song); text-align: left; }
.out .t { margin: 0 !important; font-size: 26px; line-height: 1.6 !important; letter-spacing: 0.05em; }
.yes .t { color: var(--qing); }
/* 一条刻度：前 60% 是青的。行人站在你的位置，越往左越靠前 */
.scale { position: relative; height: 1px; margin: 74px 0 52px; background: linear-gradient(90deg, var(--qing) 0 60%, var(--rule-2) 60%); }
.scale i { position: absolute; top: 0; height: 9px; width: 1px; background: var(--ink-3); }
.scale em { position: absolute; top: 15px; left: 50%; transform: translateX(-50%); font: normal 12.5px/1 var(--hei); color: var(--ink-3); }
.scale .sight { position: absolute; bottom: 1px; width: 38px; margin-left: -19px; scale: -1 1; transition: left 0.6s cubic-bezier(0.2, 0.7, 0.2, 1); }
@media (max-width: 640px) {
  fieldset { grid-template-columns: 1fr; padding: 14px 0; }
  label { grid-column: 1; min-height: 38px; }
  .rank { grid-template-columns: auto 1fr; }
  .rank legend { grid-column: 1 / -1; }
  .rank label { margin-right: 20px; gap: 6px; }
  .out .t { font-size: 22px; }
}
</style>
