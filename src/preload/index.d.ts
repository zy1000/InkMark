import { ElectronAPI } from '@electron-toolkit/preload'

export interface FileEntry {
  name: string
  path: string
  isDirectory: boolean
  children?: FileEntry[]
}

export interface Api {
  openFile(): Promise<{ filePath: string; content: string } | null>
  openFolder(): Promise<string | null>
  readFile(filePath: string): Promise<string>
  saveFile(filePath: string, content: string): Promise<boolean>
  saveFileAs(content: string): Promise<{ filePath: string } | null>
  readDir(dirPath: string): Promise<FileEntry[]>
  getRecentFiles(): Promise<string[]>
  clearRecentFiles(): Promise<boolean>
  exportPdf(htmlContent: string, outputPath?: string): Promise<string | null>
  exportHtml(htmlContent: string, outputPath?: string): Promise<string | null>
  setTitle(title: string): Promise<void>
  onMenuAction(callback: (action: string, ...args: unknown[]) => void): () => void
  onAutoSave(callback: () => void): () => void
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: Api
  }
}
