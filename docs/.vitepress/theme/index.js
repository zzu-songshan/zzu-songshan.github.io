import DefaultTheme from 'vitepress/theme-without-fonts'
import { h, nextTick, onMounted, provide, ref, watch } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'
import './fonts/song.css'
import './style.css'
import './leaf.css'
import './glass.css'
import './show.css'
import './grow.css'
import './plain.css'
import Home from './components/Home.vue'
import Foothill from './components/Foothill.vue'
import Valley from './components/Valley.vue'
import Strata from './components/Strata.vue'
import Season from './components/Season.vue'
import Eligibility from './components/Eligibility.vue'
import DateRail from './components/DateRail.vue'
import Dl from './components/Dl.vue'
import Emblem from './components/Emblem.vue'
import Dock from './components/Dock.vue'
import { Drawn } from './drawn.js'
import { Ph } from './phrase.js'
import { valley } from './ridge.js'
import { dress, glass, light } from './glass.js'
import { cardTo, isBook, morph, pressed, same } from './card.js'
import { calm, quiet, stir, wake } from './motion.js'
import { stood } from './pace.js'
import { grow as swell } from './grow.js'
import { heading } from './heading.js'
import { scene } from './scene.js'
import { glow, ink, show, tilt } from './show.js'

const Checked = {
  setup() {
    const { frontmatter } = useData()
    return () =>
      frontmatter.value.checked
        ? h('p', { class: 'checked' }, h(Ph, { t: `本页内容核对至 ${frontmatter.value.checked}。学生自发整理，非郑州大学官方网站，报名以当年简章为准。` }))
        : null
  }
}

// 手机菜单底下的山和月亮，点开菜单才画
const Hill = () => h('div', { class: 'hill', 'aria-hidden': 'true' }, h(Drawn, { viewBox: '0 0 14400 9000', preserveAspectRatio: 'none', draw: () => valley(0, 1) }))

// 系统关了动画的设备上才有的“动”字按钮，见 motion.js。电脑上在导航栏，手机上在菜单里
const Stir = {
  props: { row: Boolean },
  setup(props) {
    const on = ref()
    onMounted(() => { if (quiet()) on.value = !calm() })
    return () => {
      if (on.value === undefined) return null
      const say = on.value ? '收起本站的动效' : '系统关了动画，点一下放开本站的动效'
      const button = h('button', { class: 'stir', type: 'button', title: say, 'aria-label': say, 'aria-pressed': on.value, onClick: () => stir(!on.value) }, '动')
      return props.row ? h('div', { class: 'stir-row' }, ['动效', button]) : button
    }
  }
}

const Layout = {
  setup() {
    // 切换深浅时，新的颜色从按钮那里洇开，盖满整页；浏览器不支持就直接换。
    // 换的那一下先停掉各处自己的过渡，等新颜色落定再放开
    const { isDark } = useData()
    const flip = async () => {
      const html = document.documentElement
      html.classList.add('still')
      isDark.value = !isDark.value
      await nextTick()
      getComputedStyle(html).opacity
      html.classList.remove('still')
    }
    let last
    provide('toggle-appearance', (e) => {
      if (!document.startViewTransition) return flip()
      const { dataset, style } = document.documentElement, r = (e?.currentTarget ?? e?.target)?.getBoundingClientRect?.() ?? { left: innerWidth, right: innerWidth, top: 0, bottom: 0 }
      const x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2
      style.setProperty('--fx', `${x}px`); style.setProperty('--fy', `${y}px`)
      style.setProperty('--far', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 120}px`)
      dataset.flip = ''
      const move = last = document.startViewTransition(flip)
      // 连着点时，前一次过渡会被跳过，不算出错
      move.ready.catch(() => {})
      move.finished.finally(() => { if (move === last) delete dataset.flip })
    })
    // 手机地址栏的颜色跟着网站走，不跟系统。两个颜色和 config.mjs 里的一样
    onMounted(() => watch(isDark, (dark) => {
      for (const m of document.querySelectorAll('meta[name="theme-color"]')) m.content = dark ? '#0c1719' : '#dcebe8'
    }, { immediate: true }))
    // 微信和安卓能把网页的字单独调大。放一个看不见的字量出放大了几倍，记在 --tz 里，调大了的再记一笔 data-large
    onMounted(() => {
      const rod = document.createElement('i')
      rod.style.cssText = 'position: absolute; top: 0; visibility: hidden; font-size: 100px'
      rod.textContent = '山'
      new ResizeObserver(() => {
        const html = document.documentElement, k = rod.offsetWidth / 100
        html.style.setProperty('--tz', k)
        html.toggleAttribute('data-large', k > 1.04)
      }).observe(document.body.appendChild(rod))
    })
    // 脚本没到时点过的按钮，补上那一下，见 config.mjs 里的 EARLY
    onMounted(() => window.early?.done())
    // 从首页进来的，先用只收了首页用字的小字体。网页打开完再悄悄下载整份的，翻到别的页面正好用上
    const route = useRoute(), { fonts } = import.meta.env.SSR ? {} : document
    watch(() => route.path, () => document.documentElement.removeAttribute('data-first'))
    // 苹果设备上的玻璃：按下去会亮；Chrome 里还能把后面的画面弯过去，每页的按钮不一样，翻页再配一遍
    onMounted(() => {
      scene()
      if (glass() === undefined) return
      light()
      const wear = dress()
      if (wear) watch(() => route.path, () => nextTick(wear), { immediate: true, flush: 'post' })
    })
    onMounted(() => {
      const next = heading()
      if (next) watch(() => route.path, () => nextTick(next), { immediate: true, flush: 'post' })
    })
    // 往下读时浮上来、点一下洇开、书皮跟着侧，见 show.js
    onMounted(() => {
      ink(); tilt(); glow(); swell()
      const next = show()
      if (next) watch(() => route.path, () => nextTick(next), { immediate: true, flush: 'post' })
    })
    onMounted(() => {
      const whole = () => { for (const w of [400, 600]) fonts.load(`${w} 1em Song`).catch(() => {}) }
      document.readyState === 'complete' ? whole() : addEventListener('load', whole)
    })
    return () => h(DefaultTheme.Layout, null, {
      'nav-bar-title-before': () => h(Emblem),
      'nav-bar-content-after': () => h(Stir),
      'nav-screen-content-after': () => [h(Stir, { row: true }), h(Hill)],
      'doc-top': () => h(Valley),
      'doc-footer-before': () => h(Checked),
      'layout-bottom': () => [h(Foothill), h(Dock)]
    })
  }
}

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app, router, siteData }) {
    if (!import.meta.env.SSR) wake()
    // 往下滚了，导航栏才有底色。手机上导航栏会跟着滚走，等它走完再算。
    // 记成属性，不记成类名：框架里有按 class 属性找元素的规则，html 的类名一变，整页样式都要重算，手机上会顿一下
    if (!import.meta.env.SSR) {
      const html = document.documentElement, { classList } = html
      const mark = () => html.toggleAttribute('data-scrolled', scrollY > (innerWidth < 960 ? 60 : 0))
      addEventListener('scroll', mark, { passive: true })
      // 刷新时可能停在半中间，等第一屏画完再看一眼
      requestAnimationFrame(() => setTimeout(mark))
      // 打印一律用浅色，印完再换回来
      let dark
      addEventListener('beforeprint', () => { dark = classList.contains('dark'); classList.add('still'); classList.remove('dark') })
      addEventListener('afterprint', () => { classList.toggle('dark', dark); classList.remove('still') })
      // 打拼音时按的回车、上下键、Esc 是给输入法的，别拿去选搜索结果、关搜索框。
      // 苹果电脑上的 Safari 选完字才报回车，那时已经不算在打拼音了，只能靠 229 认出来
      addEventListener('keydown', (e) => { if (e.isComposing || (e.key === 'Enter' && e.keyCode === 229)) e.stopPropagation() }, true)
      // 手指碰到、鼠标移到搜索按钮上，就把搜索框和索引一起先下起来，点开时不用干等
      const early = ({ target }) => {
        if (!target.closest?.('.VPNavBarSearch')) return
        removeEventListener('pointerover', early)
        import('vitepress/dist/client/theme-default/components/VPLocalSearchBox.vue').catch(() => {})
        import('@localSearchIndex').then((m) => m.default.root()).catch(() => {})
      }
      addEventListener('pointerover', early, { passive: true })
      // 手机上一拖动搜索结果，就把键盘收起来，让出下半屏
      addEventListener('touchmove', ({ target }) => {
        const box = document.activeElement
        if (box?.matches('.search-input') && target.closest?.('.VPLocalSearchBox .results')) box.blur()
      }, { passive: true })
      // 翻页时整页慢慢化开。新页面取到了、还没换上的那一下开始；第一次打开不算。
      // 从书皮点进一篇心得，题签飞过去变成扉页上的标题；退回来再飞回书皮上。
      // Cloudflare 那边的网址不带 .html，补上再找
      const label = (path) => document.querySelector(`.tale[href="${path.replace(/(\.html)?$/, '.html')}"] .cover b`)
      const title = () => document.querySelector('.story-page h1')
      // 同一时刻只有一个元素叫 title，飞到一半又点了别处也不会弄混
      let named, last
      const name = (el) => { if (named) named.style.viewTransitionName = ''; if (el) el.style.viewTransitionName = 'title'; return (named = el) }
      // 头一个字有多大，离右上角多远
      const head = (el) => {
        const box = el.getBoundingClientRect(), r = document.createRange()
        let t = el
        while (t.firstChild) t = t.firstChild
        r.setStart(t, 0); r.setEnd(t, 1)
        const c = r.getBoundingClientRect()
        return { size: parseFloat(getComputedStyle(el).fontSize), x: (c.left + c.right) / 2 - box.right, y: c.top - box.top }
      }
      // 题签和标题是同样的字，一小一大。飞的时候两边一起变，头一个字始终叠着，看上去就是题签长成了标题。
      // 快慢和 style.css 里 ::view-transition-group(title) 一样
      const grow = (a, b) => {
        const k = b.size / a.size, to = (x, y, s) => ({ transform: `translate(${x}px, ${y}px) scale(${s})` }), still = to(0, 0, 1)
        const play = (part, frames) => html.animate(frames, { pseudoElement: `::view-transition-${part}(title)`, duration: 800, easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)' })
        return [play('old', [still, to(b.x - a.x * k, b.y - a.y * k, k)]), play('new', [to(a.x - b.x / k, a.y - b.y / k, 1 / k), still])]
      }
      // 这一页排在第几：首页在最前，后面照侧边栏的顺序
      const order = ['/', ...siteData.value.themeConfig.sidebar.flatMap((g) => g.items.map((x) => x.link))]
      const spot = (path) => order.findIndex((l) => withBase(l) === path.replace(/index(\.html)?$/, '').replace(/\.html$/, ''))
      // 手机上从屏幕边缘滑一下退回，系统自己已经放过一段画面了，再化开一遍就成了闪回刚才那页。
      // 关搜索框也会退一条记录，还是这一页，同样不用化开
      let first = true, swiped, back, reading
      addEventListener('popstate', (e) => {
        swiped = e.hasUAVisualTransition || !!document.querySelector('.VPLocalSearchBox')
        const from = router.route.path, y = stood()
        back = e.state !== null && e.state !== 'search' && location.pathname.replace(/\.html$/, '') !== from.replace(/\.html$/, '')
        // 换页的退回，浏览器马上就把位置滚过去，可屏幕上还是原来那页，看着会跳一下。画出来之前先滚回去，新的一页换上来时框架会滚到位
        if (back) requestAnimationFrame(() => { if (router.route.path === from) scrollTo({ top: y, behavior: 'instant' }) })
      }, true)
      router.onAfterPageLoad = (href) => {
        const skip = first || swiped || !document.startViewTransition || calm(), away = back, tap = pressed()
        first = swiped = back = false
        if (skip) return
        const from = router.route.path, to = new URL(href, location).pathname, open = !tap && label(to)
        // 从书架上翻开的那本，退回来就合上，不用题签飞
        const shut = away && reading && same(reading, from), was = name(tap || shut ? null : open || title()), a = was && head(was)
        reading = isBook(tap) ? to : null
        // 手机上几个栏目左右挨着，往后翻从右边进来，往前翻从左边进来。题签飞过去的那种照旧化开
        const { dataset } = html, way = innerWidth < 768 && !was && !tap && !shut ? Math.sign(spot(to) - spot(from)) : 0
        dataset.turn = ''
        if (way) dataset.go = way; else delete dataset.go
        // 卡片那种：点的时候记下卡片在哪儿，退回来等那一页换上了再找
        let card = tap, box, round
        const pin = (kind) => { box = card.getBoundingClientRect(); round = parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0; card.style.viewTransitionName = 'card'; dataset.card = kind; if (isBook(card)) dataset.book = ''; else delete dataset.book }
        if (tap) pin('in'); else delete dataset.card
        return new Promise((swap) => {
          let el, flight = []
          const move = last = document.startViewTransition(async () => {
            swap()
            await new Promise((done) => setTimeout(done))
            el = name(open ? title() : was && label(from))
            if (away && !was && (card = cardTo(from))) { delete dataset.go; pin('out') }
          })
          move.ready.then(() => { if (a && el) flight = grow(a, head(el)); if (card) flight = morph(!!tap, box, round, isBook(card)) }).catch(() => {})
          move.finished.finally(() => { for (const f of flight) f.cancel(); if (card) card.style.viewTransitionName = ''; if (move === last) { name(); delete dataset.go; delete dataset.card; delete dataset.book; delete dataset.turn } })
        })
      }
    }
    for (const [name, c] of Object.entries({ Home, Strata, Season, Eligibility, DateRail, Dl })) app.component(name, c)
  }
}
