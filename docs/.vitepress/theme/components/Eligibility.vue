<script setup>
import { reactive, computed } from "vue"
import { page } from '../page.js'
const f = reactive({ who: 'ext', grade: '1', pass: 'yes', rank: '', total: '', green: 'none' })
const n = (v) => { const x = parseInt(v, 10); return x > 0 ? x : null }
const rank = computed(() => n(f.rank))
const total = computed(() => n(f.total))
const bad = computed(() => rank.value && total.value && rank.value > total.value)
const ready = computed(() => rank.value && total.value && !bad.value)
const pct = computed(() => (ready.value ? (rank.value / total.value) * 100 : null))
const line = (p) => Math.floor(total.value * p)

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
  if (pct.value <= 60) { t = '成绩预审这一关，你够线'; s = 'yes'; p.push(`你在前 ${pct.value.toFixed(1)}%，预审线是前 60%，也就是第 ${line(0.6)} 名以内。`) }
  else if (green) { t = '走普通通道不够，绿色通道可以试'; s = 'wait'; p.push(`你在前 ${pct.value.toFixed(1)}%，没到普通通道的前 60%。绿色通道的预审只要求第一学期全部及格，但你的经历要先得到认定。`) }
  else { t = '离预审线还差一点'; s = 'no'; p.push(`你在前 ${pct.value.toFixed(1)}%，预审要求前 60%，也就是第 ${line(0.6)} 名以内，还差 ${rank.value - line(0.6)} 名。`) }
  p.push(`${green ? '走普通通道，' : ''}学年结束时全部课程要及格，排名进前 50%，也就是第 ${line(0.5)} 名以内。${rank.value > line(0.5) ? '下学期还得往前追。' : '保持住就行。'}`)
  if (green) p.push(`走绿色通道，经历得到认定后，学年只要求全部课程及格，没有 50% 的线。如果还能进前 35%（第 ${line(0.35)} 名以内），可以免笔试和机试，直接面试。`)
  if (f.green === 'uni') p.push('大学期间的蓝桥杯、CTF 获奖，简章没有列进绿色通道。它们能写进申请表和面试 PPT，但请照常准备笔试和机试。')
  return { t, s, p, l: ['/guide/#报名要交什么', '下一步：看报名要交什么'] }
})
</script>

<template>
  <div class="elig">
    <form @submit.prevent>
      <fieldset><legend>你现在在哪</legend>
        <label><input type="radio" value="ext" v-model="f.who">河南省内其他高校</label>
        <label><input type="radio" value="zzu" v-model="f.who">郑州大学</label>
        <label><input type="radio" value="hs" v-model="f.who">高中</label>
      </fieldset>
      <template v-if="f.who === 'ext'">
        <fieldset><legend>年级</legend>
          <label><input type="radio" value="1" v-model="f.grade">大一</label>
          <label><input type="radio" value="2" v-model="f.grade">大二及以上</label>
        </fieldset>
        <template v-if="f.grade === '1'">
          <fieldset><legend>第一学期的课都及格了吗</legend>
            <label><input type="radio" value="yes" v-model="f.pass">都及格</label>
            <label><input type="radio" value="no" v-model="f.pass">有挂科或补考</label>
          </fieldset>
          <fieldset class="rank"><legend>专业（类）绩点排名</legend>
            <label>第 <input type="number" inputmode="numeric" min="1" v-model="f.rank" aria-label="你的名次"> 名</label>
            <label>共 <input type="number" inputmode="numeric" min="1" v-model="f.total" aria-label="专业总人数"> 人</label>
          </fieldset>
          <fieldset class="col"><legend>有没有这些经历</legend>
            <label><input type="radio" value="none" v-model="f.green">都没有</label>
            <label><input type="radio" value="hs" v-model="f.green">高中时参加程序设计或 CTF 竞赛并获奖</label>
            <label><input type="radio" value="hw" v-model="f.green">大一参加过护网等重大网络安全活动</label>
            <label><input type="radio" value="uni" v-model="f.green">大学里参加蓝桥杯、CTF 等比赛</label>
          </fieldset>
        </template>
      </template>
    </form>
    <div :class="['out', res.s]" aria-live="polite">
      <p class="t">{{ res.t }}</p>
      <div v-if="ready && f.who === 'ext' && f.grade === '1' && f.pass === 'yes'" class="scale" aria-hidden="true">
        <i class="a" style="left: 35%"><em>35%</em></i><i style="left: 50%"><em>50%</em></i><i style="left: 60%"><em>60%</em></i>
        <b :style="{ left: pct + '%' }"></b>
      </div>
      <p v-for="x in res.p" :key="x">{{ x }}</p>
      <p v-if="res.l"><a :href="page(res.l[0])">{{ res.l[1] }}</a></p>
    </div>
  </div>
</template>

<style scoped>
.elig { display: grid; grid-template-columns: 1fr; margin: 24px 0 12px; border: 1px solid var(--vp-c-border); border-radius: 14px; overflow: hidden; }
form { padding: 14px 28px 26px; }
fieldset { border: 0; margin: 0; padding: 16px 0 4px; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
fieldset.rank { gap: 10px 22px; }
fieldset.col { flex-direction: column; align-items: flex-start; }
legend { float: left; width: 100%; padding: 0; margin-bottom: 2px; font-weight: 600; font-size: 15.5px; }
label { display: inline-flex; align-items: center; gap: 8px; min-height: 32px; font-size: 15px; cursor: pointer; line-height: 1.5; }
label:has(input[type='radio']) { position: relative; min-height: 42px; padding: 0 18px; border: 1px solid var(--vp-c-border); border-radius: 8px; transition: background-color 0.2s, border-color 0.2s, color 0.2s; }
label:has(input[type='radio']):hover { border-color: var(--azure); }
label:has(input[type='radio']:checked) { background: #1b5a9b; border-color: #1b5a9b; color: #fff; font-weight: 600; }
label:has(input[type='radio']:focus-visible) { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
input[type='radio'] { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; }
input[type='number'] { width: 92px; padding: 8px 12px; border: 1px solid var(--vp-c-border); border-radius: 8px; background: var(--vp-c-bg); font-size: 17px; font-variant-numeric: tabular-nums; }
.out { padding: 26px 28px 28px; background: var(--stone); transition: background-color 0.4s; }
.out.yes { background: color-mix(in srgb, var(--jade) 11%, var(--vp-c-bg)); }
.out.no, .out.wait { background: color-mix(in srgb, var(--ochre) 11%, var(--vp-c-bg)); }
.out p { margin: 8px 0 0 !important; line-height: 1.75 !important; font-size: 15.5px; }
.out .t { margin: 0 !important; font-family: var(--display); font-weight: 900; font-size: 26px; line-height: 1.5 !important; }
.yes .t { color: var(--jade-ink); } .no .t, .wait .t { color: var(--ochre-ink); }
.scale { position: relative; height: 8px; margin: 40px 0 18px; border-radius: 4px; background: linear-gradient(90deg, var(--jade) 0 60%, var(--vp-c-border) 60%); }
.scale i { position: absolute; top: -8px; height: 16px; width: 2px; background: var(--vp-c-bg); }
.scale em { position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%); font-style: normal; font-size: 12.5px; color: var(--vp-c-text-2); }
.scale b { position: absolute; top: -5px; width: 18px; height: 18px; margin-left: -9px; border-radius: 50%; background: var(--vp-c-text-1); border: 3px solid var(--vp-c-bg); transition: left 0.25s; }
@media (max-width: 640px) { form, .out { padding-left: 16px; padding-right: 16px; } }
</style>
