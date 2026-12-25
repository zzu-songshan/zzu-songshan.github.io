// 一根弹簧：拉到哪儿，自己弹过去停住。k 是劲道，c 是阻尼，on 每一帧收到位置和速度
export function spring(on, k = 420, c = 30) {
  let x = 0, v = 0, to = 0, raf = 0, last = 0
  const step = (now) => {
    const dt = Math.min(0.034, (now - last) / 1000)
    last = now
    for (let n = 0; n < 4; n++) { v += (k * (to - x) - c * v) * (dt / 4); x += v * (dt / 4) }
    const done = Math.abs(v) < 2 && Math.abs(to - x) < 0.2
    if (done) { x = to; v = 0 }
    raf = done ? 0 : requestAnimationFrame(step)
    on(x, v)
  }
  return {
    get x() { return x },
    set(p) { cancelAnimationFrame(raf); raf = v = 0; on((x = to = p), 0) },
    go(p) { to = p; if (!raf) { last = performance.now(); raf = requestAnimationFrame(step) } },
    stop() { cancelAnimationFrame(raf); raf = 0 }
  }
}
