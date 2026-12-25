import { h } from 'vue'

// 短文按标点切成小块，块里尽量不换行，读起来一行是一句完整的话。文字本身不变。
// 冒号后面只跟着三四个字的，例如“第一学期：全部及格，”，算一块。
// 一句太长，想指定在哪儿断开，就在那里写一个 |，网页上不会显示
export const phrases = (s) => (s.match(/[，。；：、]*(?:[^，。；：、|]|、(?=\d)|：(?=[^，。；：、|]{1,4}(?:[，。；：、]|$)))+[，。；：、]*|[，。；：、]+/g) || [s]).flatMap(split)
// 特别长的一句，括号后面也可以断
function split(s) {
  const i = s.indexOf('）') + 1
  return i > 12 && s.length - i > 6 ? [s.slice(0, i), s.slice(i)] : [s]
}

export const Ph = ({ t }) => phrases(t).map((s) => h('span', { class: 'ph' }, s))
Ph.props = ['t']
