<script setup>
// 导航栏里的郑州大学校徽。照校徽寓意入场：外圈转着落定，“人”字像山峰一样升起，“Z”像半山腰的云从左边扫过。
// 每次打开网站播一次，鼠标移上去再播一次；系统开了“减少动态效果”就不播。
import { ref } from 'vue'
import ring from './emblem/ring.png'
import peak from './emblem/peak.png'
import cloud from './emblem/cloud.png'

const run = ref(0)
let last = 0
function replay() {
  const now = Date.now()
  if (now - last < 1600) return
  last = now
  run.value++
}
</script>

<template>
  <span class="emb" role="img" aria-label="郑州大学校徽" @mouseenter="replay">
    <span :key="run" class="emb-in">
      <i class="disc" />
      <i class="ring" :style="{ '--m': `url(${ring})` }" />
      <i class="peak" :style="{ '--m': `url(${peak})` }" />
      <i class="cloud" :style="{ '--m': `url(${cloud})` }" />
    </span>
  </span>
</template>

<style scoped>
.emb {
  --emb-red: #691719;
  --emb-green: #263b3a;
  position: relative;
  flex: none;
  width: 30px;
  height: 30px;
  margin-right: 11px;
}
.dark .emb { --emb-red: #fff; --emb-green: #fff; }
.emb-in, .emb i { position: absolute; inset: 0; }
.emb i {
  -webkit-mask: var(--m) center / contain no-repeat;
  mask: var(--m) center / contain no-repeat;
}
.disc { inset: 1px; background: #fff; border-radius: 50%; -webkit-mask: none; mask: none; }
.dark .disc { display: none; }
.ring { background: var(--emb-green); animation: emb-ring 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.disc { animation: emb-fade 0.6s ease-out both; }
.peak { background: var(--emb-red); animation: emb-peak 0.7s cubic-bezier(0.25, 0.9, 0.3, 1) 0.35s both; }
.cloud { background: var(--emb-green); animation: emb-cloud 0.6s cubic-bezier(0.3, 0.8, 0.3, 1) 0.85s both; }

@keyframes emb-fade { from { opacity: 0; transform: scale(0.7); } }
@keyframes emb-ring { from { opacity: 0; transform: rotate(-150deg) scale(0.7); } }
@keyframes emb-peak { from { clip-path: inset(100% 0 0 0); transform: translateY(14%); } to { clip-path: inset(0); } }
@keyframes emb-cloud { from { clip-path: inset(0 100% 0 0); transform: translateX(-12%); } to { clip-path: inset(0); } }

@media (prefers-reduced-motion: reduce) {
  .emb i { animation: none; }
}
/* Windows 高对比度模式会抹掉底色，校徽正是拿底色画的：留着，换成系统的字色 */
@media (forced-colors: active) {
  .emb, .dark .emb { --emb-red: CanvasText; --emb-green: CanvasText; }
  .emb i { forced-color-adjust: none; }
  .disc { display: none; }
}
</style>
