<script setup>
import { withBase } from 'vitepress'
// 图由 tools/paint.py 画出。三重山分开放，滚动时远近错开；深色模式下日落月升
const ridges = [['far', 947], ['mid', 862], ['near', 555]]
const src = (n, w) => withBase(`/art/${n}-${w}.webp`)
const night = (n) => ({ '--n1': `url(${src(n + '-night', 2880)})`, '--n2': `url(${src(n + '-night', 1440)})` })
</script>

<template>
  <section class="land">
    <div class="night" aria-hidden="true"></div>
    <i class="sun" aria-hidden="true"></i><i class="moon" aria-hidden="true"></i>
    <div v-for="[n, h] in ridges" :key="n" :class="['ridge', n]" aria-hidden="true">
      <picture class="art" :style="night(n)">
        <source media="(max-width: 720px)" :srcset="src(n, 1440)">
        <img :src="src(n, 2880)" width="2880" :height="h" alt="" fetchpriority="high" decoding="async">
      </picture>
    </div>
    <div class="copy"><slot /></div>
  </section>
</template>

<style scoped>
.land {
  position: relative; isolation: isolate; overflow: clip;
  min-height: min(100svh, 1180px); margin-top: calc(-1 * var(--vp-nav-height));
  background: linear-gradient(#cfe1e7, #e6eff0 46%, var(--vp-c-bg) 92%);
}
.night { position: absolute; inset: 0; z-index: -4; opacity: 0; transition: opacity 1.1s ease; background:
  radial-gradient(1.2px 1.2px at 4% 15%, #fff 99%, transparent), radial-gradient(1px 1px at 29% 10%, #dfe9ee 99%, transparent),
  radial-gradient(1.4px 1.4px at 47% 33%, #fff 99%, transparent), radial-gradient(1px 1px at 46% 11%, #cfdde4 99%, transparent),
  radial-gradient(1.2px 1.2px at 55% 29%, #e8f0f2 99%, transparent), radial-gradient(1px 1px at 63% 8%, #fff 99%, transparent),
  radial-gradient(1.5px 1.5px at 84% 13%, #fff 99%, transparent), radial-gradient(1px 1px at 91% 27%, #d5e1e6 99%, transparent),
  radial-gradient(1px 1px at 6% 37%, #d5e1e6 99%, transparent), radial-gradient(1.2px 1.2px at 96% 6%, #fff 99%, transparent),
  linear-gradient(#0a1822, #12262f 50%, var(--vp-c-bg) 92%); }
.dark .night { opacity: 1; }

.sun, .moon { position: absolute; z-index: -3; left: 58%; width: clamp(84px, 10vw, 168px); aspect-ratio: 1; border-radius: 50%; }
/* 先落后升：落下的一直亮着，沉到山后才消失 */
.dark .sun, .moon { transition: translate 1s cubic-bezier(0.5, 0, 0.8, 0.6), opacity 0.2s 0.8s; }
.sun, .dark .moon { transition: translate 1.5s 0.85s cubic-bezier(0.16, 0.8, 0.3, 1), opacity 0.4s 0.85s; }
.sun { top: 17%; background: linear-gradient(#cf4a30, #e07a4e); }
.moon { top: 14%; background: radial-gradient(circle at 38% 36%, #fbf7e8, #e4dfc9 70%); box-shadow: 0 0 90px 20px rgba(240, 235, 210, 0.16); translate: 0 60vh; opacity: 0; }
.dark .sun { translate: 0 60vh; opacity: 0; }
.dark .moon { translate: 0 0; opacity: 1; }

.ridge { position: absolute; bottom: 0; left: 50%; width: max(100%, 1180px); transform: translateX(-50%); z-index: -2; pointer-events: none; }
.art { --night: var(--n1); }
.art img { height: auto; }
.mid { z-index: -1; } .near { z-index: 1; bottom: -2px; }
.copy { z-index: -1; position: relative; }
.land::after { content: ''; position: absolute; inset: auto 0 0; height: 110px; z-index: 2; background: linear-gradient(transparent, var(--vp-c-bg)); pointer-events: none; }

/* 开场：三重山依次从雾里浮出来 */
@keyframes rise { from { opacity: 0; translate: 0 var(--d); } }
.ridge { animation: rise 1.5s cubic-bezier(0.16, 0.8, 0.3, 1) backwards; }
.far { --d: 40px; } .mid { --d: 80px; animation-delay: 0.12s; } .near { --d: 130px; animation-delay: 0.24s; }
.sun { animation: rise 1.8s 0.1s cubic-bezier(0.16, 0.8, 0.3, 1) backwards; --d: 150px; }

/* 滚动时远山走得慢。只在支持滚动时间线的浏览器里生效 */
@keyframes drift { to { transform: translateY(var(--s)); } }
@supports (animation-timeline: scroll()) { @media (prefers-reduced-motion: no-preference) {
  .art, .copy { animation: drift linear both; animation-timeline: scroll(root); animation-range: 0 100vh; }
  .far .art { --s: 190px; } .mid .art { --s: 100px; } .near .art { --s: 0px; } .copy { --s: 240px; }
} }
@media (max-width: 720px) {
  .land { min-height: min(100svh, 860px); }
  .art { --night: var(--n2); }
  .ridge { left: auto; right: -190px; transform: none; width: 1000px; }
  .sun, .moon { left: auto; right: 13%; top: auto; bottom: 37%; }
}
</style>
