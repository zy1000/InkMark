import { FolderTree, List } from 'lucide-react'
import { useEditorStore } from '../../stores/editor-store'
import FileTree from '../sidebar/FileTree'
import Outline from '../sidebar/Outline'

export default function Sidebar(): JSX.Element {
  const { sidebarTab, setSidebarTab } = useEditorStore()

  return (
    <div
      className="flex h-full border-r"
      style={{
        width: 260,
        minWidth: 200,
        background: 'var(--color-sidebar-bg)',
        borderColor: 'var(--color-border)'
      }}
    >
      <div
        className="flex flex-col items-center gap-1 border-r py-2 px-1"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <button
          onClick={() => setSidebarTab('files')}
          className="flex h-8 w-8 items-center justify-center rounded transition-colors"
          style={{
            background: sidebarTab === 'files' ? 'var(--color-active)' : 'transparent',
            color: 'var(--color-text-secondary)'
          }}
          title="文件树"
        >
          <FolderTree size={18} />
        </button>
        <button
          onClick={() => setSidebarTab('outline')}
          className="flex h-8 w-8 items-center justify-center rounded transition-colors"
          style={{
            background: sidebarTab === 'outline' ? 'var(--color-active)' : 'transparent',
            color: 'var(--color-text-secondary)'
          }}
          title="大纲"
        >
          <List size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-hidden">
        {sidebarTab === 'files' ? <FileTree /> : <Outline />}
      </div>
    </div>
  )
}
