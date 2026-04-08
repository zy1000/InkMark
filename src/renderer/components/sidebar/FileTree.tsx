import { useState, useEffect, useCallback } from 'react'
import { File, Folder, FolderOpen, ChevronRight, ChevronDown, FolderPlus } from 'lucide-react'
import { useEditorStore } from '../../stores/editor-store'

interface FileEntry {
  name: string
  path: string
  isDirectory: boolean
  children?: FileEntry[]
}

function FileTreeNode({
  entry,
  depth,
  onFileClick
}: {
  entry: FileEntry
  depth: number
  onFileClick: (path: string) => void
}): JSX.Element {
  const [expanded, setExpanded] = useState(depth < 1)

  if (entry.isDirectory) {
    return (
      <div>
        <button
          className="flex w-full items-center gap-1 rounded px-1 py-0.5 text-left text-sm transition-colors"
          style={{ paddingLeft: `${depth * 16 + 4}px`, color: 'var(--color-text)' }}
          onClick={() => setExpanded(!expanded)}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          {expanded ? (
            <FolderOpen size={14} style={{ color: '#f59e0b' }} />
          ) : (
            <Folder size={14} style={{ color: '#f59e0b' }} />
          )}
          <span className="truncate">{entry.name}</span>
        </button>
        {expanded && entry.children?.map((child) => (
          <FileTreeNode key={child.path} entry={child} depth={depth + 1} onFileClick={onFileClick} />
        ))}
      </div>
    )
  }

  return (
    <button
      className="flex w-full items-center gap-1 rounded px-1 py-0.5 text-left text-sm transition-colors"
      style={{ paddingLeft: `${depth * 16 + 22}px`, color: 'var(--color-text)' }}
      onClick={() => onFileClick(entry.path)}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-hover)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      <File size={14} style={{ color: 'var(--color-text-secondary)' }} />
      <span className="truncate">{entry.name}</span>
    </button>
  )
}

export default function FileTree(): JSX.Element {
  const { workspacePath, setWorkspacePath, loadContent } = useEditorStore()
  const [tree, setTree] = useState<FileEntry[]>([])

  const loadTree = useCallback(async (dirPath: string) => {
    try {
      const entries = await window.api.readDir(dirPath)
      setTree(entries)
    } catch {
      setTree([])
    }
  }, [])

  useEffect(() => {
    if (workspacePath) {
      loadTree(workspacePath)
    }
  }, [workspacePath, loadTree])

  const handleOpenFolder = async (): Promise<void> => {
    const folderPath = await window.api.openFolder()
    if (folderPath) {
      setWorkspacePath(folderPath)
    }
  }

  const handleFileClick = async (filePath: string): Promise<void> => {
    try {
      const content = await window.api.readFile(filePath)
      loadContent(content, filePath)
      window.api.setTitle(`MarkPreview - ${filePath}`)
    } catch (err) {
      console.error('Failed to read file:', err)
    }
  }

  if (!workspacePath) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-4">
        <p className="text-center text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          尚未打开文件夹
        </p>
        <button
          onClick={handleOpenFolder}
          className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors"
          style={{
            background: 'var(--color-primary)',
            color: '#fff'
          }}
        >
          <FolderPlus size={14} />
          打开文件夹
        </button>
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto p-1">
      <div className="mb-2 flex items-center justify-between px-2">
        <span className="truncate text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
          {workspacePath.split(/[/\\]/).pop()}
        </span>
        <button
          onClick={handleOpenFolder}
          className="rounded p-0.5 transition-colors"
          style={{ color: 'var(--color-text-secondary)' }}
          title="打开其他文件夹"
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <FolderPlus size={14} />
        </button>
      </div>
      {tree.map((entry) => (
        <FileTreeNode key={entry.path} entry={entry} depth={0} onFileClick={handleFileClick} />
      ))}
    </div>
  )
}
