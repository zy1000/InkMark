import { BrowserWindow } from 'electron'

type WindowGetter = () => BrowserWindow | null

let autoSaveInterval: ReturnType<typeof setInterval> | null = null
const AUTO_SAVE_DELAY = 30_000

export function setupAutoSave(getWindow: WindowGetter): void {
  if (autoSaveInterval) clearInterval(autoSaveInterval)

  autoSaveInterval = setInterval(() => {
    const win = getWindow()
    if (win && !win.isDestroyed()) {
      win.webContents.send('auto-save:trigger')
    }
  }, AUTO_SAVE_DELAY)
}

export function stopAutoSave(): void {
  if (autoSaveInterval) {
    clearInterval(autoSaveInterval)
    autoSaveInterval = null
  }
}
