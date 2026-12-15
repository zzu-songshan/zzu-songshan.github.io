<script setup>
import { withBase } from 'vitepress'
import { page } from '../page.js'
import Landscape from './Landscape.vue'

// 全站就三样东西
const parts = [
  { n: '一', t: '一页看懂', d: '2026 年谁能报、考什么、什么时候考，入班以后学籍和保研怎么算。每一条都附了学校原文。', l: '/guide/', go: '先看这页' },
  { n: '二', t: '原始资料', d: '历年简章和录取公示的原网页，加上一位 2025 级交流生的全套备考笔记：数学计划、机试笔记、C++ 代码，直接下载。', l: '/files/', go: '进资料库' },
  { n: '三', t: '学长学姐的心得', d: '为什么值得报，绿色通道怎么进，笔试、机试和面试是什么感觉，来了以后过得怎么样。', l: '/stories/', go: '读心得' }
]
const kinds = [
  ['official', '官方', '简章、公示和政策文件里写明的，附年份和链接。'],
  ['story', '亲历', '学长学姐自己的经历和记忆，只代表那一届。'],
  ['advice', '建议', '整理者给的备考办法，可以按自己的情况改。'],
  ['verify', '待核实', '材料没写清，或者两份材料对不上，需要你去问。']
]
</script>

<template>
  <div class="home">
    <Landscape>
      <div class="lead">
        <h1>大一这年，<br>考进嵩山班。</h1>
        <p class="sub">写给河南省内高校的大一同学。规定直接看学校原文，经验听学长学姐讲。</p>
        <p class="act"><a class="btn" :href="page('/guide/')">一页看懂</a><a class="txt" :href="page('/stories/')">读学长学姐的心得</a></p>
      </div>
    </Landscape>

    <section class="wrap intro">
      <h2>山脚下，一层是一届人</h2>
      <p>郑州大学嵩山实验班，每年夏天从大一里选人。每层的厚度就是当年选进来的人数，越新越靠上。蓝色两层来自省内其他高校。</p>
    </section>
    <Strata />

    <section class="wrap parts">
      <h2>这里有三样东西</h2>
      <ol>
        <li v-for="x in parts" :key="x.n">
          <a :href="page(x.l)">
            <span class="n">{{ x.n }}</span>
            <h3>{{ x.t }}</h3>
            <p>{{ x.d }}</p>
            <span class="go">{{ x.go }}<i aria-hidden="true">→</i></span>
          </a>
        </li>
      </ol>
    </section>

    <section class="wrap">
      <h2>从现在到七月，一步一步上去</h2>
      <p class="note">2026 年选拔已经结束。2027 年简章还没发布，记得看<a href="https://www5.zzu.edu.cn/jwc/index/tzgg.htm" target="_blank" rel="noreferrer">郑大教务部通知</a>。</p>
      <Season />
    </section>


    <section class="voice">
      <div class="art" :style="{ '--night': `url(${withBase('/art/scroll-night-6400.webp')})` }" aria-hidden="true">
        <img :src="withBase('/art/scroll-6400.webp')" width="6400" height="485" alt="" loading="lazy" decoding="async">
      </div>
      <blockquote>
        <p>如果你在纠结要不要报名，<br>那就报吧。</p>
        <footer>2024 级交流生，<a :href="page('/stories/2025-exchange')">读完整的心得</a></footer>
      </blockquote>
    </section>

    <section class="wrap two">
      <div>
        <h2>每句话都标了来路</h2>
        <dl class="kinds"><div v-for="k in kinds" :key="k[0]"><dt><span :class="['tag', 'tag-' + k[0]]">{{ k[1] }}</span></dt><dd>{{ k[2] }}</dd></div></dl>
      </div>
    </section>

    <p class="wrap legal">学生自发整理，非郑州大学官方网站。内容核对至 2026 年 12 月 14 日，报名条件、时间和名额以当年简章为准。</p>
  </div>
</template>

<style scoped>
.home { overflow-x: clip; }
.wrap { max-width: 1200px; margin: 0 auto; padding: 0 32px; }
h1, h2, h3, blockquote p { font-family: var(--display); font-weight: 900; }
a { text-underline-offset: 5px; text-decoration-thickness: 1px; }

.lead { max-width: 1200px; margin: 0 auto; padding: calc(var(--vp-nav-height) + clamp(36px, 9svh, 96px)) 32px 21vw; }
h1 { font-size: clamp(44px, 7vw, 104px); line-height: 1.2; letter-spacing: -0.01em; margin: 0 0 0 -0.04em; color: #10262f; transition: color 0.8s; }
.sub { margin: 24px 0 0; max-width: 23em; font-size: clamp(16.5px, 1.35vw, 20px); line-height: 1.8; color: #2d4a54; transition: color 0.8s; }
.dark h1 { color: #f1f4ee; } .dark .sub { color: #c2d0d2; }
.act { margin: 32px 0 0; display: flex; flex-wrap: wrap; gap: 14px 28px; align-items: center; }
.btn { background: #1b5a9b; color: #fff; padding: 13px 30px; border-radius: 8px; font-weight: 600; font-size: 17px; line-height: 1.5; transition: background-color 0.2s; }
.btn:hover { background: #134678; }
.txt { color: #134678; font-weight: 600; font-size: 17px; text-decoration: underline; } .dark .txt { color: #a3c8f4; }

h2 { font-size: clamp(28px, 3.1vw, 42px); line-height: 1.35; margin: 0; text-wrap: balance; }
.intro { padding-top: clamp(40px, 6vw, 88px); padding-bottom: 30px; }
.intro p, .note { margin: 14px 0 0; font-size: 17px; line-height: 1.85; color: var(--vp-c-text-2); max-width: 40em; }
.parts, .parts + .wrap { padding-top: clamp(72px, 10vw, 144px); }
.note { margin-bottom: 20px; }
.note a, .two a { color: var(--vp-c-brand-1); font-weight: 500; text-decoration: underline; }
.note a:hover, .two a:hover { color: var(--vp-c-brand-2); }

.parts ol { list-style: none; margin: 40px 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 0 48px; }
.parts li { border-top: 1px solid var(--vp-c-text-1); }
.parts li a { display: flex; flex-direction: column; height: 100%; padding: 22px 0 8px; color: inherit; text-decoration: none; }
.parts .n { font-family: var(--display); font-weight: 900; font-size: 56px; line-height: 1; color: var(--jade); opacity: 0.85; transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1); transform-origin: left bottom; }
.parts h3 { font-size: 26px; line-height: 1.4; margin: 22px 0 10px; }
.parts p { margin: 0 0 22px; font-size: 16px; line-height: 1.9; color: var(--vp-c-text-2); flex: 1; }
.parts .go { color: var(--vp-c-brand-1); font-weight: 600; font-size: 16px; }
.parts .go i { display: inline-block; font-style: normal; margin-left: 8px; transition: transform 0.25s; }
.parts li a:hover .n { transform: scale(1.08); }
.parts li a:hover .go i { transform: translateX(5px); }

.voice { position: relative; margin-top: clamp(72px, 10vw, 144px); padding: 24px 32px clamp(256px, 29.5vw, 436px); text-align: center; overflow: hidden; }
.voice .art { position: absolute; bottom: 0; left: 0; height: clamp(250px, 29vw, 430px); aspect-ratio: 6400 / 485; mask-image: linear-gradient(#000 66%, transparent 98%); }
.voice img { max-width: none; }
blockquote { position: relative; margin: 0; }
blockquote p { font-size: clamp(30px, 4.6vw, 64px); line-height: 1.4; margin: 0; }
blockquote footer { margin-top: 18px; font-size: 16px; color: var(--vp-c-text-2); }
blockquote a { color: var(--vp-c-brand-1); font-weight: 500; text-decoration: underline; }
@keyframes unroll { from { transform: translateX(-12%); } to { transform: translateX(-32%); } }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .voice .art { animation: unroll linear both; animation-timeline: view(); }
} }

.two { padding-top: clamp(56px, 7vw, 104px); }
.two .kinds { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 56px; max-width: 920px; }
.two h2 { font-size: clamp(24px, 2.2vw, 30px); margin-bottom: 16px; }
.two p { font-size: 16px; line-height: 1.9; margin: 0 0 12px; color: var(--vp-c-text-2); }
.kinds { margin: 0; }
.kinds div { display: grid; grid-template-columns: 78px 1fr; align-items: baseline; padding: 7px 0; }
.kinds dd { margin: 0; font-size: 16px; line-height: 1.75; color: var(--vp-c-text-2); }
.legal { padding-top: 72px; padding-bottom: 48px; font-size: 14px; color: var(--vp-c-text-3); line-height: 1.8; }

@media (max-width: 960px) {
  .wrap, .lead { padding-left: 24px; padding-right: 24px; }
  .lead { padding-bottom: 330px; }
  .parts ol { grid-template-columns: 1fr; gap: 28px; margin-top: 28px; }
  .parts h3 { margin-top: 14px; }
  .parts .n { font-size: 44px; }
  .two .kinds { grid-template-columns: 1fr; }
  .intro p, .note { font-size: 16px; }
  .note { margin-bottom: 32px; }
}
</style>
