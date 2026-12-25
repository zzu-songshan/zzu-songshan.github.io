<script setup>
import { inject, onMounted, onUnmounted, ref } from 'vue'
import { Drawn } from '../drawn.js'
import { glass } from '../glass.js'
import { calm, stir } from '../motion.js'
import { page } from '../page.js'
import { Ph } from '../phrase.js'
import { inked } from '../scene.js'
import { sights } from '../sights.js'
import Mountain from './Mountain.vue'

// 全站就三样东西
const parts = [
  { n: '一', t: '一页看懂', d: '2026 年谁能报、考什么、什么时候考，入班以后学籍和保研怎么算。每一条都附了学校原文。', l: '/guide/', go: '先看这页' },
  { n: '二', t: '原始资料', d: '历年简章和|录取公示的原网页，加上一位 2025 级交流生的|全套备考笔记：数学计划、机试笔记、C++ 代码，直接下载。', l: '/files/', go: '进资料库' },
  { n: '三', t: '学长学姐的心得', d: '为什么值得报，绿色通道怎么进，笔试、机试和面试是什么感觉，来了以后过得怎么样。', l: '/stories/', go: '读心得' }
]
// 每一栏画上那一页页尾的古迹，站在一小段山坡上
const ground = '<path class="b" d="M-104 3Q-52 -3 0 0T104 2V9H-104z"/><path class="land" d="M-104 3Q-52 -3 0 0T104 2"/>'
const kinds = [
  ['official', '官方', '简章、公示和政策文件里写明的，附年份和链接。'],
  ['story', '亲历', '学长学姐自己的经历和记忆，只代表那一届。'],
  ['advice', '建议', '整理者给的备考办法，可以按自己的情况改。'],
  ['verify', '待核实', '材料没写清，或者两份材料对不上，需要你去问。']
]

// 山水会动：点一下荡开涟漪，天上按时令下雪、落花。都等网页打开完、浏览器闲下来再取，不跟正文抢网速；
// 省流量模式和关了动画的不取
const hero = ref(), moon = ref(), sea = ref(), air = ref(), off = []
// 系统关了动画的设备上，山脚放一个按钮，点了就放开
const still = ref(false)
onMounted(() => {
  still.value = calm()
  if (calm() || navigator.connection?.saveData) return
  const start = async () => {
    const [{ water }, { weather }] = await Promise.all([import('../water.js'), import('../weather.js'), inked])
    if (hero.value) off.push(weather(hero.value, air.value), water(hero.value, sea.value, moon.value, glass() !== undefined))
  }
  const later = () => (window.requestIdleCallback || setTimeout)(() => start().catch(() => {}), { timeout: 2500 })
  document.readyState === 'complete' ? later() : addEventListener('load', later, { once: true })
})
onUnmounted(() => off.forEach((f) => f()))

// 点一下月亮，昼夜就换过来，颜色从月亮那里洇开，见 index.js
const flip = inject('toggle-appearance', null)
const touch = (e) => {
  const { left, top } = moon.value.getBoundingClientRect(), r = parseFloat(getComputedStyle(moon.value, '::before').width) / 2
  if (flip && !e.target.closest('a, button') && Math.hypot(e.clientX - left, e.clientY - top) < r + 4) flip({ currentTarget: moon.value })
}
</script>

<template>
  <main class="home">
    <section ref="hero" class="hero" @click="touch">
      <i ref="moon" class="moon" aria-hidden="true"></i>
      <div class="lead">
        <h1>大一这年，<br>考进嵩山班。</h1>
        <p class="sub"><span>写给河南省内高校的大一同学。</span><span>规定直接看学校原文，</span><span>经验听学长学姐讲。</span></p>
        <p class="act"><a class="btn" :href="page('/guide/')">一页看懂</a><a class="txt" :href="page('/stories/')">读学长学姐的心得</a></p>
      </div>
      <!-- 山的数据多，排在字后面：网慢时先看见标题 -->
      <Mountain />
      <p v-if="still" class="rouse"><button class="glass" type="button" @click="stir(true)"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 3.4c1.5 2.2 2.6 3.7 2.6 5.3a2.6 2.6 0 0 1-5.2 0c0-1.6 1.1-3.1 2.6-5.3z"/><ellipse cx="14" cy="18.4" rx="3.6" ry="1.4"/><ellipse cx="14" cy="18.4" rx="8" ry="3.2"/><ellipse cx="14" cy="18.4" rx="12.4" ry="5"/></svg>让山水动起来</button></p>
      <canvas ref="sea" class="sea" aria-hidden="true"></canvas>
      <i class="mist" aria-hidden="true"></i>
      <canvas ref="air" class="sea" aria-hidden="true"></canvas>
      <i class="veil" aria-hidden="true"></i>
    </section>

    <section class="wrap intro">
      <h2><Ph t="山脚下，一层是一届人" /></h2>
      <p><Ph t="郑州大学嵩山实验班，每年夏天从大一里选人。每层的厚度就是当年选进来的人数，越新越靠上。蓝色两层来自省内其他高校。" /></p>
    </section>
    <Strata />

    <section class="wrap parts">
      <h2>这里有三样东西</h2>
      <ol>
        <li v-for="x in parts" :key="x.n">
          <a :href="page(x.l)">
            <span class="n">{{ x.n }}</span>
            <h3>{{ x.t }}</h3>
            <p><Ph :t="x.d" /></p>
            <span class="go">{{ x.go }}<i aria-hidden="true">→</i></span>
            <Drawn class="sight" viewBox="-104 -104 208 108" :draw="() => sights[x.l][0]() + ground" />
          </a>
        </li>
      </ol>
    </section>

    <section class="wrap">
      <h2><Ph t="从现在到七月，一步一步上去" /></h2>
      <p class="note"><Ph t="2026 年选拔已经结束。2027 年简章还没发布，" /><span class="ph">记得看<a href="https://www5.zzu.edu.cn/jwc/index/tzgg.htm" target="_blank" rel="noreferrer">郑大教务部通知</a>。</span></p>
      <Season />
    </section>

    <section class="voice">
      <blockquote>
        <p>如果你在纠结要不要报名，<br>那就报吧。</p>
        <footer>2024 级交流生，<a :href="page('/stories/2025-exchange')">读完整的心得</a></footer>
      </blockquote>
    </section>

    <section class="wrap two">
      <h2>每句话都标了来路</h2>
      <dl class="kinds"><div v-for="k in kinds" :key="k[0]"><dt><span :class="['tag', 'tag-' + k[0]]">{{ k[1] }}</span></dt><dd>{{ k[2] }}</dd></div></dl>
    </section>

    <p class="wrap legal"><Ph t="学生自发整理，非郑州大学官方网站。内容核对至 2026 年 12 月 14 日，报名条件、时间和名额以当年简章为准。" /></p>
  </main>
</template>

<style scoped>
/* 旧浏览器不认 clip，先用 hidden */
.home { overflow-x: hidden; overflow-x: clip; }
.wrap { padding-left: var(--edge); padding-right: var(--edge); }
.wrap + .wrap, .strata + .wrap { margin-top: clamp(104px, 12vw, 176px); }
a { color: var(--qing); text-decoration: underline; text-decoration-thickness: 1px; text-decoration-color: color-mix(in srgb, currentColor 34%, transparent); text-underline-offset: 6px; transition: color 0.2s, text-decoration-color 0.2s; }
@media (hover: hover) { a:hover { text-decoration-color: currentColor; } }
h2 { margin: 0; font-weight: 400; font-size: clamp(26px, 2.65vw, 38px); line-height: 1.5; letter-spacing: 0.06em; }

/* 首屏：标题竖排在右，像画上的题款。--f 同时看宽和高，矮屏上字和山不打架 */
.hero { --f: clamp(44px, min(5.2vw, 8.4 * var(--vh)), 116px); --h: clamp(600px, 100 * var(--vh), 1300px); position: relative; height: var(--h); margin-top: calc(-1 * var(--vp-nav-height)); }
.mountain { position: absolute; left: min(0px, calc(50% - 480px)); top: 0; width: max(100%, 1000px); height: 100%; }
/* 山脚慢慢化进底下的水墨里 */
.mountain :deep(.rock) { mask-image: linear-gradient(#000 70%, transparent 99%); }
.mountain :deep(.lines) { mask-image: linear-gradient(#000 74%, transparent 98%); }
.moon { position: absolute; left: 25.5%; top: 30%; cursor: pointer; }
.moon::before { content: ''; position: absolute; inset: calc(var(--f) * -0.68); border-radius: 50%; background: var(--moon); box-shadow: 0 0 calc(var(--f) * 1.3) calc(var(--f) * 0.2) var(--glow); translate: calc(var(--lay, 0) * -14px) 0; transition: translate 0.5s ease-out; }
/* 会动的山水，见 water.js 和 weather.js。荡涟漪的时候，网页里那张线稿让给画布 */
.sea { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.hero[data-wave] :deep(.mountain svg) { visibility: hidden; }
.hero[data-crystal] .moon::before { background: color-mix(in srgb, var(--moon) var(--clear, 0%), transparent); }
.hero :deep(.grip) { position: absolute; z-index: 2; left: 0; top: 0; border-radius: 50%; touch-action: none; cursor: grab; }
.hero :deep(.grip:active) { cursor: grabbing; }
.lead { position: absolute; top: calc(var(--vp-nav-height) + 6.4 * var(--vh)); right: var(--edge); display: flex; flex-direction: row-reverse; align-items: flex-start; }
.lead, .act { z-index: 1; }
.lead > * { writing-mode: vertical-rl; margin: 0; }
h1 { font-weight: 400; font-size: calc(var(--f) / var(--tz)); line-height: 1.52; letter-spacing: 0.1em; }
/* 行距在字的右边多出半边空，让掉它，标题才和导航栏右边对齐 */
.lead h1 { margin-right: calc(var(--f) * -0.26); }
.sub { margin-right: calc(var(--f) * 0.62); padding-top: 0.35em; font-size: calc(clamp(15px, var(--f) * 0.235, 24px) / var(--tz)); line-height: 2.25; letter-spacing: 0.16em; color: var(--ink-2); }
.sub span { display: block; }
.act { display: flex; flex-direction: row-reverse; align-items: flex-start; gap: 1.5em; writing-mode: horizontal-tb; margin-right: calc(var(--f) * 0.62); padding-top: 0.35em; font-size: calc(clamp(15px, var(--f) * 0.23, 23px) / var(--tz)); line-height: 1; letter-spacing: 0.2em; }
.act a { writing-mode: vertical-rl; }
.btn { padding: 1.05em 0.78em 0.85em; border-radius: 2px; background: var(--ink); color: var(--paper); text-decoration: none; transition: background-color 0.25s; }
@media (hover: hover) { .btn:hover { background: var(--qing); } }
.txt { padding-top: 1.05em; color: var(--ink); text-underline-position: left; text-underline-offset: 7px; }
@media (hover: hover) { .txt:hover { color: var(--qing); } }

/* 系统关了动画的设备上，请读者点一下 */
.rouse { position: absolute; z-index: 1; left: var(--edge); bottom: 52px; margin: 0; }
.rouse button { display: flex; align-items: center; gap: 12px; padding: 13px 22px 13px 18px; font: 400 16px/26px var(--song); letter-spacing: 0.14em; color: var(--ink); -webkit-tap-highlight-color: transparent; }
.rouse svg { flex: none; width: 26px; height: 26px; margin-block: -1px; fill: none; stroke: var(--qing); stroke-width: 1.2; }
@media (hover: hover) { .rouse button:hover { color: var(--qing); } }

.intro { position: relative; z-index: 1; padding-top: clamp(40px, 5vw, 72px); }
.intro p, .note { margin: 20px 0 0; max-width: 37em; font-size: 17px; line-height: 2; color: var(--ink-2); text-wrap: balance; }
.note { margin-bottom: 44px; }

/* 三样东西：竖排题签，界行隔开 */
.parts ol { list-style: none; margin: 60px 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); }
.parts li { border-left: 1px solid var(--rule-2); padding: 4px clamp(14px, 1.7vw, 34px) 4px clamp(14px, 2.1vw, 30px); }
.parts li:last-child { border-right: 1px solid var(--rule-2); }
.parts li a { display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto 1fr auto; column-gap: clamp(16px, 2.1vw, 30px); height: 100%; min-height: 304px; color: inherit; text-decoration: none; }
.parts .n { justify-self: center; margin-bottom: 26px; font-size: 15px; line-height: 2; color: var(--qing-line); }
.parts h3 { grid-area: 2 / 1 / 4 / 2; writing-mode: vertical-rl; margin: 0; font-weight: 400; font-size: clamp(28px, 2.05vw, 34px); line-height: 1.3; letter-spacing: 0.16em; transition: color 0.25s; }
.parts p { grid-area: 1 / 2 / 3 / 3; margin: 0; font-size: clamp(16px, 0.95vw, 17.5px); line-height: 2; color: var(--ink-2); text-wrap: balance; }
.parts .go { grid-area: 3 / 2; align-self: end; margin-top: 20px; font-size: 16px; color: var(--qing); }
.parts .go i { display: inline-block; margin-left: 8px; font: 15px/1 var(--hei); transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1); }
/* 古迹和链接在同一行，靠右，不会碰到上面的字 */
.parts .sight { grid-area: 3 / 2; align-self: end; justify-self: end; width: clamp(150px, 7.4vw, 204px); margin: 20px -8px 4px 0; mask-image: linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent); }
.parts .sight :deep(.land) { stroke: var(--qing-line); stroke-opacity: 0.6; }
.parts .sight :deep(path) { transition: stroke 0.25s, fill 0.25s; }
@media (hover: hover) {
  .parts a:hover h3 { color: var(--qing); }
  .parts a:hover .sight { --ink-2: var(--qing); }
  .parts a:hover .go i { transform: translateX(6px); }
}

/* 一屏只放一句话，写在一轮大月亮里。--q 是字号，月亮的直径 --d 是 19 个字。
   窗口矮就小一点，月亮和下面那行字一眼看得全 */
.voice { --q: clamp(22px, min(max(27px, 2.65vw), (100 * var(--vh) - 190px) / 19), 40px); --d: calc(var(--q) * 19); position: relative; margin: clamp(120px, 13vw, 200px) 0; display: grid; justify-items: center; }
.voice::before { content: ''; position: absolute; inset: calc(var(--q) * -5) 0 calc(var(--q) * -2); background: radial-gradient(50% 50%, var(--sky) 30%, transparent); }
.dark .voice::before { display: none; }
blockquote { position: relative; margin: 0; display: grid; justify-items: center; gap: 36px; }
blockquote p { width: var(--d); height: var(--d); margin: 0; padding: calc(var(--q) * 2.7) calc(var(--q) * 7.4) 0; border-radius: 50%; background: var(--disc); box-shadow: 0 0 calc(var(--q) * 5) 0 var(--glow); color: #16211f; writing-mode: vertical-rl; font-size: calc(var(--q) / var(--tz)); line-height: 2.1; letter-spacing: 0.16em; white-space: nowrap; }
blockquote footer { font: 14.5px/1.8 var(--hei); letter-spacing: var(--air); color: var(--ink-3); }

.two { display: grid; grid-template-columns: 1fr 640px; align-items: start; gap: 24px 48px; }
.kinds { margin: 0; border-bottom: 1px solid var(--rule); }
.kinds div { display: grid; grid-template-columns: 104px 1fr; align-items: baseline; padding: 15px 0; border-top: 1px solid var(--rule); }
.kinds dd { margin: 0; font-size: 16px; line-height: 1.9; color: var(--ink-2); word-break: keep-all; overflow-wrap: anywhere; }
.legal { margin: 96px 0 0; padding-bottom: 56px; font: 13px/1.9 var(--hei); letter-spacing: var(--air); color: var(--ink-3); }

.veil, .mist { display: none; }
@media screen and (prefers-reduced-motion: no-preference) {
  /* 开场只有一次：雾往下沉，山从山脊开始露出来，月亮升到半空，题款跟着落下 */
  @keyframes sink { to { opacity: 0; transform: translateY(70%); } }
  @keyframes rise { from { opacity: 0; translate: 0 40%; } }
  @keyframes ink { from { opacity: 0; transform: translateY(-10px); } }
  .veil { display: block; position: absolute; inset: 26% 0 0; background: linear-gradient(transparent, var(--paper) 42%); pointer-events: none; animation: sink 2.8s cubic-bezier(0.35, 0, 0.25, 1) forwards; }
  .moon::before { animation: rise 2.6s 0.2s cubic-bezier(0.2, 0.7, 0.2, 1) backwards; }
  h1, .sub, .act { animation: ink 1.2s cubic-bezier(0.2, 0.7, 0.2, 1) backwards; }
  .sub { animation-delay: 0.9s; } .act { animation-delay: 1.2s; }
  /* 标题一个字一个字往下写，写完右边一行再写左边一行。旧浏览器不认，就照上面那样淡出来 */
  @supports (mask-position: 0 0) {
    @keyframes write {
      0%, 100% { mask-image: linear-gradient(#000 42%, transparent 58%), linear-gradient(#000 42%, transparent 58%); mask-size: 51% 260%; mask-repeat: no-repeat; animation-timing-function: cubic-bezier(0.35, 0.1, 0.5, 1); }
      0% { mask-position: 100% 100%, 0 100%; }
      48% { mask-position: 100% 0, 0 100%; animation-timing-function: cubic-bezier(0.35, 0.1, 0.4, 1); }
      100% { mask-position: 100% 0, 0 0; }
    }
    h1 { animation: write 2.1s backwards; }
  }
  /* 雾贴着山脚，慢慢从左飘到右再飘回来 */
  @keyframes drift { from { transform: translateX(-9%); } to { transform: translateX(9%); } }
  .mist { display: block; position: absolute; inset: 62% -20% -4%; pointer-events: none; background: radial-gradient(30% 26% at 24% 40%, color-mix(in srgb, var(--paper) 56%, transparent), transparent), radial-gradient(26% 22% at 58% 58%, color-mix(in srgb, var(--paper) 78%, transparent), transparent), radial-gradient(24% 24% at 84% 34%, color-mix(in srgb, var(--paper) 64%, transparent), transparent); animation: drift 26s ease-in-out infinite alternate; }
  /* 往下滚，月亮几乎停在原处，山迎上来把它遮住，快遮完了才变淡；滚到“那就报吧”，它又升起来。浏览器不支持就照常滚走 */
  @supports (animation-timeline: scroll()) {
    @keyframes set { 85% { opacity: 1; } to { opacity: 0; transform: translateY(calc(var(--h) * var(--sink))); } }
    @keyframes up { from { opacity: 0.1; transform: translateY(3.4em); } }
    .moon { --sink: 0.55; animation: set 1ms linear both; animation-timeline: scroll(); animation-range: 0 60svh; }
    blockquote p { animation: up 1ms linear both; animation-timeline: view(); animation-range: entry 5% cover 44%; }
  }
}

/* 平板上三列还在，列窄了，字就连着排，不按标点断 */
@media (min-width: 720px) and (max-width: 1100px) {
  .parts li { padding-right: 8px; }
  .parts p { font-size: 15.3px; }
}
@media (min-width: 720px) and (max-width: 960px) {
  .parts li { padding-right: 14px; }
  .parts p { text-wrap: pretty; }
  .parts p :deep(.ph) { display: inline; }
  .parts .sight { display: none; }
}
@media (max-width: 960px) {
  .two { grid-template-columns: 1fr; }
  /* 右边是山，字别写到山上去 */
  .intro p { max-width: 30em; }
  .note { margin-bottom: 36px; }
}
@media (max-width: 719px) {
  .parts ol { grid-template-columns: 1fr; margin-top: 36px; border-bottom: 1px solid var(--rule-2); }
  .parts li, .parts li:last-child { border: 0; border-top: 1px solid var(--rule-2); padding: 28px 0 30px; }
  .parts li a { min-height: 0; column-gap: 24px; }
  .parts .sight { width: clamp(118px, 36vw, 150px); margin: 12px -4px 3px 0; }
  .parts h3 { font-size: 25px; }
}
@media (max-width: 767px) {
  /* 山顶落在标题下面：--c 是标题底边，山顶在画布高的 46% 处 */
  .hero { --f: clamp(42px, min(13vw, 7 * var(--vh)), 60px); --h: clamp(568px, 100 * var(--vh), 900px); --c: calc(var(--vp-nav-height) + 62px + var(--f) * 6.6); }
  .mountain { width: 1120px; left: calc(40% - 470px); top: auto; bottom: 0; height: calc((100% - var(--c)) / 0.54); }
  .mountain :deep(.lines) { mask-image: linear-gradient(#000 62%, transparent 90%); }
  .mountain :deep(.pagoda svg) { opacity: 0.6; }
  .moon { --sink: 0.3; left: 17%; top: 47%; animation-range: 0 33svh; }
  .lead { position: static; padding: calc(var(--vp-nav-height) + 34px) var(--edge) 0; }
  .sub { margin-right: 26px; font-size: calc(15px / var(--tz)); line-height: 2.1; letter-spacing: 0.12em; }
  .act { position: absolute; left: var(--edge); bottom: 104px; margin: 0; padding: 0; flex-direction: row; align-items: center; gap: clamp(14px, 6vw, 28px); font-size: calc(16.5px / var(--tz)); letter-spacing: 0.1em; }
  .act a { writing-mode: horizontal-tb; }
  /* 标题下面、山顶右边那块空着的天 */
  .rouse { left: auto; right: calc(var(--edge) - 4px); top: calc(var(--c) - 42px); bottom: auto; }
  .rouse button { writing-mode: vertical-rl; gap: 6px; padding: 12px 8px 12px 9px; font-size: 14px; line-height: 23px; }
  .rouse svg { width: 22px; height: 22px; margin: 0; }
  /* 矮屏上没有这块天，塔也会被按钮压住，都不放 */
  @media (max-height: 719px) { .rouse, .mountain :deep(.pagoda) { display: none; } }
  .btn { padding: 15px clamp(14px, 5.6vw, 22px) 15px clamp(16px, 6.1vw, 24px); }
  .txt { padding: 15px 0; }
  /* 折叠屏的外屏：两个按钮挤一挤，不折行 */
  @media (max-width: 310px) { .btn, .txt { font-size: 15px; letter-spacing: 0; white-space: nowrap; } .btn { padding-inline: 14px; } }
  .intro p, .note { font-size: 16.5px; }
  /* 手机上月亮和屏幕差不多宽，直径是 16.5 个字 */
  .voice { --q: 5.6vw; --d: calc(var(--q) * 16.5); }
  blockquote p { padding: calc(var(--q) * 1.45) calc(var(--q) * 6.15) 0; }
  .kinds div { grid-template-columns: 82px 1fr; }
  /* 小屏手机：省出一个字的地方，标点不落到行首 */
  @media (max-width: 359px) { .parts p { font-size: 15px; } }
  @media (max-width: 340px) { .kinds div { grid-template-columns: 74px 1fr; } .kinds dd { font-size: 15px; } }
}
</style>
