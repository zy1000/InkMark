import { useMemo } from 'react'
import { useEditorStore } from '../../stores/editor-store'

interface HeadingItem {
  level: number
  text: string
  lineIndex: number
}

function parseHeadings(content: string): HeadingItem[] {
  const lines = content.split('\n')
  const headings: HeadingItem[] = []

  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^(#{1,6})\s+(.+)/)
    if (match) {
      headings.push({
        level: match[1].length,
        text: match[2].replace(/[#*`\[\]]/g, '').trim(),
        lineIndex: i
      })
    }
  }

  return headings
}

export default function Outline(): JSX.Element {
  const { content } = useEditorStore()
  const headings = useMemo(() => parseHeadings(content), [content])

  const scrollToHeading = (heading: HeadingItem): void => {
    window.dispatchEvent(
      new CustomEvent('editor:scroll-to', { detail: { line: heading.lineIndex, text: heading.text } })
    )
  }

  if (headings.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <p className="text-center text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          暂无标题大纲
        </p>
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto p-2">
      <div className="mb-2 px-2">
        <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
          大纲
        </span>
      </div>
      {headings.map((h, i) => (
        <button
          key={`${h.lineIndex}-${i}`}
          className="flex w-full items-center rounded px-2 py-1 text-left text-sm transition-colors"
          style={{
            paddingLeft: `${(h.level - 1) * 12 + 8}px`,
            color: 'var(--color-text)',
            fontSize: h.level <= 2 ? '13px' : '12px',
            fontWeight: h.level <= 2 ? 500 : 400
          }}
          onClick={() => scrollToHeading(h)}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <span className="truncate">{h.text}</span>
        </button>
      ))}
    </div>
  )
}
