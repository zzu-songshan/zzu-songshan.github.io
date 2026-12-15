<script setup>
// 一张下载卡片。f 是“资料”文件夹里的相对路径
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const props = defineProps({ f: { type: String, required: true }, t: String, d: String })
const { theme } = useData()
const file = computed(() => props.f.split('/').pop())
const ext = computed(() => file.value.split('.').pop().toUpperCase())
const name = computed(() => props.t || file.value.replace(/\.[^.]+$/, ''))
const size = computed(() => {
  const b = theme.value.files?.[props.f]
  if (b == null) return ''
  return b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1)} MB`
})
const href = computed(() => withBase('/资料/' + props.f.split('/').map(encodeURIComponent).join('/')))
// 图片和 PDF 在浏览器里直接看，其余的下载
const view = computed(() => /^(PDF|PNG|JPG)$/.test(ext.value))
</script>

<template>
  <a class="dl" :href="href" :download="view ? null : file" :target="view ? '_blank' : null" rel="noreferrer">
    <span class="ext" :class="ext.toLowerCase()">{{ ext }}</span>
    <span class="body"><b>{{ name }}</b><span v-if="d" class="d">{{ d }}</span></span>
    <span class="size">{{ size }}<svg viewBox="0 0 16 16" aria-hidden="true"><path :d="view ? 'M6 3h7v7M13 3 4 12' : 'M8 2v9M4 7l4 4 4-4M3 14h10'" /></svg></span>
  </a>
</template>

<style scoped>
.dl { display: grid; grid-template-columns: 52px 1fr auto; gap: 16px; align-items: center; padding: 14px 18px 14px 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; color: inherit; font-weight: inherit; text-decoration: none; transition: border-color 0.2s, background-color 0.2s; }
.dl:hover { border-color: var(--vp-c-brand-1); background: var(--vp-c-bg-soft); }
.ext { height: 44px; display: grid; place-items: center; border-radius: 8px; font: 600 11px/1 var(--vp-font-family-mono); letter-spacing: 0.04em; color: #1b5a9b; background: color-mix(in srgb, #1b5a9b 11%, transparent); }
.ext.pdf { color: #b5432c; background: color-mix(in srgb, #c8492f 11%, transparent); }
.ext.cpp, .ext.txt { color: #2c7564; background: color-mix(in srgb, #2f8a74 12%, transparent); }
.ext.png, .ext.jpg { color: #8a6418; background: color-mix(in srgb, #b8862a 14%, transparent); }
.dark .ext { color: #9cc4f0; } .dark .ext.pdf { color: #f0a08d; } .dark .ext.cpp, .dark .ext.txt { color: #8fd3bf; } .dark .ext.png, .dark .ext.jpg { color: #e8c682; }
.body { min-width: 0; }
.body b { display: block; font-weight: 600; font-size: 16px; line-height: 1.5; color: var(--vp-c-text-1); }
.d { display: block; margin-top: 2px; font-size: 14px; line-height: 1.65; color: var(--vp-c-text-2); }
.size { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--vp-c-text-3); white-space: nowrap; }
svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; transition: transform 0.2s; }
.dl:hover svg { color: var(--vp-c-brand-1); transform: translateY(1px); }
@media (max-width: 640px) {
  .dl { grid-template-columns: 44px 1fr; gap: 12px; padding: 12px 14px 12px 12px; }
  .ext { height: 40px; }
  .size { grid-column: 2; }
}
</style>
