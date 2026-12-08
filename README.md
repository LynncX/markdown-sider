<p align="center">
  <img src="design/markdown-sider.svg" width="96" height="96" alt="markdown-sider logo" />
</p>

# markdown-sider

在浏览器中直接渲染 Markdown 文件，附带 Outline / 文件树侧栏。基于 Manifest V3。

## 功能

- **Markdown 渲染**：直接打开 `.md` / `.mdx` / `.mkd` / `.markdown` / `.txt` 文件即渲染，支持标题、表格、任务列表、脚注、定义列表、emoji、上/下标、高亮/下划线等
- **数学公式**：KaTeX（行内 `$...$` 与块级 `$$...$$`）
- **图表**：Mermaid
- **代码高亮**：highlight.js（GitHub 亮/暗主题）
- **侧栏**：Outline（标题导航 + 滚动跟踪）与文件树（浏览本地目录、点击打开 md 文件），可拖拽调宽
- **主题**：auto / light / dark，代码块亮暗主题独立，正文 6 档字号
- **全局主题**：工具栏弹窗 → Global theme → 套印、蓝晒或变奏，刷新已打开的 Markdown 页面。侧栏、正文和弹窗统一换肤，支持亮/暗模式；切回 Classic 会恢复之前保存的 Markdown 样式。
- **自动刷新**：编辑文件后页面自动重渲染（轮询 + 指数退避）
- **居中排版**、打印样式

## 技术栈

WXT (MV3) + Vue 3 + TypeScript + UnoCSS；markdown-it 15 + KaTeX + mermaid + highlight.js + DOMPurify。

## 开发

```sh
pnpm install
pnpm dev        # dev 模式，加载 .output/chrome-mv3
pnpm build      # 生产构建
pnpm test       # 渲染管线冒烟测试
pnpm zip        # 打包 zip
```

## 安装

1. `pnpm install && pnpm build` — 构建产物在 `.output/chrome-mv3`（勿直接加载仓库根目录：其中的 node_modules 会让 Chrome 启动时全量扫描，导致严重卡顿）
2. 打开 `chrome://extensions`，开启"开发者模式"
3. "加载已解压的扩展程序" → 选择 `.output/chrome-mv3` 目录（文件选择器中可直接输入路径）
4. 在扩展详情页打开"允许访问文件网址"，否则本地文件与目录树不可用

测试样例：`../test-docs/`（demo.md 覆盖主要渲染特性；目录页测试文件树）。

## 目录结构

```
src/                     # 源码
  entrypoints/
    background.ts        # 安装时初始化默认设置
    content/             # 核心：渲染接管 + 侧栏
      lib/md.ts          # markdown-it 管线（插件注册、KaTeX、mermaid、高亮）
      lib/dirlist.ts     # 文件树：目录页解析
      lib/theme.ts       # 主题与字号
      lib/refresh.ts     # 自动刷新
      components/        # Outline / FolderTree / SidePanel
    popup/               # 工具栏弹窗（开关、主题、刷新）
  shared/defaults.ts     # 设置 schema 与默认值
scripts/patch-output.mjs # 构建后处理：转义控制字节，否则 Chrome 拒绝加载
design/                  # logo 与设计稿
.output/chrome-mv3/      # 构建产物（即"加载已解压的扩展程序"目录，不入库）
```

