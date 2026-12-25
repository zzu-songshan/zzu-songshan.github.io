// 搜索框用的 minisearch，换掉它找的办法（config.mjs 里的 alias 把它指到这里）。
//
// 索引里中文是两个字一组。只照这个找，“报名时间”会要求有“名时”两个字挨着，
// 问一句“可以带资料吗”更是什么都找不到。所以分三步，前面找到的排前面：
//   1. 照原样连着写过的
//   2. 去掉“怎么、可以、吗”这些字，拆成词，每个词都有的
//   3. 前两步都没有，就只看网站上写过的词。越少见的词越要紧，写在标题里的更要紧
import MiniSearch from '../../../node_modules/minisearch/dist/es/index.js'

// 整个网站都在讲嵩山班，和别的词一起搜时，这三个字帮不上忙，去掉再找。
// 要是去掉以后只剩“怎么样”这类字，那就是在问嵩山班本身
const NAME = /(?:郑大|郑州大学)?的?嵩山(?:实验)?班的?/g
const IDLE = /什么|怎么样|怎么|怎样|如何|多少|哪些|哪个|哪里|可不可以|可以|能不能|有没有|是不是|会不会|要不要|需不需要|需要|请问|几个|还是|到底|一下|知道|以后|已经|真的|应该|[吗呢吧啊呀啥咋的]|了(?=[吗没还])|^[我你想能会要有是在]+(?=.{2})/g
const HAN = /[\u4e00-\u9fff]/
// 安卓上有的浏览器不认识中文词，只会一个字一个字切，下面 cut 里会再拼回去
const zh = globalThis.Intl?.Segmenter && new Intl.Segmenter('zh', { granularity: 'word' })

const split = (text) => text.normalize('NFKC').toLowerCase().match(/[\u4e00-\u9fff]+|[a-z0-9+#.]+/g) || []
// 和建索引时一样，两个字一组；只有一个字就是它自己
const pairs = (s) => HAN.test(s) && s.length > 2 ? Array.from({ length: s.length - 1 }, (_, i) => s.slice(i, i + 2)) : [s]
function cut(s) {
  const out = []
  let loose = false
  for (const { segment: w } of zh && HAN.test(s) ? zh.segment(s) : [{ segment: s }]) {
    if (w.length === 1 && loose) out[out.length - 1] += w
    else out.push(w)
    loose = w.length === 1
  }
  return out
}

const search = MiniSearch.prototype.search
MiniSearch.prototype.search = function (text) {
  const find = (terms, combineWith) => terms.length ? search.call(this, terms.join(' '), {
    combineWith, tokenize: (s) => s.split(' '), fuzzy: false, prefix: (term) => !HAN.test(term)
  }) : []
  // 单个的字不标亮，不然搜“面试问什么”会把“常见问题”的“问”也标上
  const show = (results) => {
    for (const { match } of results) if (Object.keys(match).some((t) => t.length > 1)) for (const t in match) if (t.length < 2) delete match[t]
    return results
  }
  const has = (term) => HAN.test(term) ? this._index.has(term) : this._index.atPrefix(term).size > 0

  const rest = text.replace(NAME, ' ').trim(), named = rest !== text.trim()
  let asked = split(rest.replace(IDLE, ' ')).filter((w) => !named || !/^[是的有在好]$/.test(w))
  const said = named && asked.length ? [text, rest] : [text]
  if (named && !asked.length) asked = ['嵩山班']
  const found = new Map([...said.map((s) => split(s).flatMap(pairs)), asked.flatMap(cut).flatMap(pairs)].flatMap((terms) => find(terms, 'AND')).map((r) => [r.id, r]))
  if (found.size) return show([...found.values()])

  const known = asked.flatMap(pairs).filter((t, i, all) => has(t) && all.indexOf(t) === i)
  const near = find(known.some((t) => t.length > 1) ? known.filter((t) => t.length > 1) : known, 'OR')
  const rare = new Map(known.map((t) => [t, Math.log(1 + this.documentCount / near.filter((r) => r.queryTerms.includes(t)).length)]))
  for (const r of near) r.weight = r.queryTerms.reduce((sum, t) => sum + rare.get(t) * (r.match[t]?.includes('title') ? 1.5 : 1), 0)
  const most = Math.max(...near.map((r) => r.weight))
  return show(near.filter((r) => r.weight > most * 0.6).sort((a, b) => b.weight - a.weight || b.score - a.score))
}

export default MiniSearch
