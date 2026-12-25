---
title: 心得
---

<script setup>
import { page } from '../.vitepress/theme/page.js'
import { Drawn } from '../.vitepress/theme/drawn.js'
import { Ph } from '../.vitepress/theme/phrase.js'
import { cover } from '../.vitepress/theme/ridge.js'
// 按人分组：目前是两位交流生
const people = [
  {
    who: '2024 级交流生', meta: '2025 年入选 · 网络空间安全专业',
    items: [
      { l: '/stories/2025-exchange', t: '如果你在纠结，那就报吧', d: '在班群里看到通知就报了名。笔试、机试、面试各是什么感觉，来了以后老师、城市、科研和竞赛各带来了什么。' }
    ]
  },
  {
    who: '2025 级交流生', meta: '2026 年入选 · 绿色通道',
    items: [
      { l: '/stories/2026-green', t: '我是走绿色通道进来的', d: '初筛交哪三样东西，绿色通道看什么，面试看什么。' }
    ]
  }
]
</script>

# 心得

目前有两位交流生写了心得，每人写自己那一年的事。政策会变，考题会变，当参考看。

<div class="shelf">
  <div v-for="(x, i) in people" :key="x.who" class="person">
    <p class="who"><b>{{ x.who }}</b><span>{{ x.meta }}</span></p>
    <a v-for="y in x.items" :key="y.l" class="tale" :href="page(y.l)">
      <span class="cover"><Drawn viewBox="0 0 3600 2250" preserveAspectRatio="none" :draw="() => cover(i)" /><b>{{ y.t }}</b></span>
      <span class="d"><Ph :t="y.d" /></span>
    </a>
  </div>
</div>
