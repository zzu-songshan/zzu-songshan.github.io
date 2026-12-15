"""画首页的青绿山水和内页的长卷，输出透明底 WebP 到 docs/public/art。

用法：python tools/paint.py [输出目录]
山石的画法：一块石头 = 一条轮廓 + 从石青/石绿褪到淡赭的罩色 + 顺着山势往下的皴线 + 一道金边。
许多石头从后往前叠，就是一重山。嵩山“如卧”，所以山形横向铺开，不画尖峰。
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d

OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent.parent / 'docs/public/art'

rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
BLUE = [rgb(c) for c in ('#164a86', '#1d5d9c', '#2b70a9')]
GREEN = [rgb(c) for c in ('#1f6f62', '#2f8573', '#549a85')]
FOOT = rgb('#dfe3cf')
OCHRE = rgb('#c9a777')
SHEEN = rgb('#a5d2cf')
INK = rgb('#12303c')
GOLD = rgb('#e0bd6e')


# 月夜设色：山形完全一样，只换颜料
NIGHT = dict(
    BLUE=[rgb(c) for c in ('#1c4a7c', '#24598d', '#2f6a9b')],
    GREEN=[rgb(c) for c in ('#15524c', '#1d655b', '#2b7869')],
    FOOT=rgb('#1b3b46'), OCHRE=rgb('#34505a'), SHEEN=rgb('#5c9db0'), INK=rgb('#06131b'), GOLD=rgb('#d9bb74'))


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise1(rng, n, scale, octaves=5, gain=0.5):
    """一维分形噪声，scale 是最大起伏的像素宽度"""
    out, amp = np.zeros(n, np.float32), 1.0
    for o in range(octaves):
        step = max(scale / 2 ** o, 2)
        k = int(n / step) + 3
        out += amp * np.interp(np.arange(n) / step, np.arange(k), rng.uniform(-1, 1, k)).astype(np.float32)
        amp *= gain
    return gaussian_filter1d(out, 1.0)


def rock(img, alpha, rng, cx, top, w, h, color, haze, hazecol, gold, rough):
    """在 img 上画一块石头，坐标单位是像素"""
    H, W = alpha.shape
    x0, x1 = int(max(cx - w * 1.05, 0)), int(min(cx + w * 1.05, W))
    if x1 - x0 < 8:
        return
    x = np.arange(x0, x1, dtype=np.float32)
    lean = rng.uniform(-0.22, 0.22)
    t = (x - cx) / w
    t = t - lean * (1 - t * t)
    p = rng.uniform(1.25, 1.9)
    body = np.abs(t) ** p * h
    # 主峰两侧的肩：几个矮一截的小峰并在一起，山就横着铺开了
    for side in (-1, 1):
        for _ in range(rng.integers(1, 4)):
            o = side * rng.uniform(0.18, 0.72)
            drop = abs(o) ** p * h * rng.uniform(0.62, 0.96)
            sw = rng.uniform(0.16, 0.38)
            q = rng.uniform(1.5, 2.6)
            body = np.minimum(body, drop + np.abs((t - o) / sw) ** q * h * sw * rng.uniform(0.5, 0.9))
    body = gaussian_filter1d(body, max(w * 0.012, 1))
    body = body + np.maximum(np.abs(x - cx) / w - 0.82, 0) ** 1.3 * h * 5   # 两端一定落到山脚
    n = noise1(rng, x1 - x0, w * rng.uniform(0.22, 0.4), 6, 0.55)
    line = top + body + n * h * rough * (0.3 + 0.7 * np.abs(t))
    y0, y1 = int(max(line.min() - 3, 0)), int(min(top + h * 1.02, H))
    if y1 - y0 < 4:
        return
    y = np.arange(y0, y1, dtype=np.float32)[:, None]
    slope = np.sqrt(1 + np.gradient(gaussian_filter1d(line, 1.5)) ** 2)
    dist = (y - line[None]) / slope[None]          # 到轮廓的近似垂直距离
    cover = np.clip(dist + 0.5, 0, 1)
    d = np.clip((y - line[None]) / h, 0, 1)        # 往山脚走了多深
    # 皴线：从峰顶往下散开的坐标 u，再加一点随深度的摆动
    spread = np.power(np.clip((y - top) / h, 0.03, 1), 1 / p)
    u = (x - cx)[None] / (w * spread)
    wob = noise1(rng, y1 - y0, h * 0.35, 4)[:, None] * 0.05
    folds = rng.integers(7, 12)
    base = noise1(rng, 2048, 2048 / folds, 5, 0.6)
    tex = np.interp(np.clip((u + wob + 1.4) / 2.8, 0, 1) * 2047, np.arange(2048), base)
    crease = np.exp(-(tex / 0.085) ** 2) * smooth(0.0, 0.10, d) * (1 - smooth(0.45, 0.95, d))
    fine = np.exp(-((tex - 0.33) / 0.05) ** 2) * smooth(0.04, 0.16, d) * (1 - smooth(0.3, 0.7, d))
    # 罩色：山头浓，往下褪成淡绿，山脚透出淡赭
    vary = tex * 0.10
    c = color[None, None]
    mid = (color * 0.45 + GREEN[2] * 0.55)[None, None]
    fall = 0.45 * d + 0.55 * np.clip((y - top) / h, 0, 1) + vary
    k1 = smooth(0.12, 0.55, fall)[..., None]
    k2 = smooth(0.45, 1.0, fall)[..., None]
    foot = (FOOT * 0.72 + OCHRE * 0.28)[None, None]
    col = c * (1 - k1) + mid * k1
    col = col * (1 - k2) + foot * k2
    light = (0.5 + 0.5 * np.tanh(-tex * 1.6)) * 0.16 * (1 - smooth(0.5, 1, d))
    col = col + light[..., None] * 1.5 * (SHEEN - col)
    col = col * (1 - 0.42 * crease[..., None]) + INK * 0.42 * crease[..., None]
    col = col * (1 - 0.22 * fine[..., None]) + INK * 0.22 * fine[..., None]
    # 石头压在后面的石头上，轮廓内侧先一道墨，再一道金
    ink = np.exp(-((dist - 0.6) / 1.1) ** 2) * 0.62 * (1 - smooth(0.4, 0.9, d))
    col = col * (1 - ink[..., None]) + INK * ink[..., None]
    if gold:
        g = np.exp(-((dist - 3.0) / 1.0) ** 2) * gold * (1 - smooth(0.18, 0.55, d)) * (0.55 + 0.45 * np.sin(x / 37 + cx))[None]
        g = np.clip(g, 0, 1)[..., None]
        col = col * (1 - g) + GOLD * g
    col = col * (1 - haze) + hazecol * haze
    a = cover[..., None]
    win = img[y0:y1, x0:x1]
    img[y0:y1, x0:x1] = win * (1 - a) + col * a
    alpha[y0:y1, x0:x1] = np.maximum(alpha[y0:y1, x0:x1], cover)
    # 点苔：峰顶附近几簇小树
    if gold and w > 60:
        for _ in range(int(w / 40)):
            i = int(np.clip(rng.normal((x1 - x0) / 2, (x1 - x0) / 5), 2, x1 - x0 - 3))
            for _ in range(rng.integers(4, 10)):
                j = int(np.clip(i + rng.normal(0, 11), 0, x1 - x0 - 1))
                r = rng.uniform(1.4, 3.2)
                dot(img, alpha, x0 + j, line[j] - r * 0.5 + rng.uniform(0, 2), r, INK * 0.6 + GREEN[0] * 0.4, haze, hazecol)


def dot(img, alpha, cx, cy, r, col, haze, hazecol):
    H, W = alpha.shape
    x0, x1, y0, y1 = int(cx - r - 2), int(cx + r + 3), int(cy - r - 2), int(cy + r + 3)
    if x0 < 0 or y0 < 0 or x1 > W or y1 > H:
        return
    yy, xx = np.mgrid[y0:y1, x0:x1]
    a = np.clip(r - np.hypot(xx - cx, (yy - cy) * 1.15) + 0.5, 0, 1) * 0.9
    c = col * (1 - haze) + hazecol * haze
    img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - a[..., None]) + c * a[..., None]
    alpha[y0:y1, x0:x1] = np.maximum(alpha[y0:y1, x0:x1], a)


def massif(rng, W, H, peaks, size, haze, hazecol, gold=0.0, blue=0.7, rough=0.1, fill=0.75):
    """一重山。peaks: [(x, 高度)] 0–1 的相对坐标，每个峰配一群由高到低的陪峰"""
    img = np.zeros((H, W, 3), np.float32) + hazecol
    alpha = np.zeros((H, W), np.float32)
    rocks = []
    for px, ph in peaks:
        h = ph * H
        w = size * W * (0.7 + 0.6 * ph)
        rocks.append((h, px * W, w))
        for _ in range(int(13 * fill)):
            s = rng.choice([-1, 1])
            off = rng.uniform(0.25, 1.35)
            hh = h * np.clip(1 - 0.62 * off + rng.normal(0, 0.07), 0.16, 0.93)
            rocks.append((hh, px * W + s * off * w, w * rng.uniform(0.34, 0.8) * (0.6 + 0.5 * hh / h)))
    # 高的在后，矮的在前
    rocks.sort(key=lambda r: -r[0] + rng.normal(0, 0.03 * H))
    for i, (h, x, w) in enumerate(rocks):
        tall = h / max(r[0] for r in rocks)
        pool = BLUE if rng.random() < blue * (0.35 + 0.75 * tall) else GREEN
        rock(img, alpha, rng, x, H - h, w, h * rng.uniform(1.0, 1.15), pool[rng.integers(0, 3)], haze, hazecol, gold, rough)
    return img, alpha


def mist(alpha, rng, start, end):
    """山脚化进雾里，雾线有起伏"""
    H, W = alpha.shape
    y = np.arange(H, dtype=np.float32)[:, None] / H
    wav = gaussian_filter1d(noise1(rng, W, W / 5, 4), 40)[None] * 0.07
    return alpha * (1 - smooth(start, end, y + wav))


def save(name, img, alpha, q=82, widths=(None,)):
    H, W = alpha.shape
    grain = np.random.default_rng(5).normal(0, 1, (H, W)).astype(np.float32)
    grain = gaussian_filter(grain, 0.7) * 0.018      # 绢面的细颗粒
    img = np.clip(img + grain[..., None], 0, 1)
    rows = np.where(alpha.max(1) > 0.004)[0]
    top = max(rows[0] - 2, 0)
    im = Image.fromarray((np.dstack([img, alpha])[top:] * 255).round().astype(np.uint8), 'RGBA')
    OUT.mkdir(parents=True, exist_ok=True)
    for w in widths:
        o = im if w is None else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        p = OUT / (f'{name}.webp' if w is None else f'{name}-{w}.webp')
        o.save(p, quality=q, method=6, alpha_quality=80)
        print(p.name, o.size, p.stat().st_size // 1024, 'KB')


def hero(fog, tag=''):
    W, H = 2880, 1000
    sets = {
        # 名字: 种子, 峰, 石头大小, 雾, 金边, 石青比例, 雾起止
        'far': (11, [(0.06, .52), (0.30, .66), (0.52, .80), (0.70, .93), (0.90, .74)], 0.19, 0.70, 0.0, 0.95, (0.42, 0.95)),
        'mid': (23, [(-0.02, .44), (0.26, .30), (0.58, .56), (0.80, .86), (1.02, .64)], 0.17, 0.30, 0.45, 0.80, (0.50, 1.0)),
        'near': (37, [(-0.04, .60), (0.13, .36), (0.63, .30), (0.86, .50), (1.04, .62)], 0.14, 0.0, 0.95, 0.60, (0.74, 1.0)),
    }
    for name, (seed, peaks, size, haze, gold, blue, m) in sets.items():
        rng = np.random.default_rng(seed)
        img, a = massif(rng, W, H, peaks, size, haze, fog, gold, blue)
        save(name + tag, img, mist(a, rng, *m), widths=(2880, 1440))


def scroll(fog, tag=''):
    """内页长卷：一整幅横向连着画，每个页面露出其中一段"""
    W, H = 6400, 520
    rng = np.random.default_rng(58)
    n = 13
    far = [((i + rng.uniform(-.3, .3)) / (n - 1), rng.uniform(.5, .95)) for i in range(n)]
    img, a = massif(rng, W, H, far, 0.06, 0.62, fog, 0.0, 0.95)
    a = mist(a, rng, 0.45, 0.98)
    n = 17
    near = [((i + rng.uniform(-.3, .3)) / (n - 1), rng.uniform(.22, .74)) for i in range(n)]
    img2, a2 = massif(rng, W, H, near, 0.047, 0.06, fog, 0.8, 0.66)
    a2 = mist(a2, rng, 0.52, 1.0)
    al = a2 + a * (1 - a2)
    col = (img2 * a2[..., None] + img * (a * (1 - a2))[..., None]) / np.maximum(al, 1e-4)[..., None]
    save('scroll' + tag, col, al, q=80, widths=(6400,))


if __name__ == '__main__':
    hero(rgb('#c3d8dd'))
    scroll(rgb('#c9dce0'))
    globals().update(NIGHT)
    hero(rgb('#1d4152'), '-night')
    scroll(rgb('#1d4152'), '-night')
