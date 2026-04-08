import { useEditorStore } from '../../stores/editor-store'

export default function StatusBar(): JSX.Element {
  const { wordCount, charCount, lineCount, editorMode, fileName, isDirty } = useEditorStore()

  return (
    <div
      className="flex items-center justify-between border-t px-4 py-1 text-xs"
      style={{
        background: 'var(--color-statusbar-bg)',
        borderColor: 'var(--color-border)',
        color: 'var(--color-text-secondary)'
      }}
    >
      <div className="flex items-center gap-4">
        <span>
          {fileName}
          {isDirty && ' •'}
        </span>
        <span>字数: {wordCount}</span>
        <span>字符: {charCount}</span>
        <span>行数: {lineCount}</span>
      </div>
      <div className="flex items-center gap-4">
        <span>UTF-8</span>
        <span>{editorMode === 'wysiwyg' ? '所见即所得' : '源码模式'}</span>
      </div>
    </div>
  )
}
