// 手机往左右歪了多少，-1 到 1：雪跟着飘，天上的墨跟着偏。只有安卓直接给；苹果手机要先弹窗问，就不问了
import { calm } from './motion.js'

const heard = new Set()
let now = 0
const hear = ({ gamma }) => {
  if (gamma === null) return
  const to = Math.max(-1, Math.min(1, gamma / 32))
  // 手抖的那一点不算
  if (Math.abs(to - now) < 0.04) return
  now = to
  heard.forEach((f) => f(to))
}
export function lean(f) {
  if (calm() || !matchMedia('(hover: none)').matches || !window.DeviceOrientationEvent || DeviceOrientationEvent.requestPermission) return () => {}
  if (!heard.size) addEventListener('deviceorientation', hear)
  heard.add(f)
  return () => { heard.delete(f); if (!heard.size) removeEventListener('deviceorientation', hear) }
}
