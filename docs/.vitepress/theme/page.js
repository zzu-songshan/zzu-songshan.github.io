import { withBase } from 'vitepress'

// 组件里的站内链接补上 .html，新标签页打开或刷新时，任何静态服务器都能找到页面
export function page(link) {
  const [path, hash] = link.split('#')
  const file = path.endsWith('/') ? path : `${path}.html`
  return withBase(file) + (hash ? `#${hash}` : '')
}
