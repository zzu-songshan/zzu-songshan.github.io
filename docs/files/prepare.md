---
title: 备考资料
checked: 2026 年 12 月 14 日
---

# 备考资料

一位 2025 级交流生（2026 年入选）备考时做的全部笔记，大多是和 AI 一起整理出来的。作者后来收到了绿色通道的通知，免了笔试机试，这些资料就留给下一届。下载以后按自己的进度改着用。

## 数学笔试

2026 年考微积分、线性代数和思维逻辑，100 分。

<div class="dls">
<Dl f="备考-数学/37天数学强化计划.docx" t="37 天数学强化计划" d="6 月 3 日到考前一天，每天的知识点、必做题和回炉题，每 6 天一次限时验收，最后 10 天只做模拟和错题" />
<Dl f="备考-数学/14天数学题目总表.docx" t="14 天数学题目总表" d="前 14 天做过的所有题，按知识点排好，附参考答案" />
<Dl f="备考-数学/14天数学综合复习试卷.pdf" t="综合复习试卷" d="14 天学完以后的一套自测卷" />
<Dl f="备考-数学/14天数学综合复习试卷-答案.docx" t="综合复习试卷答案" />
<Dl f="备考-数学/14天错题专项修复题-题目与答案.docx" t="错题专项修复题" d="根据自测卷的错题出的针对练习" />
</div>

## 编程机试

::: official 2025 年理论考核考生须知
机试用 ACM 竞赛平台考 C/C++，下午 14:00 到 17:00，共 3 小时。内容为“排序、查找、贪心、简单动态规划、DFS/BFS、数学知识模拟等”。“机试时允许携带任意资料（课本、笔记等），但不得携带手机、电脑等任何电子设备。”
:::

能带纸质资料进考场，所以这位交流生的准备分两条线：按 14 天计划刷洛谷，同时把做题时犯过的错编成一本纸质手册，考试时带进去翻。

### 14 天刷题计划

前 7 天练语法，后 7 天练考试范围里的算法，每天 2 到 4 道，一共 45 道（P1102 做两遍）。题号都能点开。

<div class="plan">

| 天 | 练什么 | 洛谷题目 |
| --- | --- | --- |
| 1 | 输入输出：默写标准 C++ 模板 | [P1001](https://www.luogu.com.cn/problem/P1001) A+B Problem<br>[P5703](https://www.luogu.com.cn/problem/P5703) 苹果采购<br>[P5704](https://www.luogu.com.cn/problem/P5704) 字母转换 |
| 2 | 顺序结构：int 和 double，输入输出格式，保留小数 | [P5705](https://www.luogu.com.cn/problem/P5705) 数字反转<br>[P5706](https://www.luogu.com.cn/problem/P5706) 再分肥宅水<br>[P5707](https://www.luogu.com.cn/problem/P5707) 上学迟到 |
| 3 | 分支：if、else if，多条件判断，三个数排序 | [P5710](https://www.luogu.com.cn/problem/P5710) 数的性质<br>[P5711](https://www.luogu.com.cn/problem/P5711) 闰年判断<br>[P5714](https://www.luogu.com.cn/problem/P5714) 肥胖问题<br>[P5715](https://www.luogu.com.cn/problem/P5715) 三位数排序 |
| 4 | 循环：for 循环和循环里的统计 | [P5718](https://www.luogu.com.cn/problem/P5718) 找最小值<br>[P5719](https://www.luogu.com.cn/problem/P5719) 分类平均<br>[P5720](https://www.luogu.com.cn/problem/P5720) 一尺之棰<br>[P5722](https://www.luogu.com.cn/problem/P5722) 数列求和 |
| 5 | 数组入门：存数，最大最小值，判断质数 | [P5723](https://www.luogu.com.cn/problem/P5723) 质数口袋<br>[P5724](https://www.luogu.com.cn/problem/P5724) 求极差<br>[P5726](https://www.luogu.com.cn/problem/P5726) 打分<br>[P5727](https://www.luogu.com.cn/problem/P5727) 冰雹猜想 |
| 6 | 数组进阶：正序倒序，统计，去重，排序 | [P1427](https://www.luogu.com.cn/problem/P1427) 小鱼的数字游戏<br>[P1046](https://www.luogu.com.cn/problem/P1046) 陶陶摘苹果<br>[P1428](https://www.luogu.com.cn/problem/P1428) 小鱼比可爱<br>[P1059](https://www.luogu.com.cn/problem/P1059) 明明的随机数 |
| 7 | 结构体、排序、简单查找 | [P5740](https://www.luogu.com.cn/problem/P5740) 最厉害的学生<br>[P1093](https://www.luogu.com.cn/problem/P1093) 奖学金<br>[P1102](https://www.luogu.com.cn/problem/P1102) A-B 数对 |
| 8 | 字符串基础 | [P5733](https://www.luogu.com.cn/problem/P5733) 自动修正<br>[P5734](https://www.luogu.com.cn/problem/P5734) 文字处理软件<br>[P1553](https://www.luogu.com.cn/problem/P1553) 数字反转（升级版） |
| 9 | 函数与数论基础 | [P5736](https://www.luogu.com.cn/problem/P5736) 质数筛<br>[P5737](https://www.luogu.com.cn/problem/P5737) 闰年展示<br>[P5739](https://www.luogu.com.cn/problem/P5739) 计算阶乘 |
| 10 | 二分查找。P1102 第 7 天做过，这次用二分再做一遍 | [P2249](https://www.luogu.com.cn/problem/P2249) 查找<br>[P1102](https://www.luogu.com.cn/problem/P1102) A-B 数对<br>[P1678](https://www.luogu.com.cn/problem/P1678) 烦恼的高考志愿 |
| 11 | 排序和贪心入门 | [P1223](https://www.luogu.com.cn/problem/P1223) 排队接水<br>[P1094](https://www.luogu.com.cn/problem/P1094) 纪念品分组<br>[P1208](https://www.luogu.com.cn/problem/P1208) 混合牛奶 |
| 12 | DFS 入门。不求全部 AC，先掌握 DFS 模板 | [P1605](https://www.luogu.com.cn/problem/P1605) 迷宫<br>[P1036](https://www.luogu.com.cn/problem/P1036) 选数<br>[P2036](https://www.luogu.com.cn/problem/P2036) PERKET |
| 13 | BFS 入门。题少，每道都要彻底搞懂 | [P1135](https://www.luogu.com.cn/problem/P1135) 奇怪的电梯<br>[P1443](https://www.luogu.com.cn/problem/P1443) 马的遍历 |
| 14 | 简单 DP 入门。只理解三种：`dp[i]`、`dp[i][j]`、背包 `dp[j]` | [P1216](https://www.luogu.com.cn/problem/P1216) 数字三角形<br>[P1002](https://www.luogu.com.cn/problem/P1002) 过河卒<br>[P1048](https://www.luogu.com.cn/problem/P1048) 采药 |

</div>

对照考试范围：排序在第 6、7、11 天，查找在第 7、10 天，贪心在第 11 天，DFS 和 BFS 在第 12、13 天，简单动态规划在第 14 天，数学模拟散在第 2、5、9 天。

### 边做题边编一本纸质手册

作者的做法分四步，用到的提示词都在下面的下载里。

1. **每天做完题**，把当天和 AI 的提问、错误代码、纠正过程发给它，整理成固定的五块：题目清单、能直接复用的代码模板、自己的易错点、不值得打印的内容、最终打印版。
2. **几天合并一次**，按知识点归类，重复的删掉，每道题标上“已掌握、需二刷、需重学”。
3. **定期删减**。作者给自己留的备忘是：题做多了，早期那些基础错误不会再犯，就让 AI 对照自己写的代码，把这些从手册里删掉。手册越做越薄，留下的都是真会错的地方。
4. **只打印最后一块**。题目背景、完整题解、长推导都不进手册，每个模板只留最小代码片段、适用场景和易错点。

### 手册摘录：先判断题目对象，再决定写法

作者从前 6 道题里整理出的速查表，看到题先对一下：

| 题目特征 | 优先写法 | 容易错在哪 |
| --- | --- | --- |
| 输入能放进 int，结果可能很大 | `long long` | a、b 是 int 时，`a * b` 先按 int 算，已经溢出 |
| 单个字母转大写 | `char` 加 `toupper` | `toupper` 返回 int，输出要写 `(char)toupper(ch)` |
| 123.4 变成 4.321 这种原样倒序 | `string` 加 `reverse` | 别当成 double 拆位，小数点也只是一个字符 |
| 保留三位小数 | `fixed << setprecision(3)` | 只写 `setprecision(3)` 是三位有效数字 |
| 除不尽就多算一个 | `(a + b - 1) / b` | 两个 int 相除默认向下取整 |
| 时间 HH:MM | 先转成总分钟，最后拆回小时和分钟 | 直接凑公式会出现 7:60；小时和分钟都要补零 |

考前扫一眼的几句：

- 先看题目对象是整数、字符、字符串、实数还是时间，再动手写。
- 看到乘法估最大值，看到除法想取整方向，看到时间先转总分钟。
- 提交前确认语言选的是 C++17。
- AC 不是终点，把更短、更通用的写法记进手册。

### 下载

<div class="dls">
<Dl f="备考-机试/机试笔记整合版-P1001至P5707.docx" t="机试笔记整合版" d="前 6 道题的两份笔记合并去重后的版本，有速查表和打印版，先看这份" />
<Dl f="备考-机试/纸质手册笔记-P1001至P5707.docx" t="纸质手册笔记" d="第 1、2 天的 6 道题，按五块结构整理" />
<Dl f="备考-机试/草稿大本.docx" t="草稿大本" d="同一批题按知识点归类，标了掌握状态" />
<Dl f="备考-机试/写给14天后的自己.txt" t="写给 14 天后的自己" d="一段备忘：题做得越多，笔记就该删得越精" />
</div>

<details class="more">
<summary>C++ 练习代码，17 个</summary>
<div class="dls mini">
<Dl f="备考-机试/C++练习代码/动态数组的输入输出.cpp" />
<Dl f="备考-机试/C++练习代码/增删查改.cpp" />
<Dl f="备考-机试/C++练习代码/结构体struct.cpp" />
<Dl f="备考-机试/C++练习代码/所有形式的反转字符串.cpp" />
<Dl f="备考-机试/C++练习代码/删去重复的.cpp" />
<Dl f="备考-机试/C++练习代码/map计数.cpp" />
<Dl f="备考-机试/C++练习代码/往前.cpp" />
<Dl f="备考-机试/C++练习代码/质数.cpp" />
<Dl f="备考-机试/C++练习代码/递归return.cpp" />
<Dl f="备考-机试/C++练习代码/DFS.cpp" />
<Dl f="备考-机试/C++练习代码/DFS+质数.cpp" />
<Dl f="备考-机试/C++练习代码/DFS+ 至少选择一种.cpp" />
<Dl f="备考-机试/C++练习代码/lower_bound二分查找+不同于find.cpp" />
<Dl f="备考-机试/C++练习代码/upper_bound和lower_bound.cpp" />
<Dl f="备考-机试/C++练习代码/贪心算法.cpp" />
<Dl f="备考-机试/C++练习代码/贪心+pair.cpp" />
<Dl f="备考-机试/C++练习代码/贪心+双指针+排序.cpp" />
</div>
</details>

<details class="more">
<summary>让 AI 帮你整理笔记的提示词，3 个</summary>

上面四步用的提示词。在做题的那段对话末尾接着发，AI 会根据前面的提问和错误来整理。

<div class="dls mini">
<Dl f="备考-机试/让AI整理笔记的提示词/14天学习规划→洛谷.txt" t="每天整理成五块" />
<Dl f="备考-机试/让AI整理笔记的提示词/草稿大本.txt" t="按知识点归类" />
<Dl f="备考-机试/让AI整理笔记的提示词/机试笔记整合.txt" t="合并去重成整合版" />
</div>
</details>

## 好用的网站

14 天做完，再按洛谷的官方题单补题量。题单和考试范围基本对得上，每个题单先做前一半。

| 范围 | 题单 |
| --- | --- |
| 基础语法 | [入门 1 到 5](https://www.luogu.com.cn/training/100) |
| 数学模拟 | [模拟与高精度](https://www.luogu.com.cn/training/106) |
| 排序 | [排序](https://www.luogu.com.cn/training/107) |
| 查找 | [二分查找与二分答案](https://www.luogu.com.cn/training/111) |
| 贪心 | [贪心](https://www.luogu.com.cn/training/110) |
| 递推、简单动态规划 | [递推与递归](https://www.luogu.com.cn/training/109) |
| DFS、BFS | [搜索](https://www.luogu.com.cn/training/112) |

- 知识点看不懂，查 [OI Wiki](https://oi-wiki.org/)。
- 想要有人一步步带着做，看[代码随想录](https://programmercarl.com/)。
- 想按考试的样子模拟，做[牛客](https://ac.nowcoder.com/)的新生赛和小白月赛，或者 [PTA](https://pintia.cn/) 上的题集。

## 面试

面试没有统一的资料。两位交流生都说，老师主要顺着你的 PPT 问，再问一些基础。先读这两篇：

- [我是走绿色通道进来的](/stories/2026-green)
- [如果你在纠结，那就报吧](/stories/2025-exchange)
