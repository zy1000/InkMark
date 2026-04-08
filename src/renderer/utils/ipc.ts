export const fileApi = {
  openFile: () => window.api.openFile(),
  openFolder: () => window.api.openFolder(),
  readFile: (filePath: string) => window.api.readFile(filePath),
  saveFile: (filePath: string, content: string) => window.api.saveFile(filePath, content),
  saveFileAs: (content: string) => window.api.saveFileAs(content),
  readDir: (dirPath: string) => window.api.readDir(dirPath),
  getRecentFiles: () => window.api.getRecentFiles(),
  clearRecentFiles: () => window.api.clearRecentFiles()
}

export const exportApi = {
  exportPdf: (html: string, outputPath?: string) => window.api.exportPdf(html, outputPath),
  exportHtml: (html: string, outputPath?: string) => window.api.exportHtml(html, outputPath)
}
