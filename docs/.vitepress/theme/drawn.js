import { h, onMounted, ref } from 'vue'

// 画线用的 svg，或者 svg 里的一组线。线在构建时就画好写进网页，浏览器里不用再算，
// Vue 接手时也不会照着重写一遍；从别的页面点过来，网页里还没有线，才现画。draw 是 ridge.js、sights.js 里的画法
export const Drawn = {
  props: { tag: { default: 'svg' }, draw: Function },
  setup(props) {
    const el = ref()
    onMounted(() => { if (!el.value.firstChild) el.value.innerHTML = props.draw() })
    return () => h(props.tag, { ref: el, 'aria-hidden': 'true', ...(import.meta.env.SSR && { innerHTML: props.draw() }) })
  }
}
