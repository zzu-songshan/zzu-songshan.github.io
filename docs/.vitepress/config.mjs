import { defineConfig } from 'vitepress'
import container from 'markdown-it-container'
import { copyFileSync, createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join, normalize, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { phrases } from './theme/phrase.js'
import { render } from './search/build.mjs'

// 导航栏右上角那个 GitHub 图标指向这里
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

// 字体文件里只有 tools/font.py 跑的时候全站用到的字。这里查一遍现在用了哪些字，
// 有没收进去的，就从 npm 包里找到包含它的那一片补在后面，所以加内容不用管字体
const HERE = fileURLToPath(new URL('.', import.meta.url))
const SONG_PKG = fileURLToPath(new URL('../../node_modules/@fontsource/noto-serif-sc/', import.meta.url))
function usedChars() {
  const files = [join(HERE, 'config.mjs')]
  ;(function walk(dir) {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name)
      if (e.isDirectory()) { if (!['dist', 'cache', 'public'].includes(e.name)) walk(p) }
      else if (['.md', '.vue', '.js'].includes(extname(e.name))) files.push(p)
    }
  })(join(HERE, '..'))
  // 注释里的字不会显示出来，不算；箭头用黑体显示，不用补
  // 粗体单算：正文里只有小标题、加粗的字和表格第一格是粗的；组件的样式里没写 600，就没有粗体
  const texts = files.map((f) => {
    const all = readFileSync(f, 'utf8')
    if (f.endsWith('.md')) return [all, all.match(/<script[\s\S]*?<\/script>|^###.*|\*\*.+?\*\*|^\|[^|\n]*/gm)?.join('')]
    const s = all.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|(^|\s)\/\/.*$/gm, '')
    return [s, f.endsWith('.vue') && !s.includes(' 600') ? '' : s]
  })
  return [0, 1].map((k) => new Set(texts.map((t) => t[k]).join('').replace(/[\s→]/g, '')))
}
function extraFonts() {
  const used = usedChars(), out = []
  for (const [k, w] of [400, 600].entries()) {
    const have = new Set(readFileSync(join(HERE, `theme/fonts/song-${w}.txt`), 'utf8'))
    const miss = [...used[k]].filter((c) => !have.has(c)).map((c) => c.codePointAt(0))
    if (!miss.length) continue
    const css = readFileSync(join(SONG_PKG, `${w}.css`), 'utf8')
    for (const [, file, ranges] of css.matchAll(/url\(\.\/(files\/[^)]+\.woff2)\)[^;]*;\s*unicode-range:\s*([^;]+);/g)) {
      const spans = ranges.split(',').map((r) => r.trim().slice(2).split('-').map((x) => parseInt(x, 16)))
      const hit = miss.filter((c) => spans.some(([a, b = a]) => c >= a && c <= b))
      if (hit.length) out.push(`@font-face{font-family:'Song Extra';font-weight:${w};font-display:swap;src:url('${relative(join(HERE, 'theme/fonts'), join(SONG_PKG, file)).split(sep).join('/')}') format('woff2');unicode-range:${hit.map((c) => 'U+' + c.toString(16)).join(',')}}`)
    }
  }
  return out.join('\n')
}
const songFont = {
  name: 'song-font',
  enforce: 'pre',
  transform(code, id) {
    if (id.replace(/\\/g, '/').split('?')[0].endsWith('/theme/fonts/song.css')) return { code: code + '\n' + extraFonts(), map: null }
  }
}

// VitePress 启动时会把网页的语言和文字方向（lang、dir）原样再写一遍，浏览器一见到它们被写，
// 就把整页样式重算一次，手机上要零点几秒。改成没变就不写
const sameLang = {
  name: 'same-lang',
  transform(code, id) {
    if (id.replace(/\\/g, '/').includes('vitepress/dist/client/app/index.js')) return { code: code.replace(/document\.documentElement\.(lang|dir) = /g, 'if (document.documentElement.$1 !== $1.value) $&'), map: null }
  }
}

// 让读者总能回到刚才读到的地方。VitePress 有几处没照顾到，在它的源码上补几句：
//   一、刷新、从外站退回来、手机把网页收走后重新打开，浏览器会停回原处，它启动时又滚到最顶上（网址带 # 的滚到那一节）
//   二、在本页里跳到另一节，没记下原来读到哪儿，一退回就到了最顶上
//   三、打开搜索框时多加一条历史记录，让手机的返回键能关掉它，可也没记下位置；用别的办法关掉，要多按一次返回才走得了
//   四、信号断了一下没取全，它会说网页不存在，网好了也停在那儿。改成点链接时断的，把那一页整个重新打开；
//      刚打开网页时断的，正文已经在了，就留着它，链接照普通的走
const PLACE = {
  'app/router.js': [
    // 刚打开网页时，位置听浏览器和读者的，网慢时先往下读了也不拉回顶上。只有网址带 # 的，才由它对准那一节
    [/async function loadPage\(.*\{/, '$&\nconst first = inBrowser && !route.component'],
    ['if (targetLoc.hash && !scrollPosition)', "if (first && (!targetLoc.hash || window.early?.moved || /reload|back/.test(performance.getEntriesByType('navigation')[0]?.type))) return\n$&"],
    ['href !== normalizeHref(location.href)', "(history.state === 'search' || $&)"],
    ['hash !== currentUrl.hash', "(history.state === 'search' || $&)"],
    ['e.state === null', "$& || e.state === 'search'"],
    ["history.replaceState({ scrollPosition: window.scrollY }, '');", ''],
    // 重新打开时网址已经换成新的了，先加个问号和它不一样，不然带 # 的只会在本页里跳
    [/catch \(e\) \{ \}\s*\}/, `$&
if (inBrowser && latestPendingPath === pendingPath && !/Page not found/.test(err.message)) {
  if (!route.component) return new Promise(() => { plain = true })
  history.replaceState({}, '', '?')
  return location.replace(href)
}`],
    ['e.defaultPrevented ||', 'plain || $&'],
    [/history\.pushState\(\{\}, '', href\)/g, 'leave(href)'],
    // 离开前记下读到哪儿。搜索框加的那条记录用不着了，直接换成新网址
    ['export function createRouter', `let plain = false
const leave = (href) => {
  if (history.state === 'search') return history.replaceState({}, '', href)
  history.replaceState({ scrollPosition: scrollY }, '')
  history.pushState({}, '', href)
}
$&`]
  ],
  // 搜索没下来的时候怎么办，写在 theme/again.js 里
  'theme-default/components/VPNavBarSearch.vue': [
    ['import VPNavBarSearchButton', "import { again, reopened } from '@theme/again.js'\n$&"],
    ["import('./VPLocalSearchBox.vue')", '$&.catch((e) => { showSearch.value = false; return again(e) })'],
    ['const showSearch = ref(false)', '$&\nonMounted(() => { showSearch.value = reopened() })']
  ],
  'theme-default/components/VPLocalSearchBox.vue': [
    ["import localSearchIndex", "import { again } from '@theme/again.js'\nimport { shrink } from '@theme/grow.js'\n$&"],
    ['searchIndexData.value[localeIndex.value]?.()', '$&.catch(again)'],
    ["window.history.pushState(null, '', null)", "history.replaceState({ scrollPosition: scrollY }, ''), history.pushState('search', '')"],
    // 关掉时留一张影子缩回按钮里。没点结果就关掉的，把加的那条记录退掉。页面没变，不用惊动别处
    [/onBeforeUnmount\(\(\) => \{/, `$&
  shrink(el.value)
  setTimeout(() => {
    if (history.state !== 'search') return
    addEventListener('popstate', (e) => e.stopImmediatePropagation(), { once: true, capture: true })
    history.back()
  })`]
  ]
}
// 网慢时字先出来，脚本后到，这中间点搜索、菜单本来没反应。先记下最后点的那一下，脚本到了补上（theme/index.js）；
// 又往下滚了，或者点了别处，就不算了。填过表单也记一笔（Eligibility.vue）。
// 网址带 # 的，浏览器也要等脚本到了才滚，读者先看见的是页顶。字一齐就对准那一节，和框架后来对的是同一处。
// 读者自己动过的就不再对了：浏览器认网址里的 #，先拿下来，打开完了再放回去
const EARLY = `(() => {
  let b
  const on = (e) => {
    if (e.type === 'input') return (window.early.typed = true)
    if (b) b.removeAttribute('data-wait')
    b = e.type === 'click' && e.target.closest('.VPNav button, .VPLocalNav button, .dock button')
    if (b) b.setAttribute('data-wait', '')
  }
  const all = (how) => ['click', 'scroll', 'input'].forEach((k) => window[how + 'EventListener'](k, on, true))
  all('add')
  window.early = { done() { all('remove'); if (b && b.isConnected) { b.removeAttribute('data-wait'); b.click() } } }
  const moved = () => {
    const url = location.href, bare = url.split('#')[0]
    window.early.moved = true
    if (url === bare || document.readyState === 'complete') return
    history.replaceState(history.state, '', bare)
    addEventListener('load', () => setTimeout(() => { if (location.href === bare) history.replaceState(history.state, '', url) }, 200))
  }
  ;['touchmove', 'wheel', 'keydown'].forEach((k) => addEventListener(k, moved, { once: true, passive: true, capture: true }))
  document.addEventListener('readystatechange', () => {
    let el
    try { el = document.getElementById(decodeURIComponent(location.hash).slice(1)) } catch (e) {}
    const how = performance.getEntriesByType('navigation')[0]
    if (el && !scrollY && !/reload|back/.test(how && how.type)) scrollTo(0, el.getBoundingClientRect().top - 134 + parseInt(getComputedStyle(el).paddingTop))
  }, { once: true })
})()`

// 苹果的手机、平板和电脑换一套液体玻璃的样子（theme/glass.css）。装着 Chrome 的，玻璃还能把后面的画面弯过去。
// 别的电脑上想看，在网址后面加 ?glass，关掉这个标签页之前都算数；?glass=0 换回来
const LOOK = `(() => {
  const n = navigator, ask = /[?&]glass(=0)?(?=&|$)/.exec(location.search)
  let on = /iP(hone|ad|od)|Macintosh/.test(n.userAgent)
  const set = document.documentElement.dataset
  try {
    if (ask) sessionStorage.setItem('glass', ask[1] ? '0' : '1')
    const said = sessionStorage.getItem('glass')
    if (said) on = said === '1'
    if (said && on) set.ask = ''
  } catch (e) {}
  if (on) set.glass = n.userAgentData && n.userAgentData.brands.some((b) => b.brand === 'Chromium') ? 'lens' : 'soft'
})()`

const samePlace = {
  name: 'same-place',
  enforce: 'pre',
  transform(code, id) {
    const file = Object.keys(PLACE).find((f) => id.replace(/\\/g, '/').endsWith('vitepress/dist/client/' + f))
    if (!file) return
    // 升级 VitePress 以后源码可能变了，哪句没对上就说一声
    const patch = (s, [from, to]) => {
      if (s.replace(from, '') === s) this.warn(`VitePress 换了写法，PLACE 里这一条对不上了：${from}`)
      return s.replace(from, to)
    }
    return { code: PLACE[file].reduce(patch, code), map: null }
  }
}

// 框架里写死的几处英文，页面上看不见，读屏软件会念出来，换成中文；搜不到时那句话的引号也换成中文的
const LABELS = [
  [/Main Navigation/, '主导航'], [/Sidebar Navigation/, '目录'], [/mobile navigation/, '菜单'], [/extra navigation/, '更多'],
  [/>Pager</, '>上一篇和下一篇<'], [/ "(<strong>{{ filterText }}<\/strong\s*>)"/, '“$1”']
]
const zhLabels = {
  name: 'zh-labels',
  enforce: 'pre',
  transform(code, id) {
    if (!/vitepress\/dist\/client\/theme-default\/components\/\w+\.vue$/.test(id.replace(/\\/g, '/'))) return
    const zh = LABELS.reduce((s, [en, to]) => s.replace(en, to), code)
    if (zh !== code) return { code: zh, map: null }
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

// 按词断行：词和词之间留一个口子。分词会把“字符串”拆成“字符”和“串”，所以单个的字不放在行首，除了“和、再、就”这些
const words = new Intl.Segmenter('zh', { granularity: 'word' })
const HAN = '[\\u4e00-\\u9fff]'
const tight = new RegExp(`(?<!${HAN})\\0|\\0(?!${HAN})|(?<=(?:^|\\0)${HAN})\\0|\\0(?=[^和或与并先再就都要能会最转](?:\\0|$))`, 'g')
const byWord = (s) => [...words.segment(s)].map((w) => w.segment).join('\0').replace(tight, '').split('\0')
// 一段话的最后一个词，连着后面的标点。只有一个字的，带上前面那个词
const tail = (s) => {
  let end = ''
  for (const w of [...words.segment(s)].reverse()) {
    end = w.segment + end
    if (end.match(/[\p{L}\p{N}]/gu)?.length > 1) break
  }
  return end
}

// 排版上的五处照顾，只加标记，不动文字
function tidy(md) {
  // 长的函数名在窄手机上放不下，只许从括号前面断开
  const code = md.renderer.rules.code_inline
  md.renderer.rules.code_inline = (...a) => code(...a).replace(/(\w{8})\(/g, '$1<wbr>(')
  md.core.ruler.push('tidy', ({ tokens, Token }) => {
    // 短链接、短代码不从中间断开
    for (const { children } of tokens) children?.forEach((t, k) => {
      const [s, end] = children.slice(k + 1, k + 3)
      if (t.type === 'code_inline' && t.content.length <= 10) t.attrJoin('class', 'nb')
      // “**小标题。** 正文”中间的空格是给 Markdown 看的，句号后面本来就有空，不用再空一格
      if (t.type === 'strong_close' && s?.type === 'text' && /[。？！：；，]$/.test(children[k - 1].content)) s.content = s.content.trimStart()
      if (t.type === 'link_open' && s?.type === 'text' && s.content.length <= 10 && end?.type === 'link_close') t.attrJoin('class', 'nb')
      // 标题旁边那个 # 链接，框架给的说明是英文的
      if (t.attrGet('class') === 'header-anchor') t.attrSet('aria-label', t.attrGet('aria-label').replace(/<[^>]+>/g, '').replace(/^Permalink to "(.*)"$/, '链接到“$1”'))
    })
    // 大标题下面那段引言、单独引出来的一句话和表格里的文字，按标点切成小块，表头在括号前面断开。夹在里面的代码跟着后面的字走
    const make = (type, content) => Object.assign(new Token(type, '', 0), { content })
    tokens.forEach((t, i) => {
      const [far, near] = [tokens[i - 2], tokens[i - 1]]
      const lead = near?.type === 'paragraph_open' && (far?.type === 'heading_close' && far.tag === 'h1' || far?.type === 'blockquote_open')
      if (t.type !== 'inline' || !(lead || /^t[dh]_open$/.test(near?.type)) || t.children.some((c) => !/^(text|code_inline)$/.test(c.type))) return
      const parts = [[]]
      for (const c of t.children) {
        const bits = c.type !== 'text' ? [c] : near.type === 'th_open' ? c.content.split(/(?=（)/) : phrases(c.content)
        bits.forEach((s, k) => {
          parts.at(-1).push(s === c ? c : make('text', s))
          if (k < bits.length - 1 || /[，。；：、]$/.test(s)) parts.push([])
        })
      }
      if (!parts.at(-1).length) parts.pop()
      if (parts.length > 1) t.children = parts.flatMap((p) => [make('html_inline', '<span class="ph">'), ...p, make('html_inline', '</span>')])
    })
    // 数字和后面的单位不拆到两行，例如“7 月 10 日”“20 人”
    const unit = /((?:第 )?\d+(?:\.\d+)? (?:月 \d+ 日|小时|[年月日天人级道分号个位]))/
    const tie = (s) => [make('html_inline', '<span class="nu">'), make('text', s), make('html_inline', '</span>')]
    tokens.forEach((t, i) => {
      if (t.type !== 'inline' || tokens[i - 1]?.type === 'heading_open') return
      const kids = t.children = t.children.flatMap((c) => c.type !== 'text' || !unit.test(c.content) ? [c] : c.content.split(unit).flatMap((s, k) => k % 2 ? tie(s) : s ? [make('text', s)] : []))
      // 每段最后一个词也不拆，免得末行只剩一个字
      const n = kids.findLastIndex((c) => /^(text|code_inline)$/.test(c.type) && /[\p{L}\p{N}]/u.test(c.content))
      if (kids[n]?.type !== 'text' || kids[n - 1]?.content.includes('"nu"')) return
      const end = tail(kids[n].content)
      kids.splice(n, 1, make('text', kids[n].content.slice(0, -end.length)), ...tie(end))
    })
    // 带代码的两张表，一格只有七八个字宽，按词断行
    let coded
    tokens.forEach((t, i) => {
      if (t.type === 'table_open') coded = tokens.slice(i, tokens.findIndex((c, k) => k > i && c.type === 'table_close')).some((c) => c.children?.some((x) => x.type === 'code_inline'))
      if (t.type === 'table_close') coded = false
      if (!coded || t.type !== 'inline' || t.children.some((c) => c.type === 'link_open')) return
      const gap = make('html_inline', '<wbr>')
      t.children = t.children.flatMap((c, k, { [k - 1]: near }) => c.type !== 'text' || near?.content.includes('"nu"') ? [c]
        : byWord(c.content).flatMap((s, n) => n || near?.content === '</span>' && /^\p{L}/u.test(s) ? [gap, make('text', s)] : [make('text', s)]))
    })
  })
}

// 正文每一节，从一个二级标题到下一个，外面包一层。平时这一层什么也不画；苹果设备上它是一片玻璃，见 theme/glass.css
function leaves(md) {
  md.core.ruler.push('leaves', (state) => {
    const tag = (content) => Object.assign(new state.Token('html_block', '', 0), { content, block: true })
    let open = false
    const out = []
    for (const t of state.tokens) {
      if (t.type === 'heading_open' && t.tag === 'h2' && !t.level) { out.push(tag(`${open ? '</section>' : ''}<section class="leaf">\n`)); open = true }
      out.push(t)
    }
    if (open) out.push(tag('</section>\n'))
    state.tokens = out
  })
}

export default defineConfig({
  lang: 'zh-CN',
  title: '嵩山班考入攻略',
  description: '写给河南省内高校大一同学的郑州大学嵩山实验班跨校选拔攻略：能不能报、怎么准备、去了以后怎么样。',
  // 部署到 GitHub Pages 的项目页时，用 SITE_BASE=/仓库名/ 构建
  base: process.env.SITE_BASE || '/',
  head: [
    // 说明网页自己有深浅两套颜色，手机应用里的浏览器就不会再去改它
    ['meta', { name: 'color-scheme', content: 'light dark' }],
    ['script', {}, LOOK],
    ['script', {}, EARLY],
    // 有的手机浏览器会把数字、日期、地址自动变成蓝色链接，这里不让它变
    ['meta', { name: 'format-detection', content: 'telephone=no, date=no, address=no, email=no' }],
    ['meta', { name: 'theme-color', media: '(prefers-color-scheme: light)', content: '#dcebe8' }],
    ['meta', { name: 'theme-color', media: '(prefers-color-scheme: dark)', content: '#0c1719' }],
    ['link', { rel: 'icon', type: 'image/png', href: `${process.env.SITE_BASE || '/'}emblem-light.png` }],
    // 苹果手机添加到主屏幕用的图标
    ['link', { rel: 'apple-touch-icon', href: `${process.env.SITE_BASE || '/'}apple-touch-icon.png` }]
  ],
  // 不让它在每次打开网页时把样式多算两遍，切换深浅怎么过渡写在 theme/index.js
  appearance: { disableTransition: false },
  markdown: { config: (md) => { sourceBlocks(md); tidy(md); leaves(md) } },
  vite: {
    plugins: [serveFiles, songFont, sameLang, samePlace, zhLabels],
    resolve: { alias: [{ find: /^minisearch$/, replacement: fileURLToPath(new URL('./search/find.mjs', import.meta.url)) }] }
  },
  // 每一页的简介，就是大标题下面那段话
  transformPageData(page, { siteConfig }) {
    const [, lead] = readFileSync(join(siteConfig.srcDir, page.filePath), 'utf8').match(/^# .+\s+([^<\s].*)/m) || []
    return { description: lead?.trim().replaceAll('|', '') || '' }
  },
  transformHead({ assets, pageData, siteData, description }) {
    // 链接发到群里时带上标题、简介和图。标题后面跟着网站名，图的地址要写全，两个网址各用自己的
    const site = process.env.CF_PAGES ? 'https://zzu-songshan.pages.dev' : 'https://zzu-songshan.github.io'
    const card = { type: 'website', site_name: siteData.title, title: [...new Set([pageData.title, siteData.title])].join(' | '), description, image: `${site}${BASE}share.jpg` }
    const head = Object.entries(card).map(([k, content]) => ['meta', { property: `og:${k}`, content }])
    // QQ 认的是另一套写法
    for (const [k, v] of [['name', 'title'], ['description', 'description'], ['image', 'image']]) head.push(['meta', { itemprop: k, content: card[v] }])
    // 字体提前下载，少闪一下。首页用小的那一份
    const fonts = pageData.relativePath === 'index.md' ? /home-\d+\.[\w-]+\.woff2$/ : /song-400\.[\w-]+\.woff2$/
    for (const href of assets.filter((f) => fonts.test(f))) head.push(['link', { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '', href }])
    return head
  },
  // 样式和字体先下，脚本往后排：网慢时早一点看见字。首页记一笔 data-first，先用小的那份字体
  transformHtml: (html, id, { page }) => html.replaceAll('<link rel="modulepreload"', '$& fetchpriority="low"').replace('<html', page === 'index.md' ? '$& data-first' : '$&'),
  // 构建完把“资料”文件夹原样放进网站
  buildEnd(site) {
    // Node 自带的 cpSync 遇到中文路径会直接退出，这里逐个文件复制
    for (const rel of Object.keys(FILES_INDEX).concat('README.md')) {
      const to = join(site.outDir, '资料', rel)
      mkdirSync(join(to, '..'), { recursive: true })
      if (existsSync(join(FILES, rel))) copyFileSync(join(FILES, rel), to)
    }
  },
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
    socialLinks: [{ icon: 'github', link: REPO, ariaLabel: 'GitHub 仓库' }],
    // 资料文件夹里每个文件的大小，下载卡片上显示
    files: FILES_INDEX,
    outline: { level: [2, 3], label: '本页内容' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    darkModeSwitchLabel: '深色模式',
    lightModeSwitchTitle: '切换到浅色',
    darkModeSwitchTitle: '切换到深色',
    sidebarMenuLabel: '目录',
    returnToTopLabel: '回到顶部',
    skipToContentLabel: '跳到正文',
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
            footer: {
              selectText: '打开', navigateText: '切换', closeText: '关闭',
              selectKeyAriaLabel: '回车键', navigateUpKeyAriaLabel: '上箭头', navigateDownKeyAriaLabel: '下箭头', closeKeyAriaLabel: 'Esc 键'
            }
          }
        },
        // 文件名和大家常用的说法也放进索引，见 search/build.mjs
        _render: render,
        // 默认按空格切词，中文搜不到。建索引时切成单字加双字；搜的时候怎么找，见 search/find.mjs。
        // 这个函数会原样写进网页，不能用外面的东西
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
          }
        }
      }
    }
  }
})
