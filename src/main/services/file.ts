import { readFile, writeFile, readdir, stat } from 'fs/promises'
import { join, extname } from 'path'

export interface FileEntry {
  name: string
  path: string
  isDirectory: boolean
  children?: FileEntry[]
}

export async function readFileContent(filePath: string): Promise<string> {
  return readFile(filePath, 'utf-8')
}

export async function writeFileContent(filePath: string, content: string): Promise<void> {
  await writeFile(filePath, content, 'utf-8')
}

const MARKDOWN_EXTENSIONS = new Set(['.md', '.markdown', '.mdown', '.mkd', '.mkdn', '.txt'])
const IGNORED_DIRS = new Set(['node_modules', '.git', '.vscode', '__pycache__', '.DS_Store'])

export async function readDirectory(dirPath: string, depth = 0, maxDepth = 5): Promise<FileEntry[]> {
  if (depth > maxDepth) return []

  try {
    const entries = await readdir(dirPath, { withFileTypes: true })
    const result: FileEntry[] = []

    const sorted = entries
      .filter((e) => !IGNORED_DIRS.has(e.name) && !e.name.startsWith('.'))
      .sort((a, b) => {
        if (a.isDirectory() && !b.isDirectory()) return -1
        if (!a.isDirectory() && b.isDirectory()) return 1
        return a.name.localeCompare(b.name)
      })

    for (const entry of sorted) {
      const fullPath = join(dirPath, entry.name)

      if (entry.isDirectory()) {
        const children = await readDirectory(fullPath, depth + 1, maxDepth)
        result.push({ name: entry.name, path: fullPath, isDirectory: true, children })
      } else {
        const ext = extname(entry.name).toLowerCase()
        if (MARKDOWN_EXTENSIONS.has(ext) || ext === '') {
          const fileStat = await stat(fullPath)
          if (fileStat.size < 10 * 1024 * 1024) {
            result.push({ name: entry.name, path: fullPath, isDirectory: false })
          }
        }
      }
    }

    return result
  } catch {
    return []
  }
}
