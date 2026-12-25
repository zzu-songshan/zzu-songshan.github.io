// 搜索框或索引没下来：断了网，或者网站刚更新过、旧文件没了。
// 有网就把这一页重新打开，接着把搜索打开，读到哪儿、打了什么字都还在。没网就当没点过，等下再点
let once = false

export const reopened = () => (once = !!history.state?.again)

export const again = async (e) => {
  const up = await fetch(location.href, { method: 'HEAD', cache: 'no-store' }).catch(() => false)
  if (up && !once) {
    history.replaceState({ again: true }, '')
    location.reload()
  }
  // 搜索框已经开着的，等网回来
  if (!up && document.querySelector('.VPLocalSearchBox')) addEventListener('online', () => again(e).catch(() => {}), { once: true })
  throw e
}
