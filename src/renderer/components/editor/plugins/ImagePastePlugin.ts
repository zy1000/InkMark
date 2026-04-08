import { Plugin, PluginKey } from '@milkdown/prose/state'
import type { EditorView } from '@milkdown/prose/view'

const IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml']

function insertImageNode(view: EditorView, src: string, alt = ''): void {
  const { schema } = view.state
  const imageNode = schema.nodes.image
  if (!imageNode) return

  const node = imageNode.create({ src, alt, title: '' })
  const tr = view.state.tr.replaceSelectionWith(node)
  view.dispatch(tr)
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

async function handleImageFile(view: EditorView, file: File): Promise<boolean> {
  if (!IMAGE_MIME_TYPES.includes(file.type)) return false

  try {
    const base64 = await fileToBase64(file)
    insertImageNode(view, base64, file.name)
    return true
  } catch {
    return false
  }
}

export const imagePastePluginKey = new PluginKey('image-paste')

export function createImagePastePlugin(): Plugin {
  return new Plugin({
    key: imagePastePluginKey,
    props: {
      handlePaste(view, event) {
        const items = event.clipboardData?.items
        if (!items) return false

        for (const item of items) {
          if (IMAGE_MIME_TYPES.includes(item.type)) {
            const file = item.getAsFile()
            if (file) {
              event.preventDefault()
              handleImageFile(view, file)
              return true
            }
          }
        }
        return false
      },

      handleDrop(view, event) {
        const files = event.dataTransfer?.files
        if (!files || files.length === 0) return false

        for (const file of files) {
          if (IMAGE_MIME_TYPES.includes(file.type)) {
            event.preventDefault()
            handleImageFile(view, file)
            return true
          }
        }
        return false
      }
    }
  })
}
