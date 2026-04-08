import { useEditorStore } from '../stores/editor-store'

export function useEditorMode() {
  const { editorMode, setEditorMode } = useEditorStore()
  return { editorMode, setEditorMode }
}

export function useEditorContent() {
  const { content, setContent, loadContent, contentVersion } = useEditorStore()
  return { content, setContent, loadContent, contentVersion }
}
