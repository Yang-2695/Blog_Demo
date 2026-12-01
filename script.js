/* ============================================================
   dev.log — 交互逻辑
   纯原生 JavaScript，无依赖
   ------------------------------------------------------------
   想换成你自己的博客？只改下面两个配置即可：
     SITE  —— 个人信息、技能条、页脚链接
     POSTS —— 文章列表（正文用简易 Markdown 语法）
   标签会根据 POSTS 自动生成，无需手动维护。
   ============================================================ */

/* ===================== 1. 站点配置 ===================== */
const SITE = {
  name: 'Lin',
  handle: '@devlin',
  role: '全栈开发者 · 前端工程化 & 工具链折腾爱好者',
  desc: '写代码、拆轮子、记踩坑。这里存放我在 Web 开发、命令行工具和自动化脚本上的笔记，偶尔也聊聊效率工具与折腾心得。',
  since: '2021-06-01',
  info: {
    user: '@devlin',
    role: 'Full-stack Developer',
    location: 'Shenzhen, CN'
  },
  skills: [
    { name: 'JavaScript / TS', level: 92 },
    { name: 'CSS / 动画',        level: 84 },
    { name: 'Node.js',          level: 80 },
    { name: 'React / Vue',      level: 78 },
    { name: 'Git / Shell',      level: 86 },
    { name: '工程化 / CI',      level: 74 }
  ],
  links: [
    { label: 'GitHub',  url: 'https://github.com',          hint: '@devlin' },
    { label: 'Email',   url: 'mailto:hello@example.com',    hint: 'hello@example.com' },
    { label: 'RSS',     url: '#posts',                      hint: '/feed.xml' },
    { label: '掘金',    url: 'https://juejin.cn',           hint: '同步更新' }
  ]
};

/* ===================== 2. 文章数据 =====================
   正文语法（简易 Markdown）：
     ## 标题 / ### 小标题 / 普通段落 / - 无序列表 / 1. 有序列表
     > 引用 / --- 分隔线 / **加粗** / `行内代码`
     ~~~js ... ~~~ 代码块（支持 js / css / html / bash 等语言标签）
   ============================================================ */
const POSTS = [
  {
    id: 'intersection-observer',
    title: '用 IntersectionObserver 实现高性能滚动动画',
    date: '2026-11-24',
    readTime: '6 min',
    tags: ['JavaScript', '浏览器'],
    excerpt: '还在用 scroll 事件 + getBoundingClientRect 做滚动渐显？换成 IntersectionObserver，代码更短，主线程也更轻松。',
    content: [
      '## 问题从哪来',
      '',
      '给页面加「滚动到可见区域时淡入」效果，最常见的写法是监听 `scroll`，然后在回调里对每个元素调用 `getBoundingClientRect()`。元素一多，每一帧都会触发大量强制重排（layout thrashing），在低端机上掉帧非常明显。',
      '',
      '`IntersectionObserver` 把这个活交给了浏览器：你只管注册目标，可见性变化由浏览器在合适的时机异步通知你。',
      '',
      '## 最小可用实现',
      '',
      '~~~js',
      'const io = new IntersectionObserver((entries) => {',
      '  entries.forEach((entry) => {',
      '    if (entry.isIntersecting) {',
      '      entry.target.classList.add("visible");',
      '      io.unobserve(entry.target); // 只动画一次，及时解绑',
      '    }',
      '  });',
      '}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });',
      '',
      'document.querySelectorAll(".reveal").forEach((el) => io.observe(el));',
      '~~~',
      '',
      '几个参数的实际含义：',
      '',
      '- `threshold: 0.12` —— 元素露出 12% 才触发，避免刚冒头就动画',
      '- `rootMargin` 为负值 —— 相当于把视口底线往上收 40px，动画不会贴着屏幕边缘发生',
      '- `unobserve` —— 一次性动画必须解绑，否则 observer 会一直持有 DOM 引用',
      '',
      '## 两个容易踩的坑',
      '',
      '> 初始状态写在 CSS 里，不要写在 JS 里。否则脚本加载前元素会先「闪一下」再隐藏。',
      '',
      '二是动态插入的内容：筛选列表、无限滚动生成的新节点，需要重新 `observe()`。我一般把注册逻辑抽成一个函数，每次渲染完列表后调一次，而不是只在页面初始化时调。',
      '',
      '## 兼容性兜底',
      '',
      '~~~js',
      'if (!("IntersectionObserver" in window)) {',
      '  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));',
      '} else {',
      '  observeReveals(document);',
      '}',
      '~~~',
      '',
      '老浏览器直接降级为「全部显示」，比什么都不显示友好得多。另外记得尊重 `prefers-reduced-motion`，对晕动敏感的用户应该关闭位移动画。',
      '',
      '## 小结',
      '',
      '滚动相关的可见性判断，优先交给 Observer API；`scroll` 事件留给真正需要连续数值的场景（比如这个页面顶部的阅读进度条）。这个博客本身就是用这套方案写的，可以滚动试试看。'
    ].join('\n')
  },
  {
    id: 'css-subgrid',
    title: 'CSS Subgrid 实战：让嵌套布局真正对齐',
    date: '2026-11-12',
    readTime: '5 min',
    tags: ['CSS'],
    excerpt: '卡片里的标题、正文、按钮想和相邻卡片逐行对齐？以前要靠固定高度硬撑，现在一行 grid-template-rows: subgrid 就够了。',
    content: [
      '## 一个经典痛点',
      '',
      '一排三张卡片，每张卡片里都有「标题 / 描述 / 标签 / 按钮」四行。标题字数不一样时，下面几行就对不齐，页面看起来歪歪扭扭。',
      '',
      '过去的解法基本都是妥协：给标题设固定行数加 `min-height`，或者干脆把内容写死成同样长度。Subgrid 出现后，嵌套的网格可以继承父级的轨道定义。',
      '',
      '## 代码长这样',
      '',
      '~~~css',
      '.cards {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, 1fr);',
      '  grid-template-rows: auto auto auto 1fr;',
      '  gap: 16px;',
      '}',
      '',
      '.card {',
      '  display: grid;',
      '  grid-row: span 4;',
      '  grid-template-rows: subgrid; /* 关键：继承父级行轨道 */',
      '  gap: 0;',
      '}',
      '~~~',
      '',
      '要点是父网格先声明 4 条行轨道，子卡片用 `grid-row: span 4` 占满，再用 `subgrid` 让自己的四块内容落到**同一组**轨道上。于是所有卡片的第二行，都以最高的那个标题为基准对齐。',
      '',
      '## 注意细节',
      '',
      '- `subgrid` 只继承轨道，不继承 `gap`；想保留间距要在子网格里单独设置',
      '- 父级对应轴必须是显式轨道（`auto` 也算），`grid-auto-rows` 生成的隐式轨道无法被继承',
      '- 列方向同样支持：`grid-template-columns: subgrid`',
      '',
      '> Chrome 117+、Firefox 71+、Safari 16+ 均已支持。需要兼容旧版时，用 `@supports (grid-template-rows: subgrid)` 包一层新样式，旧浏览器走固定高度兜底。',
      '',
      '## 小结',
      '',
      'Subgrid 不是「又一个新属性」，而是补上了 Grid 缺失的一环：嵌套布局终于能和外层共享同一套坐标。写组件库、卡片列表、表单布局时尤其好用。'
    ].join('\n')
  },
  {
    id: 'tiny-markdown',
    title: '200 行手写一个 Markdown 解析器',
    date: '2026-10-28',
    readTime: '8 min',
    tags: ['JavaScript', '工具'],
    excerpt: '为了给这个博客的文章弹层做排版，我写了个够用就好的解析器。记录一下分块、行内替换和代码高亮的处理顺序。',
    content: [
      '## 为什么不用现成库',
      '',
      '博客只有几篇笔记，引入 `marked` 或 `markdown-it` 有点杀鸡用牛刀。而且文章内容完全由我自己写，不需要覆盖完整 CommonMark 规范，支持标题、列表、引用、代码块、行内代码和加粗就够了。',
      '',
      '## 整体思路：先分块，再行内',
      '',
      '解析器最容易写错的地方，是「一边扫描一边替换」导致二次污染。我的做法是分两步：',
      '',
      '1. 按换行切分，逐行识别块级结构，产出 HTML 片段数组',
      '2. 每个块内的文本，交给独立的 `inline()` 函数处理行内标记',
      '',
      '~~~js',
      'function inline(text) {',
      '  const codes = [];',
      '  let s = escapeHtml(text).replace(/`([^`]+)`/g, (m, c) => {',
      '    codes.push(c);',
      '    return "\\u0000" + (codes.length - 1) + "\\u0000";',
      '  });',
      '  s = s.replace(/\\*\\*([^*]+)\\*\\*/g, "<strong>$1</strong>");',
      '  return s.replace(/\\u0000(\\d+)\\u0000/g,',
      '    (m, i) => `<code class="inline-code">${codes[+i]}</code>`);',
      '}',
      '~~~',
      '',
      '行内代码要先用占位符保护起来，否则 `**加粗**` 的正则会去匹配代码片段里的内容，把代码本身改坏。这类「先保护、后替换、最后还原」的顺序，是手写解析器的核心技巧。',
      '',
      '## 代码块与高亮',
      '',
      '代码块我用 `~~~lang` 而不是三个反引号作分隔符 —— 这样文章数据可以用 JS 模板字符串存放，不用和反引号打架。高亮则用一个带捕获组的大正则一次扫完：',
      '',
      '~~~js',
      'const TOKEN = /(\\/\\/[^\\n]*)|("[^"]*")|\\b(const|let)\\b|\\b(\\d+)\\b/g;',
      '  |\\b(const|let|function|return|async|await)\\b|\\b(\\d+)\\b/g;',
      '~~~',
      '',
      '`String.replace` 只扫描原字符串一次，不会重新解析替换结果，所以生成出来的 `<span>` 标签不会被后续规则二次着色 —— 比「逐条正则叠加替换」安全得多。',
      '',
      '> 安全提醒：所有内容在拼进 HTML 之前都要 `escapeHtml`。我的文章是本地静态数据，如果将来要渲染用户输入，必须额外过滤链接协议，杜绝 `javascript:` 这类 XSS 向量。',
      '',
      '## 小结',
      '',
      '「够用就好」的解析器大概 200 行，覆盖 90% 的写作场景，还顺带把 XSS、转义、渲染顺序这些基础概念过了一遍。造轮子的价值往往不在轮子本身。'
    ].join('\n')
  },
  {
    id: 'git-rescue',
    title: 'Git 救命三件套：reflog、bisect 与 worktree',
    date: '2026-10-09',
    readTime: '7 min',
    tags: ['工具'],
    excerpt: '误删分支、线上出现来路不明的 bug、临时要切分支改 hotfix —— 这三个命令能把你从大部分「完蛋了」的瞬间捞回来。',
    content: [
      '## reflog：本地操作的后悔药',
      '',
      '`git reset --hard` 之后发现删错了？只要提交对象还在本地，reflog 就记得它。',
      '',
      '~~~bash',
      'git reflog                     # 找到误操作前的那个 hash',
      'git checkout -b rescue <hash> # 从那个位置拉回一条分支',
      '~~~',
      '',
      'reflog 记录的是 HEAD 的移动历史，连 `reset`、`rebase`、`amend` 都算。默认保留 90 天，且**只在本地**，别指望它救被强推覆盖的远端分支。',
      '',
      '## bisect：二分定位第一个坏提交',
      '',
      '「上周还好好的」是最难查的 bug。与其一个个 commit 手动 checkout，不如让 Git 帮你二分：',
      '',
      '~~~bash',
      'git bisect start',
      'git bisect bad HEAD        # 当前是坏的',
      'git bisect good v1.8.0     # 这个版本是好的',
      '# 每次 Git 切到中间提交，你只需验证并标记',
      'git bisect good   # 或 git bisect bad',
      'git bisect reset  # 查完回到原分支',
      '~~~',
      '',
      '如果验证能脚本化，直接 `git bisect run ./test.sh`，全程自动，几十个提交几秒钟定位完。',
      '',
      '## worktree：不用 stash 的并行开发',
      '',
      '正在改功能，突然要切到 main 修线上问题。`git stash` 能用，但工作区一堆未跟踪文件时很容易乱。更干净的做法是再开一个工作树：',
      '',
      '~~~bash',
      'git worktree add ../hotfix main',
      'cd ../hotfix && git checkout -b fix/payment',
      'git worktree remove ../hotfix   # 合并完删掉',
      '~~~',
      '',
      '两个目录共享同一个 `.git` 对象库，分支互不干扰，IDE 也能同时开着。',
      '',
      '> 一个习惯：危险操作前先 `git branch backup/$(date +%s)`。一条分支零成本，比事后翻 reflog 从容得多。',
      '',
      '## 小结',
      '',
      'Git 的大部分「高级技巧」其实都是同一件事：理解它保存了什么、什么时候会真正丢数据。reflog 管过去，bisect 管定位，worktree 管并行。'
    ].join('\n')
  },
  {
    id: 'node-streams',
    title: 'Node.js 流式处理 2GB 日志文件的踩坑记录',
    date: '2026-09-21',
    readTime: '9 min',
    tags: ['后端'],
    excerpt: '一次导出任务把内存吃到 1.5G 被 OOM kill。换成 stream + pipeline 之后，内存稳定在 40MB 左右，顺手记下几个坑。',
    content: [
      '## 起点：一个想当然的写法',
      '',
      '需求是从 2GB 的 Nginx 日志里筛出状态码为 500 的行并汇总。第一版我写了 `fs.readFileSync` 然后 `split("\\n")`，本地小文件跑得好好的，上生产直接被 OOM kill。',
      '',
      '问题很直白：把整个文件读进内存，再加上 split 产生的几百万个字符串数组，峰值内存是文件体积的好几倍。',
      '',
      '## 改成流',
      '',
      '~~~js',
      'const { createReadStream } = require("node:fs");',
      'const { createInterface } = require("node:readline");',
      'const { pipeline } = require("node:stream/promises");',
      '',
      'async function scan(file) {',
      '  let count = 0;',
      '  const rl = createInterface({',
      '    input: createReadStream(file, { highWaterMark: 64 * 1024 }),',
      '    crlfDelay: Infinity',
      '  });',
      '  for await (const line of rl) {',
      '    if (line.includes(" 500 ")) count++;',
      '  }',
      '  return count;',
      '}',
      '~~~',
      '',
      '`readline` 按行切分，配合 `for await` 一次只处理一行，内存恒定。注意 `crlfDelay: Infinity` —— 不设的话 CRLF 换行可能被拆成两行。',
      '',
      '## 三个坑',
      '',
      '- **背压**：自己用 `readStream.on("data")` 往数据库写，必须处理 `write()` 返回 false 并暂停读取，否则数据全堆在内存里。用 `pipeline()` 会自动处理背压',
      '- **错误传播**：`on("error")` 只挂在读取流上不够，写入端失败会静默丢失。这就是 `stream/promises` 的 `pipeline` 比事件式写法更省心的地方',
      '- **编码**：多字节字符可能被切在两个 chunk 边界上，用 `StringDecoder` 或设 `encoding: "utf8"` 处理',
      '',
      '> 实测：同一台 2C4G 机器，readFileSync 峰值 1.6GB 后被 kill；流式版本稳定在 38~45MB，耗时还短了约 20%（少了一次全量分配和 GC）。',
      '',
      '## 小结',
      '',
      '文件一大，「先读进来再处理」就是默认错误答案。Node 的流 API 看着繁琐，但 `pipeline` + `for await` 这套组合已经把大部分复杂度包掉了，日常够用。'
    ].join('\n')
  },
  {
    id: 'terminal-setup',
    title: '我的终端长这样：zsh + starship + 一堆别名',
    date: '2026-08-30',
    readTime: '4 min',
    tags: ['工具', '随记'],
    excerpt: '折腾终端大概是最没产出又最上瘾的事。记录一下当前这套配置，以及这个博客的暗色终端风格是从哪来的。',
    content: [
      '## 为什么还在折腾',
      '',
      '每天要盯八小时的东西，顺手一点就值回票价。我的原则只有两条：提示符信息密度要高，但启动必须快。',
      '',
      '## 当前配置',
      '',
      '~~~bash',
      '# ~/.zshrc 里的高频别名',
      'alias gs="git status -sb"',
      'alias gl="git log --oneline --graph -15"',
      'alias ll="ls -lah"',
      'alias mk="mkdir -p && cd"',
      'alias ports="lsof -i -P -n | grep LISTEN"',
      '~~~',
      '',
      '提示符用 `starship`，只保留目录、git 分支/状态、语言版本和耗时四项。配置里把 `format` 压到两行以内，超过三行的提示符在写代码时纯属干扰。',
      '',
      '配色取自一组偏冷的暗色方案：背景接近 `#080c10`，主强调色用荧光青绿 `#00ff9c`，次要信息用低饱和蓝灰。这个博客的 CSS 变量基本就是照搬过来的。',
      '',
      '## 一点体会',
      '',
      '- 别名别攒太多，记不住的等于没有；定期 `alias | wc -l` 自查',
      '- 插件是启动慢的头号元凶，装之前先想清楚是不是真的会用',
      '- 配置进 dotfiles 仓库，换机器一条命令还原，比手动备份靠谱',
      '',
      '> 折腾到此为止，该回去写业务代码了。',
      '',
      '## 小结',
      '',
      '工具链的意义不是好看，是把注意力成本降下来。当然，好看也是一部分意义。'
    ].join('\n')
  }
];

/* ===================== 3. 工具函数 ===================== */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 行内标记：`code` / **bold** / [text](url) */
function inline(text) {
  const codes = [];
  let s = escapeHtml(text).replace(/`([^`]+)`/g, (m, c) => {
    codes.push(c);
    return '\u0000' + (codes.length - 1) + '\u0000';
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1 <span class="dim">&#8599;</span></a>');
  return s.replace(/\u0000(\d+)\u0000/g,
    (m, i) => '<code class="inline-code">' + codes[Number(i)] + '</code>');
}

/** 极简代码高亮：一次扫描，捕获组决定颜色（各分支用 | 连接） */
const KEYWORDS = [
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
  'import', 'from', 'export', 'default', 'new', 'class', 'extends', 'async',
  'await', 'try', 'catch', 'throw', 'typeof', 'null', 'true', 'false',
  'undefined', 'def', 'in', 'of', 'do'
].join('|');

const TOKEN_RE = new RegExp([
  '(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)',                 // 1 注释
  '("(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\')',      // 2 字符串
  '\\b(' + KEYWORDS + ')\\b',                                // 3 关键字
  '\\b(\\d+(?:\\.\\d+)?)\\b',                               // 4 数字
  '(&lt;\\/?[a-zA-Z][\\w-]*)'                               // 5 HTML 标签
].join('|'), 'g');

/** 代码块专用转义：保留双引号，让字符串 token 仍可被识别 */
function escapeCode(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlight(code) {
  return escapeCode(code).replace(TOKEN_RE, (m, com, str, kw, num, tag) => {
    if (com) return '<span class="tok-com">' + com + '</span>';
    if (str) return '<span class="tok-str">' + str + '</span>';
    if (kw)  return '<span class="tok-key">' + kw + '</span>';
    if (num) return '<span class="tok-num">' + num + '</span>';
    if (tag) return '<span class="tok-tag">' + tag + '</span>';
    return m;
  });
}

function isBlockStart(line) {
  return /^(~~~|```)/.test(line.trim()) ||
         /^#{2,4}\s/.test(line) ||
         /^>\s?/.test(line) ||
         /^\s*[-*]\s+/.test(line) ||
         /^\s*\d+\.\s+/.test(line) ||
         /^---+\s*$/.test(line.trim()) ||
         /^\s*$/.test(line);
}

/** 简易 Markdown → HTML */
function renderMarkdown(md) {
  const lines = String(md).replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // 代码块（~~~ 或 ```）
    if (/^(~~~|```)/.test(line.trim())) {
      const lang = line.trim().replace(/^(~~~|```)/, '').trim() || 'text';
      const buf = [];
      i++;
      while (i < lines.length && !/^(~~~|```)/.test(lines[i].trim())) {
        buf.push(lines[i]);
        i++;
      }
      i++; // 跳过结束分隔符
      out.push('<div class="code-block"><span class="code-lang">' + escapeHtml(lang) +
               '</span><pre><code>' + highlight(buf.join('\n')) + '</code></pre></div>');
      continue;
    }
    if (/^\s*$/.test(line)) { i++; continue; }
    if (/^---+\s*$/.test(line.trim())) { out.push('<hr>'); i++; continue; }

    const h = line.match(/^(#{2,4})\s+(.*)$/);
    if (h) {
      const lv = Math.min(h[1].length, 4);
      out.push('<h' + lv + '>' + inline(h[2]) + '</h' + lv + '>');
      i++;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      out.push('<blockquote>' + inline(buf.join(' ')) + '</blockquote>');
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        buf.push(lines[i].replace(/^\s*[-*]\s+/, ''));
        i++;
      }
      out.push('<ul>' + buf.map(x => '<li>' + inline(x) + '</li>').join('') + '</ul>');
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        buf.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i++;
      }
      out.push('<ol>' + buf.map(x => '<li>' + inline(x) + '</li>').join('') + '</ol>');
      continue;
    }

    // 普通段落：合并连续文本行
    const buf = [];
    while (i < lines.length && !isBlockStart(lines[i])) {
      buf.push(lines[i]);
      i++;
    }
    if (buf.length) out.push('<p>' + inline(buf.join(' ')) + '</p>');
    else i++;
  }
  return out.join('\n');
}

/* ===================== 4. 状态与渲染 ===================== */
const state = { query: '', tag: '全部' };

function allTags() {
  return ['全部', ...Array.from(new Set(POSTS.flatMap(p => p.tags)))];
}

function tagCount(tag) {
  return tag === '全部' ? POSTS.length : POSTS.filter(p => p.tags.includes(tag)).length;
}

function renderTags() {
  $('#tagFilters').innerHTML = allTags().map(tag =>
    '<button class="tag-btn' + (tag === state.tag ? ' active' : '') +
    '" data-tag="' + escapeHtml(tag) + '" type="button">#' + escapeHtml(tag) +
    '<span class="tag-count">' + String(tagCount(tag)).padStart(2, '0') + '</span></button>'
  ).join('');
}

function filteredPosts() {
  const q = state.query.trim().toLowerCase();
  return POSTS.filter(p => {
    const matchTag = state.tag === '全部' || p.tags.includes(state.tag);
    const haystack = (p.title + ' ' + p.excerpt + ' ' + p.tags.join(' ') + ' ' + p.content).toLowerCase();
    return matchTag && (!q || haystack.includes(q));
  });
}

function renderPosts() {
  const list = filteredPosts();
  $('#postCount').textContent = '[ ' + String(list.length).padStart(2, '0') + ' ]';

  $('#postList').innerHTML = list.map((p, idx) =>
    '<button class="post-item reveal" type="button" data-id="' + escapeHtml(p.id) + '">' +
      '<span class="post-index">' + String(idx + 1).padStart(2, '0') + '.</span>' +
      '<span class="post-main">' +
        '<span class="post-top">' +
          '<span class="p-date">' + p.date + '</span>' +
          '<span class="p-sep">/</span><span>' + p.readTime + ' read</span>' +
          '<span class="p-sep">/</span><span>post-' + String(idx + 1).padStart(2, '0') + '.md</span>' +
        '</span>' +
        '<span class="post-title">' + escapeHtml(p.title) + '</span>' +
        '<span class="post-excerpt">' + escapeHtml(p.excerpt) + '</span>' +
        '<span class="post-tags">' + p.tags.map(t => '<span class="post-chip">#' + escapeHtml(t) + '</span>').join('') + '</span>' +
      '</span>' +
      '<span class="post-go" aria-hidden="true">&#8594;</span>' +
    '</button>'
  ).join('');

  $('#emptyState').hidden = list.length > 0;
  observeReveals($('#postList'));
}

/* ===================== 5. 文章弹层 ===================== */
let lastFocused = null;

function openPost(id) {
  const post = POSTS.find(p => p.id === id);
  if (!post) return;
  lastFocused = document.activeElement;

  $('#modalTitle').textContent = post.id + '.md — less';
  $('#modalMeta').innerHTML =
    '<span class="m-title">' + escapeHtml(post.title) + '</span>' +
    '<span>' + post.date + '</span>' +
    '<span>' + post.readTime + ' read</span>' +
    post.tags.map(t => '<span class="m-chip">#' + escapeHtml(t) + '</span>').join('') +
    '<span>// ' + post.content.split('\n').length + ' lines</span>';
  $('#modalContent').innerHTML = renderMarkdown(post.content);

  const modal = $('#postModal');
  modal.hidden = false;
  document.body.classList.add('modal-open');
  $('.modal-body', modal).scrollTop = 0;
  $('#modalClose').focus();
}

function closeModal() {
  const modal = $('#postModal');
  if (modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove('modal-open');
  if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
}

/* ===================== 6. 滚动渐显 / 进度条 ===================== */
let revealObserver = null;
function observeReveals(root = document) {
  const els = $$('.reveal:not(.visible)', root);
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
  }
  els.forEach(el => revealObserver.observe(el));
}

const sections = ['home', 'posts', 'about', 'contact'].map(id => document.getElementById(id));

function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  $('#progressBar').style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
  $('#backToTop').classList.toggle('show', y > 420);
  $('#topbar').classList.toggle('scrolled', y > 12);

  const probe = y + window.innerHeight * 0.35;
  let current = 'home';
  sections.forEach(sec => { if (sec && sec.offsetTop <= probe) current = sec.id; });
  $$('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.nav === current));
}

/* ===================== 7. 打字机效果 ===================== */
function typeWriter() {
  const el = $('#typewriter');
  const text = '> 系统就绪：' + POSTS.length + ' 篇笔记已载入。Happy hacking :)';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = text;
    return;
  }
  let i = 0;
  const tick = () => {
    el.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(tick, 55 + Math.random() * 45);
  };
  setTimeout(tick, 650);
}

/* ===================== 8. 站点信息填充 ===================== */
/** 按固定宽度生成 ASCII 横幅，避免手工数空格导致边框错位 */
function renderBanner() {
  const lines = [
    '>_ dev.log   ::   personal dev notebook',
    'build 0.9.3 ::   shipping & taking notes'
  ];
  const W = 58;
  const edge = '+' + '-'.repeat(W) + '+';
  const body = lines.map(l => '|  ' + l.padEnd(W - 4) + '  |').join('\n');
  $('#asciiBanner').textContent = [edge, body, edge].join('\n');
}

function initSite() {
  renderBanner();
  $('#heroName').innerHTML = escapeHtml(SITE.name) + ' <span class="accent">/</span> <span class="dim">' + escapeHtml(SITE.handle) + '</span>';
  $('#heroRole').textContent = SITE.role;
  $('#heroDesc').textContent = SITE.desc;

  $$('#fetchInfo [data-fetch]').forEach(el => {
    const key = el.dataset.fetch;
    if (SITE.info[key]) el.textContent = SITE.info[key];
  });

  const days = Math.max(1, Math.floor((Date.now() - new Date(SITE.since).getTime()) / 86400000));
  $('#uptime').textContent = days + ' days';

  $('#skillList').innerHTML = SITE.skills.map(s => {
    const total = 14;
    const filled = Math.round(total * s.level / 100);
    return '<li><span class="skill-name">' + escapeHtml(s.name) + '</span>' +
      '<span class="skill-bar">' + '█'.repeat(filled) +
      '<span class="off">' + '░'.repeat(total - filled) + '</span></span>' +
      '<span class="skill-pct">' + s.level + '%</span></li>';
  }).join('');

  $('#footerLinks').innerHTML = SITE.links.map(l =>
    '<a href="' + escapeHtml(l.url) + '"' +
    (l.url.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' +
    '<span>$ open ' + escapeHtml(l.label) + '</span>' +
    '<span><span class="dim">' + escapeHtml(l.hint) + '</span> <span class="l-arrow">&#8599;</span></span></a>'
  ).join('');

  $('#year').textContent = new Date().getFullYear();

  // 访客计数（仅本机 localStorage，纯装饰）
  try {
    const n = Number(localStorage.getItem('devlog_visits') || 0) + 1;
    localStorage.setItem('devlog_visits', String(n));
    $('#visitCount').textContent = String(n).padStart(4, '0');
  } catch (e) {
    $('#visitCount').textContent = '0001';
  }
}

/* ===================== 9. 事件绑定 ===================== */
function bindEvents() {
  // 搜索
  $('#searchInput').addEventListener('input', (e) => {
    state.query = e.target.value;
    renderPosts();
  });

  // 标签筛选（事件委托）
  $('#tagFilters').addEventListener('click', (e) => {
    const btn = e.target.closest('.tag-btn');
    if (!btn) return;
    state.tag = btn.dataset.tag;
    renderTags();
    renderPosts();
  });

  // 清空筛选
  $('#resetFilters').addEventListener('click', () => {
    state.query = '';
    state.tag = '全部';
    $('#searchInput').value = '';
    renderTags();
    renderPosts();
    $('#searchInput').focus();
  });

  // 打开文章（事件委托）
  $('#postList').addEventListener('click', (e) => {
    const item = e.target.closest('.post-item');
    if (item) openPost(item.dataset.id);
  });

  // 关闭弹层：关闭按钮 / 遮罩 / Esc
  $('#postModal').addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    const inField = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
    if (e.key === 'Escape') {
      if (!$('#postModal').hidden) closeModal();
      else if (inField && document.activeElement === $('#searchInput')) {
        document.activeElement.blur();
      }
    }
    if (e.key === '/' && !inField && $('#postModal').hidden) {
      e.preventDefault();
      $('#searchInput').focus();
    }
  });

  // 返回顶部
  $('#backToTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 滚动（rAF 节流）
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', onScroll);
}

/* ===================== 10. 启动 ===================== */
function init() {
  initSite();
  renderTags();
  renderPosts();
  observeReveals();
  bindEvents();
  onScroll();
  typeWriter();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
