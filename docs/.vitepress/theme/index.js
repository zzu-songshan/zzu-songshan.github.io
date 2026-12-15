import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import { useData } from 'vitepress'
import '@fontsource/noto-serif-sc/900.css'
import './style.css'
import Home from './components/Home.vue'
import Handscroll from './components/Handscroll.vue'
import Strata from './components/Strata.vue'
import Season from './components/Season.vue'
import Eligibility from './components/Eligibility.vue'
import DateRail from './components/DateRail.vue'
import Dl from './components/Dl.vue'
import Emblem from './components/Emblem.vue'

const Checked = {
  setup() {
    const { frontmatter } = useData()
    return () =>
      frontmatter.value.checked
        ? h('p', { class: 'checked' }, `本页内容核对至 ${frontmatter.value.checked}。学生自发整理，非郑州大学官方网站，报名以当年简章为准。`)
        : null
  }
}

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, { 'layout-top': () => h(Handscroll), 'nav-bar-title-before': () => h(Emblem), 'doc-footer-before': () => h(Checked) }),
  enhanceApp({ app }) {
    for (const [name, c] of Object.entries({ Home, Strata, Season, Eligibility, DateRail, Dl })) app.component(name, c)
  }
}
