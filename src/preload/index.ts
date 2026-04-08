import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  openFile: (): Promise<{ filePath: string; content: string } | null> =>
    ipcRenderer.invoke('dialog:openFile'),

  openFolder: (): Promise<string | null> =>
    ipcRenderer.invoke('dialog:openFolder'),

  readFile: (filePath: string): Promise<string> =>
    ipcRenderer.invoke('file:read', filePath),

  saveFile: (filePath: string, content: string): Promise<boolean> =>
    ipcRenderer.invoke('file:save', filePath, content),

  saveFileAs: (content: string): Promise<{ filePath: string } | null> =>
    ipcRenderer.invoke('dialog:saveFile', content),

  readDir: (dirPath: string): Promise<FileEntry[]> =>
    ipcRenderer.invoke('file:readDir', dirPath),

  getRecentFiles: (): Promise<string[]> =>
    ipcRenderer.invoke('recent:get'),

  clearRecentFiles: (): Promise<boolean> =>
    ipcRenderer.invoke('recent:clear'),

  exportPdf: (htmlContent: string, outputPath?: string): Promise<string | null> =>
    ipcRenderer.invoke('export:pdf', htmlContent, outputPath),

  exportHtml: (htmlContent: string, outputPath?: string): Promise<string | null> =>
    ipcRenderer.invoke('export:html', htmlContent, outputPath),

  setTitle: (title: string): Promise<void> =>
    ipcRenderer.invoke('window:setTitle', title),

  onMenuAction: (callback: (action: string, ...args: unknown[]) => void): (() => void) => {
    const handler = (_event: Electron.IpcRendererEvent, action: string, ...args: unknown[]): void => {
      callback(action, ...args)
    }
    ipcRenderer.on('menu:action', handler)
    return () => ipcRenderer.removeListener('menu:action', handler)
  },

  onAutoSave: (callback: () => void): (() => void) => {
    const handler = (): void => callback()
    ipcRenderer.on('auto-save:trigger', handler)
    return () => ipcRenderer.removeListener('auto-save:trigger', handler)
  }
}

export interface FileEntry {
  name: string
  path: string
  isDirectory: boolean
  children?: FileEntry[]
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-expect-error global assignment in non-isolated context
  window.electron = electronAPI
  // @ts-expect-error global assignment in non-isolated context
  window.api = api
}
