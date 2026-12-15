import { defineConfig } from 'vitepress'
import container from 'markdown-it-container'
import { copyFileSync, createReadStream, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs'
import { join, normalize, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

// 建好 GitHub 仓库以后填上，例如 'https://github.com/你的用户名/songshan-guide'
// 填了以后，导航栏右上角会出现 GitHub 图标，资料库页面会多一个“在 GitHub 上看全部文件”
const REPO = 'https://github.com/zzu-songshan/zzu-songshan.github.io'

// 工程根目录下的“资料”文件夹：GitHub 上直接能看，构建时复制进网站，下载卡片指向这里
const BASE = process.env.SITE_BASE || '/'
const FILES = fileURLToPath(new URL('../../资料', import.meta.url))
const FILES_INDEX = {}
;(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (name !== 'README.md') FILES_INDEX[relative(FILES, p).split(sep).join('/')] = statSync(p).size
  }
})(FILES)

// 本地预览时直接从“资料”文件夹读文件
const serveFiles = {
  name: 'serve-files',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = decodeURIComponent((req.url || '').split('?')[0])
      const prefix = BASE + '资料/'
      if (!url.startsWith(prefix)) return next()
      const file = normalize(join(FILES, url.slice(prefix.length)))
      if (!file.startsWith(FILES) || !existsSync(file) || statSync(file).isDirectory()) return next()
      res.setHeader('Content-Length', statSync(file).size)
      createReadStream(file).pipe(res)
    })
  }
}

// 四类内容标签：读者一眼能分清哪些是规定、哪些是个人经历
const KINDS = {
  official: '官方',
  story: '亲历',
  advice: '建议',
  verify: '待核实'
}

function sourceBlocks(md) {
  for (const [name, label] of Object.entries(KINDS)) {
    md.use(container, name, {
      render(tokens, idx) {
        const t = tokens[idx]
        if (t.nesting !== 1) return '</div>\n'
        const note = md.utils.escapeHtml(t.info.trim().slice(name.length).trim())
        return `<div class="src src-${name}"><p class="src-label"><b>${label}</b>${note ? `<span>${note}</span>` : ''}</p>\n`
      }
    })
  }
}

export default defineConfig({
  lang: 'zh-CN',
  title: '嵩山班考入攻略',
  description: '写给河南省内高校大一同学的郑州大学嵩山实验班跨校选拔攻略：能不能报、怎么准备、去了以后怎么样。',
  // 部署到 GitHub Pages 的项目页时，用 SITE_BASE=/仓库名/ 构建
  base: process.env.SITE_BASE || '/',
  head: [
    ['meta', { name: 'theme-color', content: '#CFE1E7' }],
    ['link', { rel: 'icon', type: 'image/png', href: `${process.env.SITE_BASE || '/'}emblem-light.png` }]
  ],
  markdown: { config: sourceBlocks },
  vite: { plugins: [serveFiles] },
  // 构建完把“资料”文件夹原样放进网站
  buildEnd(site) {
    // Node 自带的 cpSync 遇到中文路径会直接退出，这里逐个文件复制
    for (const rel of Object.keys(FILES_INDEX).concat('README.md')) {
      const to = join(site.outDir, '资料', rel)
      mkdirSync(join(to, '..'), { recursive: true })
      if (existsSync(join(FILES, rel))) copyFileSync(join(FILES, rel), to)
    }
  },
  // 切换深浅色时保留过渡，首页的太阳和月亮要靠它
  appearance: { disableTransition: false },
  themeConfig: {
    nav: [
      { text: '速览', link: '/guide/', activeMatch: '^/guide/' },
      { text: '资料库', link: '/files/', activeMatch: '^/files/' },
      { text: '心得', link: '/stories/', activeMatch: '^/stories/' },
      { text: '常见问题', link: '/faq' }
    ],
    sidebar: [
      {
        text: '速览',
        items: [
          { text: '一页看懂', link: '/guide/' },
          { text: '资格自查', link: '/guide/check' }
        ]
      },
      {
        text: '资料库',
        items: [
          { text: '官方文件', link: '/files/' },
          { text: '备考资料', link: '/files/prepare' }
        ]
      },
      {
        text: '心得',
        items: [
          { text: '全部心得', link: '/stories/' },
          { text: '2024 级：那就报吧', link: '/stories/2025-exchange' },
          { text: '2025 级：绿色通道', link: '/stories/2026-green' }
        ]
      },
      {
        text: '其他',
        items: [
          { text: '常见问题', link: '/faq' }
        ]
      }
    ],
    socialLinks: REPO ? [{ icon: 'github', link: REPO }] : [],
    // 资料文件夹里每个文件的大小，下载卡片上显示
    files: FILES_INDEX,
    repo: REPO,
    outline: { level: [2, 3], label: '本页内容' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    darkModeSwitchLabel: '深色模式',
    lightModeSwitchTitle: '切换到浅色',
    darkModeSwitchTitle: '切换到深色',
    sidebarMenuLabel: '目录',
    returnToTopLabel: '回到顶部',
    externalLinkIcon: true,
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
          modal: {
            displayDetails: '显示详情',
            resetButtonTitle: '清空',
            backButtonTitle: '返回',
            noResultsText: '没有找到',
            footer: { selectText: '打开', navigateText: '切换', closeText: '关闭' }
          }
        },
        // 默认分词按空格切，中文搜不到。这里改成单字加双字
        miniSearch: {
          options: {
            tokenize: (text) => {
              const out = []
              for (const run of text.toLowerCase().match(/[\u4e00-\u9fff]+|[a-z0-9+#.]+/g) || []) {
                if (!/[\u4e00-\u9fff]/.test(run)) { out.push(run); continue }
                for (let i = 0; i < run.length; i++) {
                  out.push(run[i])
                  if (i + 1 < run.length) out.push(run.slice(i, i + 2))
                }
              }
              return out
            }
          },
          searchOptions: {
            combineWith: 'AND',
            fuzzy: false,
            prefix: (term) => /^[a-z0-9]/.test(term),
            tokenize: (text) => {
              const out = []
              for (const run of text.toLowerCase().match(/[\u4e00-\u9fff]+|[a-z0-9+#.]+/g) || []) {
                if (!/[\u4e00-\u9fff]/.test(run) || run.length === 1) { out.push(run); continue }
                for (let i = 0; i + 1 < run.length; i++) out.push(run.slice(i, i + 2))
              }
              return out
            }
          }
        }
      }
    }
  }
})
