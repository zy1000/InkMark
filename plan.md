---
name: Markdown Editor Desktop App
overview: 基于 Electron + React + TypeScript 构建一款类似 Typora 的现代化 Markdown 所见即所得编辑器，支持 Windows 桌面运行，具备 WYSIWYG 编辑、文件管理、主题切换、导出等完整功能。
todos:
  - id: phase1-scaffold
    content: 阶段一：项目初始化 - electron-vite 脚手架、React + TS 配置、基础依赖安装
    status: pending
  - id: phase1-layout
    content: 阶段一：主窗口布局 - 侧边栏 + 编辑区 + 工具栏 + 状态栏的响应式布局
    status: pending
  - id: phase1-milkdown
    content: 阶段一：Milkdown WYSIWYG 编辑器集成与配置
    status: pending
  - id: phase1-codemirror
    content: 阶段一：CodeMirror 6 源码模式集成与模式切换
    status: pending
  - id: phase1-file-ops
    content: 阶段一：文件操作 - 打开/保存/另存为，原生菜单栏
    status: pending
  - id: phase2-filetree
    content: 阶段二：文件树侧边栏 + 大纲导航
    status: pending
  - id: phase2-theme
    content: 阶段二：深色/浅色主题切换系统
    status: pending
  - id: phase2-extensions
    content: 阶段二：代码高亮(Shiki) + 数学公式(KaTeX) + Mermaid 图表
    status: pending
  - id: phase2-table-image
    content: 阶段二：表格编辑 + 图片粘贴拖拽 + 搜索替换
    status: pending
  - id: phase3-polish
    content: 阶段三：自动保存、最近文件、字数统计、导出PDF/HTML、快捷键、打包发布
    status: pending
isProject: false
---

# 现代化 Markdown 桌面编辑器 - 技术方案

## 技术选型

### 核心框架
- **桌面壳**：Electron 33+（稳定、生态好、Windows 兼容性最佳）
- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite + electron-builder（开发快、打包方便）
- **脚手架**：electron-vite（专为 Electron + Vite 设计，开箱即用）

### 编辑器引擎（核心）
- **WYSIWYG 模式**：Milkdown（基于 ProseMirror，专为 Markdown 所见即所得设计）
  - 支持内联渲染，打字时自动将 Markdown 语法渲染为富文本
  - 插件架构，易扩展
- **源码模式**：CodeMirror 6（轻量、高性能代码编辑器）
  - 支持 Markdown 语法高亮
  - 两种模式可一键切换

### UI 组件库与样式
- **组件库**：Ant Design 5（菜单、对话框、设置面板等 UI 元素）
- **样式**：Tailwind CSS 4（快速布局、响应式、主题定制）
- **图标**：Lucide React（现代简洁图标）

### Markdown 相关
- **代码高亮**：Shiki（VS Code 同款高亮引擎，效果好）
- **数学公式**：KaTeX（渲染快、体积小）
- **图表**：Mermaid（流程图、时序图等）
- **导出 PDF**：electron 内置 printToPDF

---

## 应用架构

```mermaid
graph TB
    subgraph electron_main [Electron Main Process]
        FileSystem[文件系统操作]
        WindowMgr[窗口管理]
        MenuBar[原生菜单栏]
        AutoSave[自动保存]
        RecentFiles[最近文件管理]
        ExportService[导出服务]
    end

    subgraph electron_renderer [Electron Renderer Process]
        subgraph ui_layer [UI Layer - React]
            Sidebar[侧边栏]
            Toolbar[工具栏]
            StatusBar[状态栏]
            SettingsPanel[设置面板]
        end

        subgraph editor_core [Editor Core]
            WYSIWYGMode[WYSIWYG模式 - Milkdown]
            SourceMode[源码模式 - CodeMirror6]
            ModeSwitch[模式切换器]
        end

        subgraph features [功能模块]
            FileTree[文件树]
            Outline[大纲导航]
            Search[搜索替换]
            ThemeMgr[主题管理]
            ImageHandler[图片处理]
        end
    end

    electron_main <-->|IPC通信| electron_renderer
```

---

## 功能清单

### 第一阶段 - 核心骨架
1. Electron 项目初始化（electron-vite + React + TS）
2. 主窗口布局：侧边栏 + 编辑区 + 状态栏
3. Milkdown 编辑器集成（WYSIWYG 模式）
4. CodeMirror 6 集成（源码模式）
5. WYSIWYG / 源码模式一键切换
6. 本地 .md 文件的打开、保存、另存为
7. 原生菜单栏（文件、编辑、视图、帮助）

### 第二阶段 - 功能完善
8. 文件树侧边栏（打开文件夹，浏览目录结构）
9. 大纲/目录导航（TOC，根据标题层级自动生成）
10. 深色 / 浅色主题切换
11. 代码块语法高亮（Shiki）
12. 数学公式渲染（KaTeX）
13. Mermaid 图表渲染
14. 表格编辑支持
15. 图片粘贴 / 拖拽插入
16. 搜索与替换

### 第三阶段 - 体验打磨
17. 自动保存 + 未保存提示
18. 最近打开文件列表
19. 字数统计 / 阅读时间（状态栏）
20. 导出为 PDF / HTML
21. 自定义 CSS 主题
22. 快捷键系统（加粗、斜体、标题等）
23. 拖拽打开文件
24. Windows 文件关联（双击 .md 文件直接打开）
25. 打包发布（electron-builder，生成 .exe 安装包）

---

## 项目目录结构

```
mark-preview/
├── electron.vite.config.ts        # electron-vite 配置
├── package.json
├── tsconfig.json
├── resources/                     # 应用图标等资源
│   └── icon.png
├── src/
│   ├── main/                      # Electron 主进程
│   │   ├── index.ts               # 主进程入口
│   │   ├── menu.ts                # 原生菜单
│   │   ├── ipc.ts                 # IPC 通信处理
│   │   └── services/
│   │       ├── file.ts            # 文件读写服务
│   │       ├── recent.ts          # 最近文件管理
│   │       ├── export.ts          # 导出服务
│   │       └── auto-save.ts       # 自动保存
│   ├── preload/                   # 预加载脚本
│   │   └── index.ts               # 暴露安全 API 给渲染进程
│   └── renderer/                  # 渲染进程（React 应用）
│       ├── index.html
│       ├── main.tsx               # React 入口
│       ├── App.tsx                # 根组件
│       ├── components/
│       │   ├── layout/
│       │   │   ├── Sidebar.tsx        # 侧边栏容器
│       │   │   ├── Toolbar.tsx        # 顶部工具栏
│       │   │   └── StatusBar.tsx      # 底部状态栏
│       │   ├── editor/
│       │   │   ├── MilkdownEditor.tsx # WYSIWYG 编辑器
│       │   │   ├── CodeMirrorEditor.tsx # 源码编辑器
│       │   │   └── EditorContainer.tsx # 编辑器容器（模式切换）
│       │   ├── sidebar/
│       │   │   ├── FileTree.tsx       # 文件树
│       │   │   └── Outline.tsx        # 大纲导航
│       │   └── common/
│       │       ├── SearchDialog.tsx   # 搜索替换
│       │       └── SettingsDrawer.tsx # 设置面板
│       ├── hooks/
│       │   ├── useFile.ts         # 文件操作 hook
│       │   ├── useTheme.ts        # 主题管理 hook
│       │   └── useEditor.ts       # 编辑器状态 hook
│       ├── stores/
│       │   └── editor-store.ts    # Zustand 状态管理
│       ├── styles/
│       │   ├── globals.css        # 全局样式
│       │   ├── themes/
│       │   │   ├── light.css      # 浅色主题
│       │   │   └── dark.css       # 深色主题
│       │   └── markdown.css       # Markdown 渲染样式
│       └── utils/
│           ├── markdown.ts        # Markdown 处理工具
│           └── ipc.ts             # IPC 通信封装
└── build/                         # 打包配置
    └── installer.nsh              # Windows 安装器配置
```

---

## 关键依赖

```json
{
  "dependencies": {
    "react": "^18",
    "react-dom": "^18",
    "@milkdown/core": "latest",
    "@milkdown/preset-commonmark": "latest",
    "@milkdown/preset-gfm": "latest",
    "@milkdown/plugin-listener": "latest",
    "@milkdown/theme-nord": "latest",
    "@codemirror/lang-markdown": "latest",
    "@codemirror/view": "latest",
    "antd": "^5",
    "zustand": "latest",
    "lucide-react": "latest",
    "shiki": "latest",
    "katex": "latest",
    "mermaid": "latest"
  },
  "devDependencies": {
    "electron": "^33",
    "electron-vite": "latest",
    "electron-builder": "latest",
    "typescript": "^5",
    "tailwindcss": "^4",
    "@types/react": "^18"
  }
}
```

---

## 界面布局草图

```
+------------------------------------------------------+
|  [文件] [编辑] [视图] [格式] [帮助]    原生菜单栏     |
+------------------------------------------------------+
|  [B] [I] [H1~H6] [链接] [图片] [代码] [表格] | 工具栏 |
+--------+------------------------------------+--------+
|        |                                    |        |
| 文件树  |        编辑 / 预览区域              | 大纲   |
|        |                                    |        |
| folder |   # 标题                           | H1 标题|
|  ├ a.md|   正文内容...                       |  H2 xx |
|  ├ b.md|   **加粗** *斜体*                   |  H2 yy |
|  └ img/|   ```code block```                 | H1 标题|
|        |   数学公式、表格、图表...             |        |
|        |                                    |        |
+--------+------------------------------------+--------+
| 字数: 1234 | 行: 42 | UTF-8 | WYSIWYG模式   状态栏  |
+------------------------------------------------------+
```

---

## 实施建议

- **阶段一**预计工作量最大，重点是把 Milkdown 和 CodeMirror 6 跑通，以及 Electron 主进程的文件操作。建议先把编辑器核心做好再铺功能。
- **状态管理**使用 Zustand，轻量且适合这种中等复杂度应用。
- **IPC 通信**统一封装，主进程处理所有文件系统操作，渲染进程通过 preload 暴露的 API 调用。
- **主题系统**用 CSS 变量实现，方便后续扩展自定义主题。
