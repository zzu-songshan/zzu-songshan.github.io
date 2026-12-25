import { computed } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'

// 按侧边栏的顺序，现在走到了第几页。here 是链接，不在侧边栏里就没有；at 从 0 到 1，页尾和两侧的山按它往前走
export function useWalk() {
  const { theme } = useData(), route = useRoute()
  const order = theme.value.sidebar.flatMap((g) => g.items.map((x) => x.link))
  const clean = (p) => p.replace(/index(\.html)?$/, '').replace(/\.html$/, '')
  const i = computed(() => order.findIndex((l) => withBase(l) === clean(route.path)))
  return { here: computed(() => order[i.value]), at: computed(() => Math.max(0, i.value) / (order.length - 1)) }
}
