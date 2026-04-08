import { Tooltip } from 'antd'
import {
  Bold,
  Italic,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListChecks,
  Code,
  Braces,
  Quote,
  Link,
  Image,
  Table,
  Minus,
  Undo2,
  Redo2,
  Eye,
  Code2,
  PanelLeft,
  Sun,
  Moon,
  Save
} from 'lucide-react'
import { useEditorStore, type EditorMode } from '../../stores/editor-store'

interface ToolButtonProps {
  icon: React.ReactNode
  tooltip: string
  onClick: () => void
  active?: boolean
}

function ToolButton({ icon, tooltip, onClick, active }: ToolButtonProps): JSX.Element {
  return (
    <Tooltip title={tooltip} mouseEnterDelay={0.5}>
      <button
        onClick={onClick}
        className="flex h-7 w-7 items-center justify-center rounded transition-colors"
        style={{
          background: active ? 'var(--color-active)' : 'transparent',
          color: 'var(--color-text)'
        }}
        onMouseEnter={(e) => {
          if (!active) e.currentTarget.style.background = 'var(--color-hover)'
        }}
        onMouseLeave={(e) => {
          if (!active) e.currentTarget.style.background = 'transparent'
        }}
      >
        {icon}
      </button>
    </Tooltip>
  )
}

function Divider(): JSX.Element {
  return <div className="mx-1 h-5 w-px" style={{ background: 'var(--color-border)' }} />
}

export default function Toolbar(): JSX.Element {
  const { editorMode, setEditorMode, theme, toggleTheme, toggleSidebar, isDirty, filePath } =
    useEditorStore()

  const emitFormat = (action: string, ...args: unknown[]): void => {
    window.dispatchEvent(new CustomEvent('editor:command', { detail: { action, args } }))
  }

  const handleSave = (): void => {
    window.dispatchEvent(new CustomEvent('editor:command', { detail: { action: 'save' } }))
  }

  const s = 16

  return (
    <div
      className="flex items-center gap-0.5 border-b px-3 py-1"
      style={{
        background: 'var(--color-toolbar-bg)',
        borderColor: 'var(--color-border)'
      }}
    >
      <ToolButton icon={<PanelLeft size={s} />} tooltip="切换侧边栏" onClick={toggleSidebar} />
      <Divider />

      <ToolButton icon={<Undo2 size={s} />} tooltip="撤销" onClick={() => emitFormat('undo')} />
      <ToolButton icon={<Redo2 size={s} />} tooltip="重做" onClick={() => emitFormat('redo')} />
      <ToolButton
        icon={<Save size={s} />}
        tooltip={isDirty ? '保存 (有未保存修改)' : '保存'}
        onClick={handleSave}
      />
      <Divider />

      <ToolButton
        icon={<Bold size={s} />}
        tooltip="加粗 (Ctrl+B)"
        onClick={() => emitFormat('format-bold')}
      />
      <ToolButton
        icon={<Italic size={s} />}
        tooltip="斜体 (Ctrl+I)"
        onClick={() => emitFormat('format-italic')}
      />
      <ToolButton
        icon={<Strikethrough size={s} />}
        tooltip="删除线"
        onClick={() => emitFormat('format-strikethrough')}
      />
      <Divider />

      <ToolButton
        icon={<Heading1 size={s} />}
        tooltip="标题 1"
        onClick={() => emitFormat('format-heading', 1)}
      />
      <ToolButton
        icon={<Heading2 size={s} />}
        tooltip="标题 2"
        onClick={() => emitFormat('format-heading', 2)}
      />
      <ToolButton
        icon={<Heading3 size={s} />}
        tooltip="标题 3"
        onClick={() => emitFormat('format-heading', 3)}
      />
      <Divider />

      <ToolButton
        icon={<List size={s} />}
        tooltip="无序列表"
        onClick={() => emitFormat('format-bullet-list')}
      />
      <ToolButton
        icon={<ListOrdered size={s} />}
        tooltip="有序列表"
        onClick={() => emitFormat('format-ordered-list')}
      />
      <ToolButton
        icon={<ListChecks size={s} />}
        tooltip="任务列表"
        onClick={() => emitFormat('format-task-list')}
      />
      <Divider />

      <ToolButton
        icon={<Code size={s} />}
        tooltip="行内代码"
        onClick={() => emitFormat('format-code')}
      />
      <ToolButton
        icon={<Braces size={s} />}
        tooltip="代码块"
        onClick={() => emitFormat('format-code-block')}
      />
      <ToolButton
        icon={<Quote size={s} />}
        tooltip="引用"
        onClick={() => emitFormat('format-blockquote')}
      />
      <Divider />

      <ToolButton icon={<Link size={s} />} tooltip="插入链接" onClick={() => emitFormat('format-link')} />
      <ToolButton
        icon={<Image size={s} />}
        tooltip="插入图片"
        onClick={() => emitFormat('format-image')}
      />
      <ToolButton
        icon={<Table size={s} />}
        tooltip="插入表格"
        onClick={() => emitFormat('format-table')}
      />
      <ToolButton
        icon={<Minus size={s} />}
        tooltip="分隔线"
        onClick={() => emitFormat('format-hr')}
      />

      <div className="flex-1" />

      <ToolButton
        icon={<Eye size={s} />}
        tooltip="所见即所得模式"
        onClick={() => setEditorMode('wysiwyg')}
        active={editorMode === 'wysiwyg'}
      />
      <ToolButton
        icon={<Code2 size={s} />}
        tooltip="源码模式"
        onClick={() => setEditorMode('source')}
        active={editorMode === 'source'}
      />
      <Divider />
      <ToolButton
        icon={theme === 'light' ? <Moon size={s} /> : <Sun size={s} />}
        tooltip={theme === 'light' ? '深色模式' : '浅色模式'}
        onClick={toggleTheme}
      />
    </div>
  )
}
