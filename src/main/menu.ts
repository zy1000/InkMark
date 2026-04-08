import { Menu, BrowserWindow, app } from 'electron'

type WindowGetter = () => BrowserWindow | null

export function createMenu(getWindow: WindowGetter): void {
  const send = (action: string, ...args: unknown[]): void => {
    getWindow()?.webContents.send('menu:action', action, ...args)
  }

  const isMac = process.platform === 'darwin'

  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: '文件',
      submenu: [
        { label: '新建', accelerator: 'CmdOrCtrl+N', click: () => send('new-file') },
        { label: '打开文件...', accelerator: 'CmdOrCtrl+O', click: () => send('open-file') },
        { label: '打开文件夹...', accelerator: 'CmdOrCtrl+Shift+O', click: () => send('open-folder') },
        { type: 'separator' },
        { label: '保存', accelerator: 'CmdOrCtrl+S', click: () => send('save') },
        { label: '另存为...', accelerator: 'CmdOrCtrl+Shift+S', click: () => send('save-as') },
        { type: 'separator' },
        { label: '导出为 PDF...', click: () => send('export-pdf') },
        { label: '导出为 HTML...', click: () => send('export-html') },
        { type: 'separator' },
        isMac ? { role: 'close', label: '关闭' } : { label: '退出', accelerator: 'Alt+F4', click: () => app.quit() }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { label: '撤销', accelerator: 'CmdOrCtrl+Z', click: () => send('undo') },
        { label: '重做', accelerator: 'CmdOrCtrl+Shift+Z', click: () => send('redo') },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '复制' },
        { role: 'paste', label: '粘贴' },
        { type: 'separator' },
        { label: '查找', accelerator: 'CmdOrCtrl+F', click: () => send('find') },
        { label: '替换', accelerator: 'CmdOrCtrl+H', click: () => send('replace') }
      ]
    },
    {
      label: '视图',
      submenu: [
        { label: '切换侧边栏', accelerator: 'CmdOrCtrl+B', click: () => send('toggle-sidebar') },
        { type: 'separator' },
        { label: '所见即所得模式', accelerator: 'CmdOrCtrl+1', click: () => send('mode-wysiwyg') },
        { label: '源码模式', accelerator: 'CmdOrCtrl+2', click: () => send('mode-source') },
        { type: 'separator' },
        { label: '切换深色模式', accelerator: 'CmdOrCtrl+Shift+D', click: () => send('toggle-theme') },
        { type: 'separator' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { role: 'resetZoom', label: '重置缩放' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '全屏' },
        { role: 'toggleDevTools', label: '开发者工具', visible: false }
      ]
    },
    {
      label: '格式',
      submenu: [
        { label: '加粗', accelerator: 'CmdOrCtrl+B', click: () => send('format-bold') },
        { label: '斜体', accelerator: 'CmdOrCtrl+I', click: () => send('format-italic') },
        { label: '删除线', accelerator: 'CmdOrCtrl+Shift+X', click: () => send('format-strikethrough') },
        { type: 'separator' },
        { label: '标题 1', accelerator: 'CmdOrCtrl+Alt+1', click: () => send('format-heading', 1) },
        { label: '标题 2', accelerator: 'CmdOrCtrl+Alt+2', click: () => send('format-heading', 2) },
        { label: '标题 3', accelerator: 'CmdOrCtrl+Alt+3', click: () => send('format-heading', 3) },
        { label: '标题 4', accelerator: 'CmdOrCtrl+Alt+4', click: () => send('format-heading', 4) },
        { type: 'separator' },
        { label: '无序列表', click: () => send('format-bullet-list') },
        { label: '有序列表', click: () => send('format-ordered-list') },
        { label: '任务列表', click: () => send('format-task-list') },
        { type: 'separator' },
        { label: '行内代码', accelerator: 'CmdOrCtrl+E', click: () => send('format-code') },
        { label: '代码块', accelerator: 'CmdOrCtrl+Shift+K', click: () => send('format-code-block') },
        { label: '引用', accelerator: 'CmdOrCtrl+Shift+Q', click: () => send('format-blockquote') },
        { type: 'separator' },
        { label: '插入链接', accelerator: 'CmdOrCtrl+K', click: () => send('format-link') },
        { label: '插入图片', click: () => send('format-image') },
        { label: '插入表格', click: () => send('format-table') },
        { label: '插入分隔线', click: () => send('format-hr') }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '关于 MarkPreview',
          click: () => send('about')
        }
      ]
    }
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}
