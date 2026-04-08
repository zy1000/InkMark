import { ipcMain, dialog, BrowserWindow } from 'electron'
import { readFileContent, writeFileContent, readDirectory } from './services/file'
import { addRecentFile, getRecentFiles, clearRecentFiles } from './services/recent'
import { exportToPdf, exportToHtml } from './services/export'

type WindowGetter = () => BrowserWindow | null

export function setupIpc(getWindow: WindowGetter): void {
  ipcMain.handle('dialog:openFile', async () => {
    const win = getWindow()
    if (!win) return null

    const result = await dialog.showOpenDialog(win, {
      properties: ['openFile'],
      filters: [
        { name: 'Markdown', extensions: ['md', 'markdown', 'mdown', 'mkd', 'mkdn', 'txt'] },
        { name: '所有文件', extensions: ['*'] }
      ]
    })

    if (result.canceled || result.filePaths.length === 0) return null

    const filePath = result.filePaths[0]
    const content = await readFileContent(filePath)
    addRecentFile(filePath)
    return { filePath, content }
  })

  ipcMain.handle('dialog:openFolder', async () => {
    const win = getWindow()
    if (!win) return null

    const result = await dialog.showOpenDialog(win, {
      properties: ['openDirectory']
    })

    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })

  ipcMain.handle('file:read', async (_event, filePath: string) => {
    const content = await readFileContent(filePath)
    addRecentFile(filePath)
    return content
  })

  ipcMain.handle('file:save', async (_event, filePath: string, content: string) => {
    await writeFileContent(filePath, content)
    addRecentFile(filePath)
    return true
  })

  ipcMain.handle('dialog:saveFile', async (_event, content: string) => {
    const win = getWindow()
    if (!win) return null

    const result = await dialog.showSaveDialog(win, {
      filters: [
        { name: 'Markdown', extensions: ['md'] },
        { name: '所有文件', extensions: ['*'] }
      ]
    })

    if (result.canceled || !result.filePath) return null

    await writeFileContent(result.filePath, content)
    addRecentFile(result.filePath)
    return { filePath: result.filePath }
  })

  ipcMain.handle('file:readDir', async (_event, dirPath: string) => {
    return readDirectory(dirPath)
  })

  ipcMain.handle('recent:get', () => {
    return getRecentFiles()
  })

  ipcMain.handle('recent:clear', () => {
    clearRecentFiles()
    return true
  })

  ipcMain.handle('export:pdf', async (_event, htmlContent: string, outputPath?: string) => {
    const win = getWindow()
    if (!win) return null
    return exportToPdf(win, htmlContent, outputPath)
  })

  ipcMain.handle('export:html', async (_event, htmlContent: string, outputPath?: string) => {
    const win = getWindow()
    if (!win) return null
    return exportToHtml(win, htmlContent, outputPath)
  })

  ipcMain.handle('window:setTitle', (_event, title: string) => {
    const win = getWindow()
    if (win) win.setTitle(title)
  })
}
