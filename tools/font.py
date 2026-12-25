"""把全站用到的字从思源宋体里抽出来，做成几个小字体文件。

    pip install fonttools brotli
    python tools/font.py

song-400、song-600 是全站用的常规体和粗体。粗体用得少，只收会显示成粗体的字，文件小一半。
home-400、home-600 只收首页显示的字，第一次打开首页时用，能早一点看到正式的字体。

平时加内容不用管它：新字没收进来时，构建会自动从 npm 包里补上对应的字体切片，
只是多下载一点。攒多了再跑一次，就又合到一起了。
"""
import re
from pathlib import Path

from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'node_modules/@fontsource/noto-serif-sc/files'
THEME = ROOT / 'docs/.vitepress/theme'
CONFIG = ROOT / 'docs/.vitepress/config.mjs'
OUT = THEME / 'fonts'


def read(f):
    s = f.read_text(encoding='utf-8')
    # 注释里的字不会显示出来，不算
    return s if f.suffix == '.md' else re.sub(r'(?m)/\*[\s\S]*?\*/|<!--[\s\S]*?-->|(^|\s)//.*$', '', s)


# 和 config.mjs 里的 usedChars 看同一批文件
song = {400: '', 600: ''}
for f in [*ROOT.glob('docs/*.md'), *ROOT.glob('docs/*/*.md'), *THEME.glob('**/*.vue'), *THEME.glob('**/*.js'), CONFIG]:
    s = read(f)
    song[400] += s
    if f.suffix == '.md':
        # 正文里只有小标题、加粗的字和表格第一格是粗的
        song[600] += ''.join(re.findall(r'(?m)<script[\s\S]*?</script>|^###.*|\*\*.+?\*\*|^\|[^|\n]*', s))
    elif f.suffix != '.vue' or ' 600' in s:
        # 组件的样式里没写 600，就没有粗体
        song[600] += s

# 首页上的字：下面这几个文件，加上网站名、导航栏和目录。粗的只有网站名和人数图选中的那一层
conf, people = read(CONFIG), read(THEME / 'people.js')
home = {
    400: people + read(ROOT / 'docs/index.md') + ''.join(read(THEME / f'components/{n}.vue') for n in ('Home', 'Strata', 'Season'))
    + ''.join(re.findall(r"(?:[tT]ext|title): '([^']+)'", conf)),
    600: ''.join(re.findall(r"title: '([^']+)'", conf)) + ''.join(re.findall(r"name: '([^']+)'", people)) + '年',
}
always = set(map(chr, range(0x20, 0x7F))) | set('　，。、；：？！“”‘’（）《》〔〕【】—…·％')


def make(name, weight, text):
    """抽字，存成 woff2，返回真正收进去的字"""
    chars = set(re.sub(r'\s', '', text)) | always
    opt = subset.Options()
    opt.flavor = 'woff2'
    opt.layout_features = ['ccmp', 'locl', 'liga', 'kern', 'mark', 'vert', 'vrt2', 'chws', 'vchw', 'halt', 'vhal']
    opt.hinting = False
    opt.desubroutinize = False
    opt.name_IDs = [0, 1, 2, 13, 14]
    font = subset.load_font(str(SRC / f'noto-serif-sc-chinese-simplified-{weight}-normal.woff'), opt)
    have = sorted(c for c in chars if ord(c) in font.getBestCmap())
    s = subset.Subsetter(opt)
    s.populate(unicodes=map(ord, have))
    s.subset(font)
    to = OUT / f'{name}-{weight}.woff2'
    subset.save_font(font, str(to), opt)
    print(f'{to.name}  {to.stat().st_size / 1024:.0f} KB  {len(have)} 个字')
    return have


def ranges(chars):
    """连着的字合成一段：U+20-7e,U+3001"""
    out = []
    for c in map(ord, chars):
        if out and out[-1][1] == c - 1:
            out[-1][1] = c
        else:
            out.append([c, c])
    return ','.join(f'U+{a:x}' + (f'-{b:x}' if b > a else '') for a, b in out)


OUT.mkdir(exist_ok=True)
face = "@font-face {{ font-family: '{}'; font-weight: {}; font-display: swap; src: url('./{}-{}.woff2') format('woff2');{} }}"
css = ['''/* 思源宋体（SIL OFL 1.1），由 tools/font.py 生成，不用手改。
   Song 收了全站用到的字；Song Home 只收首页显示的字，第一次打开首页时用，见 style.css 的 data-first。
   新写的内容里有没收进来的字，构建时会在这个文件末尾自动补上对应的切片，见 config.mjs 的 songFont */''']
for w in (400, 600):
    have = make('song', w, song[w])
    (OUT / f'song-{w}.txt').write_text(''.join(have), encoding='utf-8')
    css.append(face.format('Song', w, 'song', w, ''))
for w in (400, 600):
    css.append(face.format('Song Home', w, 'home', w, f" unicode-range: {ranges(make('home', w, home[w]))};"))
(OUT / 'song.css').write_text('\n'.join(css) + '\n', encoding='utf-8')
