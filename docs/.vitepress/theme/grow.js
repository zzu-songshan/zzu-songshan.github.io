// 点开搜索、菜单、目录、本页内容时，面板从按下的那颗按钮长出来，关掉再缩回去。
// 这里记下按的是哪颗、在哪儿，怎么长写在 grow.css 里
import { calm } from './motion.js'

const BUTTONS = '.dock .find, .VPNavBarSearch, .VPNavBarHamburger, .VPLocalNav .menu, .VPLocalNavOutlineDropdown > button'
let picked, dry

export function grow() {
  const { dataset } = document.documentElement
  // 位置只写给这几块面板。写在网页的根上，整页的样式都要重算一遍，手机上会顿一下
  const sheet = document.head.appendChild(document.createElement('style')).sheet
  sheet.insertRule('.VPLocalSearchBox, .VPNavScreen, .VPSidebar, .VPLocalNavOutlineDropdown {}')
  const { style } = sheet.cssRules[0]
  addEventListener('click', ({ target, isTrusted }) => {
    picked = !!target.closest?.('.VPLocalSearchBox .result')
    // 底栏的放大镜会替人去点导航栏里的那颗，那一下不算
    const button = isTrusted && target.closest?.(BUTTONS)
    if (!button) return
    // 玻璃版导航栏右边两颗连成一块，就从那一整块长
    const r = ((dataset.glass && button.closest('.VPNavBar .content-body')) || button).getBoundingClientRect()
    const x = r.left + r.width / 2, y = r.top + r.height / 2
    const at = { t: r.top, r: innerWidth - r.right, b: innerHeight - r.bottom, l: r.left, x, y, w: r.width, f: Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 90 }
    for (const k in at) style.setProperty(`--b${k}`, `${at[k]}px`)
    dataset.fresh = ''
    clearTimeout(dry)
    dry = setTimeout(() => { delete dataset.fresh }, 1000)
  }, true)
  // 苹果手机上点在空白处，网页收不到点击，“本页内容”就关不掉。手指抬起来时替它按一下
  addEventListener('pointerup', ({ target }) => {
    const open = document.querySelector('.VPLocalNavOutlineDropdown > button.open')
    if (open && !target.closest?.('.VPLocalNavOutlineDropdown')) open.click()
  }, true)
  addEventListener('keydown', (e) => { picked = e.key === 'Enter' }, true)
  // 手机从屏幕边上滑一下退回，系统自己放过一段画面了
  addEventListener('popstate', (e) => { if (e.hasUAVisualTransition) picked = true }, true)
}

// 搜索框一关就没了，来不及缩。留一张影子替它缩回去，缩完就撤。挑中了一条结果的不用，画面马上就换了
export function shrink(box) {
  if (picked || !box || calm()) return
  const ghost = box.cloneNode(true), list = box.querySelector('.results')
  ghost.classList.add('gone')
  ghost.inert = true
  ghost.removeAttribute('role')
  ghost.setAttribute('aria-hidden', 'true')
  for (const e of ghost.querySelectorAll('[id]')) e.removeAttribute('id')
  ghost.querySelector('input').value = box.querySelector('input').value
  document.body.append(ghost)
  if (list) ghost.querySelector('.results').scrollTop = list.scrollTop
  setTimeout(() => ghost.remove(), 370)
}
