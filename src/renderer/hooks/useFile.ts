import { useEffect, useCallback } from 'react'
import { useEditorStore } from '../stores/editor-store'

export function useMenuActions(): void {
  const { loadContent, content, filePath, setSearchOpen, setEditorMode, toggleTheme, toggleSidebar, setWorkspacePath, newFile } =
    useEditorStore()

  const save = useCallback(async () => {
    const state = useEditorStore.getState()
    if (!state.isDirty) return

    if (state.filePath) {
      await window.api.saveFile(state.filePath, state.content)
      useEditorStore.setState({ isDirty: false })
    } else {
      const result = await window.api.saveFileAs(state.content)
      if (result) {
        useEditorStore.setState({
          filePath: result.filePath,
          fileName: result.filePath.replace(/\\/g, '/').split('/').pop() || '未命名',
          isDirty: false
        })
        window.api.setTitle(`MarkPreview - ${result.filePath}`)
      }
    }
  }, [])

  const openFile = useCallback(async () => {
    const result = await window.api.openFile()
    if (result) {
      loadContent(result.content, result.filePath)
      window.api.setTitle(`MarkPreview - ${result.filePath}`)
    }
  }, [loadContent])

  const saveAs = useCallback(async () => {
    const state = useEditorStore.getState()
    const result = await window.api.saveFileAs(state.content)
    if (result) {
      useEditorStore.setState({
        filePath: result.filePath,
        fileName: result.filePath.replace(/\\/g, '/').split('/').pop() || '未命名',
        isDirty: false
      })
      window.api.setTitle(`MarkPreview - ${result.filePath}`)
    }
  }, [])

  const openFolder = useCallback(async () => {
    const folderPath = await window.api.openFolder()
    if (folderPath) {
      setWorkspacePath(folderPath)
    }
  }, [setWorkspacePath])

  useEffect(() => {
    const handleMenuAction = (action: string, ...args: unknown[]): void => {
      switch (action) {
        case 'new-file':
          newFile()
          window.api.setTitle('MarkPreview')
          break
        case 'open-file':
          openFile()
          break
        case 'open-folder':
          openFolder()
          break
        case 'save':
          save()
          break
        case 'save-as':
          saveAs()
          break
        case 'open-file-path': {
          const fp = args[0] as string
          if (fp) {
            window.api.readFile(fp).then((c) => {
              loadContent(c, fp)
              window.api.setTitle(`MarkPreview - ${fp}`)
            })
          }
          break
        }
        case 'find':
          setSearchOpen(true)
          break
        case 'replace':
          setSearchOpen(true)
          break
        case 'toggle-sidebar':
          toggleSidebar()
          break
        case 'mode-wysiwyg':
          setEditorMode('wysiwyg')
          break
        case 'mode-source':
          setEditorMode('source')
          break
        case 'toggle-theme':
          toggleTheme()
          break
        case 'export-pdf':
        case 'export-html':
          handleExport(action)
          break
        default:
          if (action.startsWith('format-') || action === 'undo' || action === 'redo') {
            window.dispatchEvent(
              new CustomEvent('editor:command', { detail: { action, args } })
            )
          }
          break
      }
    }

    const unsubMenu = window.api.onMenuAction(handleMenuAction)

    const handleEditorCommand = (e: Event): void => {
      const { action } = (e as CustomEvent).detail
      if (action === 'save') save()
    }
    window.addEventListener('editor:command', handleEditorCommand)

    const unsubAutoSave = window.api.onAutoSave(() => {
      const state = useEditorStore.getState()
      if (state.isDirty && state.filePath) {
        window.api.saveFile(state.filePath, state.content).then(() => {
          useEditorStore.setState({ isDirty: false })
        })
      }
    })

    return () => {
      unsubMenu()
      unsubAutoSave()
      window.removeEventListener('editor:command', handleEditorCommand)
    }
  }, [openFile, save, saveAs, openFolder, loadContent, setSearchOpen, setEditorMode, toggleTheme, toggleSidebar, newFile])
}

async function handleExport(type: 'export-pdf' | 'export-html'): Promise<void> {
  const editorEl = document.querySelector('.milkdown-editor .ProseMirror, .cm-editor')
  const htmlContent = editorEl?.innerHTML || ''

  if (type === 'export-pdf') {
    await window.api.exportPdf(htmlContent)
  } else {
    await window.api.exportHtml(htmlContent)
  }
}
