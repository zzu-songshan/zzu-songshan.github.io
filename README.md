# 嵩山班考入攻略

写给河南省内高校大一学生的分享网站。用 VitePress 搭建，页面是 `docs/` 里的 Markdown，可下载的文件在 `资料/`。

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
| 首页每年人数图 | `docs/.vitepress/theme/components/Strata.vue` |
| 规则速览、自查 | `docs/guide/`、`components/Eligibility.vue` |
| 历年日期 | `components/DateRail.vue` |
| 官方文件链接 | `docs/files/index.md` |
| 下载文件 | 放进 `资料/`，再在 `docs/files/prepare.md` 加一行 `<Dl f="文件夹/文件名" t="标题" d="一句说明" />` |
| 心得文章 | `docs/stories/`，新增一篇后在 `docs/stories/index.md` 的列表和 `config.mjs` 的侧边栏各加一条 |
| 导航和侧边栏 | `docs/.vitepress/config.mjs` |

每页开头的 `checked` 是核对日期，会显示在页脚。改了规定类内容就一起更新。

四种来源标签这样写：

```md
::: official 2026 年省内简章
简章、公示和政策文件里写明的内容。
:::
```

`official` 官方，`story` 亲历，`advice` 建议，`verify` 待核实。

## 换画

首页和内页的山水是 `tools/paint.py` 画的，没有用外部图片。改里面的颜料、山峰位置或随机种子，再运行：

```bash
python tools/paint.py    # 需要 numpy、scipy、pillow，约一分半钟
```

白天和月夜两版会一起更新到 `docs/public/art/`。内页顶部是同一幅长卷，按侧边栏顺序每页露出一段。

## 每年新简章出来以后

1. `docs/guide/index.md` 按新简章改，`Eligibility.vue` 里的百分比和年份一起改。
2. `DateRail.vue` 和 `Strata.vue` 加一年。
3. `docs/files/index.md` 加上新简章和公示的原网页；新简章的 PDF 放进 `资料/官方文件/`。
4. 首页“2026 年选拔已经结束，2027 年简章还没发布”这一句要改。

## 发布

网站同时放在两个地址，都从这个仓库的 `main` 分支自动构建。改完推送到 `main`，一两分钟后两边都会更新。

- **Cloudflare Pages**：https://zzu-songshan.pages.dev 。后台的构建命令是 `npm run build`，输出目录是 `docs/.vitepress/dist`，Node 版本读 `.node-version`。
- **GitHub Pages**：https://zzu-songshan.github.io 。由 `.github/workflows/pages.yml` 构建发布，仓库设置里 Pages 的来源要选 GitHub Actions。

想在本地看打包结果，运行 `npm run build`，结果在 `docs/.vitepress/dist`。以后如果改放到项目页（`用户名.github.io/仓库名/`），构建前把环境变量 `SITE_BASE` 设成 `/仓库名/`，前后都要有斜杠。

仓库地址填在 `docs/.vitepress/config.mjs` 开头的 `REPO`，导航栏的 GitHub 图标指向它。

站标是郑州大学校徽，取自郑大官网“文化标识”页（https://www.zzu.edu.cn/xxgk/whbs.htm）：导航栏里的校徽是会动的组件 `docs/.vitepress/theme/components/Emblem.vue`：校徽拆成外圈、“人”字、云带三张蒙版（同目录 `emblem/`），外圈转入、“人”字升起、云带扫过，深色模式自动反白；`docs/public/emblem-light.png` 只用作浏览器标签页图标。原来的“嵩”字印章在 `旧版页面备份/嵩字印章-icon.svg`。`旧版页面备份/` 是改版前的页面，已写进 `.gitignore`，不会被推上去。

## 不要放进来的东西

- 申请表、成绩单、获奖证书、学籍报告、简历、协议、微信截图、完整录取名单
- 带个人成绩和经历的面试稿、题库
- 别人写的笔记，除非作者同意公开；放进 `资料/` 前清空 Word 文档的“作者”属性
- 不允许对外传播的材料
- 任何人的姓名、电话、微信，除非本人同意
