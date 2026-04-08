import { useEffect, useRef, useCallback } from 'react'
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { markdown } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { defaultKeymap, historyKeymap, history, undo, redo } from '@codemirror/commands'
import { oneDark } from '@codemirror/theme-one-dark'
import { bracketMatching, syntaxHighlighting, defaultHighlightStyle, foldGutter, indentOnInput } from '@codemirror/language'
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search'
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { useEditorStore } from '../../stores/editor-store'

export default function CodeMirrorEditor(): JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const { content, contentVersion, setContent, theme } = useEditorStore()
  const prevVersionRef = useRef(contentVersion)
  const isInternalUpdate = useRef(false)

  useEffect(() => {
    if (!containerRef.current) return

    const extensions = [
      lineNumbers(),
      highlightActiveLine(),
      highlightActiveLineGutter(),
      history(),
      foldGutter(),
      indentOnInput(),
      bracketMatching(),
      closeBrackets(),
      highlightSelectionMatches(),
      syntaxHighlighting(defaultHighlightStyle),
      markdown({ codeLanguages: languages }),
      keymap.of([...defaultKeymap, ...historyKeymap, ...closeBracketsKeymap, ...searchKeymap]),
      EditorView.updateListener.of((update) => {
        if (update.docChanged && !isInternalUpdate.current) {
          setContent(update.state.doc.toString())
        }
      }),
      EditorView.theme({
        '&': { height: '100%' },
        '.cm-scroller': { overflow: 'auto' }
      }),
      ...(theme === 'dark' ? [oneDark] : [])
    ]

    const state = EditorState.create({
      doc: content,
      extensions
    })

    const view = new EditorView({
      state,
      parent: containerRef.current
    })

    viewRef.current = view
    return () => {
      view.destroy()
      viewRef.current = null
    }
  }, [theme])

  useEffect(() => {
    if (contentVersion !== prevVersionRef.current) {
      prevVersionRef.current = contentVersion
      const view = viewRef.current
      if (view) {
        isInternalUpdate.current = true
        view.dispatch({
          changes: { from: 0, to: view.state.doc.length, insert: content }
        })
        isInternalUpdate.current = false
      }
    }
  }, [contentVersion, content])

  const handleCommand = useCallback((e: Event) => {
    const { action } = (e as CustomEvent).detail
    const view = viewRef.current
    if (!view) return

    switch (action) {
      case 'undo':
        undo(view)
        break
      case 'redo':
        redo(view)
        break
      case 'format-bold':
        wrapSelection(view, '**')
        break
      case 'format-italic':
        wrapSelection(view, '*')
        break
      case 'format-strikethrough':
        wrapSelection(view, '~~')
        break
      case 'format-code':
        wrapSelection(view, '`')
        break
      case 'format-heading': {
        const level = (e as CustomEvent).detail.args?.[0] ?? 1
        insertPrefix(view, '#'.repeat(level) + ' ')
        break
      }
      case 'format-bullet-list':
        insertPrefix(view, '- ')
        break
      case 'format-ordered-list':
        insertPrefix(view, '1. ')
        break
      case 'format-task-list':
        insertPrefix(view, '- [ ] ')
        break
      case 'format-code-block':
        insertBlock(view, '```\n', '\n```')
        break
      case 'format-blockquote':
        insertPrefix(view, '> ')
        break
      case 'format-link':
        insertAtCursor(view, '[链接文字](url)')
        break
      case 'format-image':
        insertAtCursor(view, '![图片描述](url)')
        break
      case 'format-table':
        insertAtCursor(view, '\n| 标题1 | 标题2 | 标题3 |\n| --- | --- | --- |\n| 内容 | 内容 | 内容 |\n')
        break
      case 'format-hr':
        insertAtCursor(view, '\n---\n')
        break
      case 'get-markdown':
        window.dispatchEvent(
          new CustomEvent('editor:markdown', { detail: view.state.doc.toString() })
        )
        break
    }
  }, [])

  useEffect(() => {
    window.addEventListener('editor:command', handleCommand)
    return () => window.removeEventListener('editor:command', handleCommand)
  }, [handleCommand])

  return <div ref={containerRef} className="h-full w-full" />
}

function wrapSelection(view: EditorView, wrapper: string): void {
  const { from, to } = view.state.selection.main
  const selected = view.state.sliceDoc(from, to)
  view.dispatch({
    changes: { from, to, insert: `${wrapper}${selected || '文本'}${wrapper}` }
  })
}

function insertPrefix(view: EditorView, prefix: string): void {
  const { from } = view.state.selection.main
  const line = view.state.doc.lineAt(from)
  view.dispatch({
    changes: { from: line.from, to: line.from, insert: prefix }
  })
}

function insertAtCursor(view: EditorView, text: string): void {
  const { from } = view.state.selection.main
  view.dispatch({
    changes: { from, to: from, insert: text }
  })
}

function insertBlock(view: EditorView, prefix: string, suffix: string): void {
  const { from, to } = view.state.selection.main
  const selected = view.state.sliceDoc(from, to)
  view.dispatch({
    changes: { from, to, insert: `${prefix}${selected}${suffix}` }
  })
}
