<script setup>
import { computed, nextTick, watch } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'

// 内页顶部的长卷。全站是同一幅画，每页露出其中一段；翻页时画卷跟着展开
const { theme, frontmatter } = useData()
const route = useRoute()
const order = theme.value.sidebar.flatMap((g) => g.items.map((x) => x.link))
const clean = (p) => p.replace(/index(\.html)?$/, '').replace(/\.html$/, '')
const at = computed(() => {
  const i = order.findIndex((l) => withBase(l) === clean(route.path))
  return i < 0 ? 0.5 : i / (order.length - 1)
})
const home = computed(() => frontmatter.value.layout === 'page')

watch(() => route.path, async () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  await nextTick()
  document.querySelector('.VPDoc .content-container')?.animate(
    [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
    { duration: 520, easing: 'cubic-bezier(.2,.7,.3,1)' }
  )
}, { flush: 'post' })
</script>

<template>
  <div v-show="!home" class="band" aria-hidden="true">
    <div class="art" :style="{ '--p': at, '--night': `url(${withBase('/art/scroll-night-6400.webp')})` }">
      <img :src="withBase('/art/scroll-6400.webp')" width="6400" height="485" alt="" decoding="async">
    </div>
  </div>
</template>

<style scoped>
.band {
  position: absolute; inset: 0 0 auto; height: 300px; z-index: -1; overflow: hidden; pointer-events: none; container-type: inline-size;
  background: linear-gradient(color-mix(in srgb, #cfe1e7 70%, var(--vp-c-bg)), var(--vp-c-bg) 88%); transition: background-color 0.6s;
}
.band { mask-image: linear-gradient(#000 78%, transparent); }
@media (min-width: 960px) {
  /* 左侧是目录，画从目录右边慢慢显出来 */
  .band { --edge: max(272px, calc((100vw - 1440px) / 2 + 272px)); mask-image: linear-gradient(#000 78%, transparent), linear-gradient(90deg, transparent var(--edge), #000 calc(var(--edge) + 300px)); mask-composite: intersect; }
}
.dark .band { background: linear-gradient(#0d1d27, var(--vp-c-bg) 88%); }
.art { position: absolute; bottom: 22px; left: 0; height: 262px; aspect-ratio: 6400 / 485; transform: translateX(calc(var(--p) * (100cqw - 100%))); transition: transform 1.5s cubic-bezier(0.22, 0.8, 0.24, 1); }
img { max-width: none; }
/* 导航文字压在山上，顶部罩一层薄雾保证看得清 */
.band::after { content: ''; position: absolute; inset: 0 0 auto; height: 120px; background: linear-gradient(color-mix(in srgb, var(--vp-c-bg) 78%, transparent) 40%, transparent); }
@media (max-width: 959px) { .band { height: 236px; } .art { height: 190px; } }
</style>
