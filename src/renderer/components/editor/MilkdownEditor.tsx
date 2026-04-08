import { useEffect, useRef, useCallback } from 'react'
import { Editor, rootCtx, defaultValueCtx, editorViewCtx } from '@milkdown/core'
import { commonmark, toggleStrongCommand, toggleEmphasisCommand, wrapInHeadingCommand, wrapInBulletListCommand, wrapInOrderedListCommand, insertHrCommand, wrapInBlockquoteCommand, toggleInlineCodeCommand, createCodeBlockCommand } from '@milkdown/preset-commonmark'
import { gfm, toggleStrikethroughCommand, insertTableCommand } from '@milkdown/preset-gfm'
import { listener, listenerCtx } from '@milkdown/plugin-listener'
import { history, undoCommand, redoCommand } from '@milkdown/plugin-history'
import { clipboard } from '@milkdown/plugin-clipboard'
import { Milkdown, MilkdownProvider, useEditor } from '@milkdown/react'
import { ProsemirrorAdapterProvider } from '@prosemirror-adapter/react'
import { replaceAll, callCommand, getMarkdown } from '@milkdown/utils'
import { $prose } from '@milkdown/utils'
import { useEditorStore } from '../../stores/editor-store'
import { createImagePastePlugin } from './plugins/ImagePastePlugin'

function MilkdownEditorInner(): JSX.Element {
  const { content, contentVersion, setContent } = useEditorStore()
  const prevVersionRef = useRef(contentVersion)
  const isExternalUpdate = useRef(false)

  const { get } = useEditor((root) => {
    return Editor.make()
      .config((ctx) => {
        ctx.set(rootCtx, root)
        ctx.set(defaultValueCtx, content)
        ctx.get(listenerCtx).markdownUpdated((_ctx, markdown) => {
          if (!isExternalUpdate.current) {
            setContent(markdown)
          }
        })
      })
      .use(commonmark)
      .use(gfm)
      .use(listener)
      .use(history)
      .use(clipboard)
      .use($prose(() => createImagePastePlugin()))
  }, [])

  useEffect(() => {
    if (contentVersion !== prevVersionRef.current) {
      prevVersionRef.current = contentVersion
      const editor = get()
      if (editor) {
        isExternalUpdate.current = true
        editor.action(replaceAll(content))
        requestAnimationFrame(() => {
          isExternalUpdate.current = false
        })
      }
    }
  }, [contentVersion, content, get])

  const handleCommand = useCallback(
    (e: Event) => {
      const { action, args } = (e as CustomEvent).detail
      const editor = get()
      if (!editor) return

      switch (action) {
        case 'format-bold':
          editor.action(callCommand(toggleStrongCommand.key))
          break
        case 'format-italic':
          editor.action(callCommand(toggleEmphasisCommand.key))
          break
        case 'format-strikethrough':
          editor.action(callCommand(toggleStrikethroughCommand.key))
          break
        case 'format-heading':
          editor.action(callCommand(wrapInHeadingCommand.key, args?.[0] ?? 1))
          break
        case 'format-bullet-list':
          editor.action(callCommand(wrapInBulletListCommand.key))
          break
        case 'format-ordered-list':
          editor.action(callCommand(wrapInOrderedListCommand.key))
          break
        case 'format-code':
          editor.action(callCommand(toggleInlineCodeCommand.key))
          break
        case 'format-code-block':
          editor.action(callCommand(createCodeBlockCommand.key))
          break
        case 'format-blockquote':
          editor.action(callCommand(wrapInBlockquoteCommand.key))
          break
        case 'format-table':
          editor.action(callCommand(insertTableCommand.key))
          break
        case 'format-hr':
          editor.action(callCommand(insertHrCommand.key))
          break
        case 'undo':
          editor.action(callCommand(undoCommand.key))
          break
        case 'redo':
          editor.action(callCommand(redoCommand.key))
          break
        case 'get-markdown': {
          const md = editor.action(getMarkdown())
          window.dispatchEvent(new CustomEvent('editor:markdown', { detail: md }))
          break
        }
      }
    },
    [get]
  )

  useEffect(() => {
    window.addEventListener('editor:command', handleCommand)
    return () => window.removeEventListener('editor:command', handleCommand)
  }, [handleCommand])

  return (
    <div className="milkdown-editor h-full">
      <Milkdown />
    </div>
  )
}

export default function MilkdownEditor(): JSX.Element {
  return (
    <MilkdownProvider>
      <ProsemirrorAdapterProvider>
        <MilkdownEditorInner />
      </ProsemirrorAdapterProvider>
    </MilkdownProvider>
  )
}
