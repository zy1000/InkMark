import { create } from 'zustand'

export type EditorMode = 'wysiwyg' | 'source'
export type SidebarTab = 'files' | 'outline'
export type Theme = 'light' | 'dark'

export interface EditorState {
  filePath: string | null
  fileName: string
  content: string
  isDirty: boolean

  editorMode: EditorMode
  sidebarVisible: boolean
  sidebarTab: SidebarTab
  theme: Theme

  workspacePath: string | null

  wordCount: number
  charCount: number
  lineCount: number

  contentVersion: number

  searchOpen: boolean

  setContent: (content: string) => void
  loadContent: (content: string, filePath: string | null) => void
  setDirty: (dirty: boolean) => void
  setEditorMode: (mode: EditorMode) => void
  toggleSidebar: () => void
  setSidebarTab: (tab: SidebarTab) => void
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  setWorkspacePath: (path: string | null) => void
  setSearchOpen: (open: boolean) => void
  newFile: () => void
}

function getFileName(filePath: string | null): string {
  if (!filePath) return '未命名'
  const parts = filePath.replace(/\\/g, '/').split('/')
  return parts[parts.length - 1]
}

function countStats(content: string): { wordCount: number; charCount: number; lineCount: number } {
  const text = content.trim()
  if (!text) return { wordCount: 0, charCount: 0, lineCount: 0 }

  const charCount = text.length
  const lineCount = text.split('\n').length

  const chineseChars = (text.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length
  const englishWords = text
    .replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0).length
  const wordCount = chineseChars + englishWords

  return { wordCount, charCount, lineCount }
}

const savedTheme = (typeof localStorage !== 'undefined'
  ? (localStorage.getItem('mark-preview-theme') as Theme)
  : null) || 'light'

export const useEditorStore = create<EditorState>((set) => ({
  filePath: null,
  fileName: '未命名',
  content: '',
  isDirty: false,

  editorMode: 'wysiwyg',
  sidebarVisible: true,
  sidebarTab: 'files',
  theme: savedTheme,

  workspacePath: null,

  wordCount: 0,
  charCount: 0,
  lineCount: 0,

  contentVersion: 0,
  searchOpen: false,

  setContent: (content) =>
    set((state) => ({
      content,
      isDirty: true,
      ...countStats(content),
      contentVersion: state.contentVersion
    })),

  loadContent: (content, filePath) =>
    set((state) => ({
      content,
      filePath,
      fileName: getFileName(filePath),
      isDirty: false,
      contentVersion: state.contentVersion + 1,
      ...countStats(content)
    })),

  setDirty: (isDirty) => set({ isDirty }),

  setEditorMode: (editorMode) => set({ editorMode }),

  toggleSidebar: () => set((state) => ({ sidebarVisible: !state.sidebarVisible })),

  setSidebarTab: (sidebarTab) => set({ sidebarTab }),

  setTheme: (theme) => {
    localStorage.setItem('mark-preview-theme', theme)
    set({ theme })
  },

  toggleTheme: () =>
    set((state) => {
      const theme = state.theme === 'light' ? 'dark' : 'light'
      localStorage.setItem('mark-preview-theme', theme)
      return { theme }
    }),

  setWorkspacePath: (workspacePath) => set({ workspacePath }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),

  newFile: () =>
    set((state) => ({
      filePath: null,
      fileName: '未命名',
      content: '',
      isDirty: false,
      contentVersion: state.contentVersion + 1,
      wordCount: 0,
      charCount: 0,
      lineCount: 0
    }))
}))
