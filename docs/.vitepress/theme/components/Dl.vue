<script setup>
// 一份文件一行。f 是“资料”文件夹里的相对路径
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { Ph } from '../phrase.js'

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
    <span class="body"><b><Ph :t="name" /></b><span v-if="d" class="d"><Ph :t="d" /></span></span>
    <span class="size">{{ size }}<svg viewBox="0 0 16 16" aria-hidden="true"><path :d="view ? 'M6 3h7v7M13 3 4 12' : 'M8 2v9M4 7l4 4 4-4M3 14h10'" /></svg></span>
  </a>
</template>

<style scoped>
.dl { display: grid; grid-template-columns: 58px 1fr auto; align-items: baseline; padding: 17px 0 18px; border-bottom: 1px solid var(--rule); color: inherit; font-weight: 400; text-decoration: none; }
.ext { font: 12px/1 var(--hei); letter-spacing: 0.08em; color: var(--ink-3); }
.body { min-width: 0; padding-right: 20px; }
.body b { font-weight: 400; font-size: 17px; line-height: 1.7; color: var(--ink); background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat; transition: background-size 0.5s cubic-bezier(0.2, 0.7, 0.2, 1), color 0.2s; }
@media (hover: hover) { .dl:hover b { color: var(--qing); background-size: 100% 1px; } }
.d { display: block; margin-top: 3px; font: 14px/1.8 var(--hei); letter-spacing: var(--air); color: var(--ink-3); text-wrap: pretty; }
.size { display: flex; align-items: center; gap: 10px; font: 13px/1 var(--hei); font-variant-numeric: tabular-nums; color: var(--ink-3); white-space: nowrap; }
svg { width: 15px; height: 15px; fill: none; stroke: currentColor; stroke-width: 1.2; stroke-linecap: round; stroke-linejoin: round; transition: transform 0.3s; }
@media (hover: hover) {
  .dl:hover svg { color: var(--qing); transform: translateY(2px); }
  .dl[target]:hover svg { transform: translate(2px, -2px); }
}
/* 小份的：代码和提示词 */
.mini .dl { grid-template-columns: 42px 1fr auto; padding: 9px 0; }
.mini .body b { font: 14.5px/1.7 var(--hei); overflow-wrap: anywhere; }
.mini .ext { font-size: 11px; }
@media (max-width: 640px) {
  .dl { grid-template-columns: calc(50px * var(--tz)) 1fr auto; padding: 15px 0 16px; }
  .body { display: contents; }
  .body b { font-size: 16.5px; padding-right: 12px; }
  .d { grid-column: 2 / -1; }
  .size { grid-area: 1 / 3; }
  .size { font-size: 12.5px; gap: 6px; }
}
</style>
