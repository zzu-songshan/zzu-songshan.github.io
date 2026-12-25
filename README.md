# 嵩山班考入攻略

写给河南省内高校大一学生的分享网站：https://zzu-songshan.github.io ，打不开就用 https://zzu-songshan.pages.dev 。

![网站首页](docs/public/share.jpg)

用 VitePress 搭建，页面是 `docs/` 里的 Markdown，可下载的文件在 `资料/`。

网站分三块：

- **速览**（`docs/guide/`）：一页看懂 2026 年的规则，每条附学校原文；资格自查
- **资料库**（`docs/files/`）：历年简章和公示的原网页链接，加上 `资料/` 里能下载的文件
- **心得**（`docs/stories/`）：学长学姐自己写的经历

## 在自己电脑上看

```bash
npm install     # 第一次用，或者换了电脑
npm run dev     # 自动打开 http://127.0.0.1:5178 ，改完保存会刷新；按 Ctrl+C 停止
```

## 改内容

| 想改什么 | 文件 |
| --- | --- |
| 首页文字 | `docs/.vitepress/theme/components/Home.vue` |
| 全站颜色和字号 | `docs/.vitepress/theme/style.css` |
| 首页每年人数图和山 | `docs/.vitepress/theme/people.js`，加一年写一行，图和山都会跟着变 |
| 规则速览、自查 | `docs/guide/`、`components/Eligibility.vue` |
| 历年日期 | `components/DateRail.vue` |
| 官方文件链接 | `docs/files/index.md` |
| 下载文件 | 放进 `资料/`，再在 `docs/files/prepare.md` 加一行 `<Dl f="文件夹/文件名" t="标题" d="一句说明" />` |
| 心得文章 | `docs/stories/`，新增一篇后在 `docs/stories/index.md` 的列表和 `config.mjs` 的侧边栏各加一条 |
| 导航和侧边栏 | `docs/.vitepress/config.mjs` |
| 搜索里搜不到的词 | `docs/.vitepress/search/build.mjs` 开头的 `ALIAS`，左边认是哪一节，右边写大家会怎么搜；省内学校的名字在它上面的 `SCHOOLS` 里 |

每页开头的 `checked` 是核对日期，会显示在页脚。改了规定类内容就一起更新。

四种来源标签这样写：

```md
::: official 2026 年省内简章
简章、公示和政策文件里写明的内容。
:::
```

`official` 官方，`story` 亲历，`advice` 建议，`verify` 待核实。

## 山、古迹和字体

**山**是线画的，没有用图片：一根线代表一个选进来的人，按 `people.js` 里的年份一层层叠起来，画法在 `docs/.vitepress/theme/ridge.js`。首页是整座山，人数图是山脚的剖面，页尾是同一道山脊。宽屏上内页两侧的山、手机菜单底下的山、心得书皮上的暗纹，也是同一套画法。页尾和两侧的山按侧边栏的顺序走，翻一页往前一段，走到第几页在 `walk.js` 里算。想换山形，改 `ridge.js` 里 `SONG` 那组点：前一个数是左右位置，后一个数是高度。

这些线在构建时就画好写进网页，打开时不用再算。以后要加新的线画，照样用 `drawn.js` 里的 `Drawn` 放上去。

**颜色**有两条规矩：蓝色只给省内选拔用，就是山和人数图最上面省内那两层、日期图最上面两行，还有心得的书皮；朱色全站只有一处，点在首页时间线的“你在这里”。

**古迹**也是线画的，一页一处，立在页尾的山脊上，画法在 `docs/.vitepress/theme/sights.js`。哪一页立哪一处、站在山脊的什么地方，都写在文件末尾的 `sights` 里；新加的页面没写进去，页尾就是一个行人。同一个行人也站在首页时间线的“你在这里”和资格自查的刻度上。网址打错时，页尾是一条空船。深色模式里，塔门、书院的窗、行人的灯笼和船上的篷灯会亮着。

**水墨底和一页一页的正文**：全站底下是一层会慢慢流动的青绿水墨，由显卡现画（`theme/scene.js`），画好之前先是几团淡色。正文按二级标题分成一页一页浮在上面，写文章时照常用 `##` 就行，构建时自动分好（`config.mjs` 的 `leaves`）。

**两种外观**，版式一样，料子不同：

- 苹果手机、平板和电脑看到的是液体玻璃，样子在 `glass.css`，做法在 `glass.js`。底栏那滴水和首页的月亮会把画面真的弯过去；Safari 不让网页弯背后的画面，别处靠模糊、高光和一圈厚边来做。
- 别的设备看到的是方正的纸页，线装书那样的双线边框，样子在 `leaf.css`。

想在别的电脑上看玻璃版，网址后面加 `?glass`，关掉这个标签页之前都算数；加 `?glass=0` 换回来。

**手机上**，底下有一条底栏（`components/Dock.vue`）：点一下翻过去，按住能拖着走，松手到哪一栏就去哪一栏；往下读时收成一小块，往回拨又展开。读到哪一节，顶上那颗按钮就写着哪一节的名字。

**动效**，字和内容不靠它，关掉以后画面一样，只是不动：

| 在哪里 | 怎么动 | 写在哪 |
| --- | --- | --- |
| 首页的山水 | 点一下荡开涟漪；冬天下雪、春天落花、夏天飘絮、秋天落叶，隔一阵飞过一队雁；安卓手机歪一歪，雪和月亮跟着偏 | `water.js`、`weather.js` |
| 首页的月亮 | 点一下换昼夜；玻璃版里能拖到山前面 | `Home.vue`、`water.js` |
| 卡片 | 手机上点一张，它就长成那一页，退回来再收回去 | `card.js` |
| 心得的书 | 书皮从左边掀开，退回来合上 | `card.js` |
| 搜索、菜单、目录、本页内容 | 从按下的那颗按钮里长出来，关掉缩回去 | `grow.js`、`grow.css` |
| 资格自查 | 结论重新写一遍；够线时飞起一队雁，取“雁塔题名”的意思 | `Eligibility.vue`、`weather.js` |
| 往下读 | 标题像写字一样显出来，段落浮上来，古迹一笔一笔画出来；滚得快就直接显示 | `show.js` |

系统里关了动画的人，默认什么都不动，首页山脚会多一颗“让山水动起来”的按钮，导航栏多一个“动”字，点了才放开，再点收回（`motion.js`）。网址后面加 `?motion` 也能放开，`?motion=0` 收回。新写的动效都放在 `@media (prefers-reduced-motion: no-preference)` 里，就会听这个开关。

**分享预览图**是 `docs/public/share.jpg`，把链接发给别人时会显示。首页大改以后要换一张，大小不变。

**字体**是思源宋体，只收了网站用到的字，在 `docs/.vitepress/theme/fonts/`。`song-400`、`song-600` 是全站用的；`home-400`、`home-600` 只收首页的字，小得多，从首页进来的人先用它，打开得快，等网页开完再悄悄下载整份的，翻到别的页面正好用上。平时加内容不用管，出现新字时构建会自动补上。新字攒多了可以重做一次，字体、字表和 `song.css` 会一起更新：

```bash
pip install fonttools brotli
python tools/font.py
```

**怎么断行**不用自己操心，别加空格或换行。每页大标题下面的引言、表格和下载说明里的文字、首页的几段短文，会按标点切成小块，尽量一行一句。日期和每段的最后一个词，不会拆到两行。哪一句太长，想指定在哪里断开，就在那里写一个 `|`，网页上不显示。做法在 `theme/phrase.js` 和 `config.mjs` 的 `tidy` 里。

**链接卡片**：把某一页的链接发到群里，卡片上的简介就是那一页大标题下面那段话，改了正文会跟着变。

改样式时留意四处：

- 线的深浅用 `stroke-opacity`，不用 `opacity`。看上去一样，但用后者，第一次打开首页要多等一秒。
- 微信和安卓能把网页的字单独调大，放大了几倍记在 `--tz` 里，竖排的大标题靠它保持原来的大小。
- 往下滚以后，网页最外层会记一个 `data-scrolled`，导航栏据此加底色。别换成类名，不然手机上滚动会顿一下。
- `docs/public/_headers` 让 Cloudflare 那边的样式、脚本和字体在浏览器里长期留着，再来时不用重新下载。

## 每年新简章出来以后

1. `docs/guide/index.md` 按新简章改，`Eligibility.vue` 里的百分比和年份一起改。
2. `DateRail.vue` 和 `people.js` 加一年。
3. `docs/files/index.md` 加上新简章和公示的原网页；新简章的 PDF 放进 `资料/官方文件/`。
4. 首页（`Home.vue`）里写着年份的几句一起改：“2026 年谁能报”“蓝色两层来自省内其他高校”“2026 年选拔已经结束，2027 年简章还没发布”，还有最下面的核对日期。

## 发布

网站同时放在两个地址，都从这个仓库的 `main` 分支自动构建。改完推送到 `main`，一两分钟后两边都会更新。

- **Cloudflare Pages**：https://zzu-songshan.pages.dev 。后台的构建命令是 `npm run build`，输出目录是 `docs/.vitepress/dist`，Node 版本读 `.node-version`。
- **GitHub Pages**：https://zzu-songshan.github.io 。由 `.github/workflows/pages.yml` 构建发布，仓库设置里 Pages 的来源要选 GitHub Actions。

想在本地看打包结果，运行 `npm run build`，结果在 `docs/.vitepress/dist`。以后如果改放到项目页（`用户名.github.io/仓库名/`），构建前把环境变量 `SITE_BASE` 设成 `/仓库名/`，前后都要有斜杠。

仓库地址填在 `docs/.vitepress/config.mjs` 开头的 `REPO`，导航栏的 GitHub 图标指向它。

`config.mjs` 里有几处是改 VitePress 的源码做的：给读屏软件的中文名称，刷新和返回时停在原来读到的地方，网慢时脚本晚到也不把人拉回顶上，断网时不误报网页不存在，搜索没下来时等有网了接着用。升级 VitePress 以后，构建时要是提示“对不上了”，照着提示去改。

站标是郑州大学校徽，取自郑大官网“文化标识”页（https://www.zzu.edu.cn/xxgk/whbs.htm）：导航栏里的校徽是会动的组件 `docs/.vitepress/theme/components/Emblem.vue`：校徽拆成外圈、“人”字、云带三张蒙版（同目录 `emblem/`），外圈转入、“人”字升起、云带扫过，深色模式自动反白；`docs/public/emblem-light.png` 和 `favicon.ico` 只用作浏览器标签页图标，后一个给只认这个名字的应用；`apple-touch-icon.png` 是同一枚校徽垫了底色，苹果手机添加到主屏幕时用。原来的“嵩”字印章在 `旧版页面备份/嵩字印章-icon.svg`。`旧版页面备份/` 是改版前的页面，已写进 `.gitignore`，不会被推上去。

## 不要放进来的东西

- 申请表、成绩单、获奖证书、学籍报告、简历、协议、微信截图、完整录取名单
- 带个人成绩和经历的面试稿、题库
- 别人写的笔记，除非作者同意公开；放进 `资料/` 前清空 Word 文档的“作者”属性
- 不允许对外传播的材料
- 任何人的姓名、电话、微信，除非本人同意
