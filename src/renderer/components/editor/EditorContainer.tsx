import { useEditorStore } from '../../stores/editor-store'
import MilkdownEditor from './MilkdownEditor'
import CodeMirrorEditor from './CodeMirrorEditor'

export default function EditorContainer(): JSX.Element {
  const { editorMode } = useEditorStore()

  return (
    <div className="h-full w-full overflow-auto" style={{ background: 'var(--color-bg)' }}>
      {editorMode === 'wysiwyg' ? <MilkdownEditor /> : <CodeMirrorEditor />}
    </div>
  )
}
