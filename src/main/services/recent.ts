import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { join } from 'path'
import { app } from 'electron'

const MAX_RECENT = 20
let recentFiles: string[] = []

function getStorePath(): string {
  const userDataPath = app.getPath('userData')
  return join(userDataPath, 'recent-files.json')
}

export function loadRecentFiles(): void {
  try {
    const storePath = getStorePath()
    if (existsSync(storePath)) {
      recentFiles = JSON.parse(readFileSync(storePath, 'utf-8'))
    }
  } catch {
    recentFiles = []
  }
}

function persist(): void {
  try {
    const storePath = getStorePath()
    const dir = join(storePath, '..')
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
    writeFileSync(storePath, JSON.stringify(recentFiles), 'utf-8')
  } catch {
    // ignore write errors
  }
}

export function addRecentFile(filePath: string): void {
  recentFiles = recentFiles.filter((f) => f !== filePath)
  recentFiles.unshift(filePath)
  if (recentFiles.length > MAX_RECENT) {
    recentFiles = recentFiles.slice(0, MAX_RECENT)
  }
  persist()
}

export function getRecentFiles(): string[] {
  return [...recentFiles]
}

export function clearRecentFiles(): void {
  recentFiles = []
  persist()
}
