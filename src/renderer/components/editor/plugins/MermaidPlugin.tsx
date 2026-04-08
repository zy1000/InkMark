import { type FC, useEffect, useRef, useState } from 'react'
import mermaid from 'mermaid'

let mermaidInitialized = false

function initMermaid(theme: 'light' | 'dark'): void {
  mermaid.initialize({
    startOnLoad: false,
    theme: theme === 'dark' ? 'dark' : 'default',
    securityLevel: 'loose',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  })
  mermaidInitialized = true
}

interface MermaidRendererProps {
  code: string
  theme: 'light' | 'dark'
}

let renderCounter = 0

const MermaidRenderer: FC<MermaidRendererProps> = ({ code, theme }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [svg, setSvg] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!mermaidInitialized || theme) {
      initMermaid(theme)
    }

    let cancelled = false
    const id = `mermaid-${++renderCounter}`

    ;(async () => {
      try {
        const { svg: renderedSvg } = await mermaid.render(id, code.trim())
        if (!cancelled) {
          setSvg(renderedSvg)
          setError('')
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Mermaid 渲染失败')
          setSvg('')
        }
        const tempEl = document.getElementById(id)
        if (tempEl) tempEl.remove()
      }
    })()

    return () => {
      cancelled = true
    }
  }, [code, theme])

  if (error) {
    return (
      <div
        style={{
          background: 'var(--color-bg-tertiary)',
          padding: '1rem',
          borderRadius: '8px',
          border: '1px solid #e74c3c',
          color: '#e74c3c',
          fontSize: '0.875rem'
        }}
      >
        <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Mermaid 图表渲染错误</p>
        <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{code}</pre>
      </div>
    )
  }

  if (!svg) {
    return (
      <div
        style={{
          background: 'var(--color-bg-tertiary)',
          padding: '2rem',
          borderRadius: '8px',
          textAlign: 'center',
          color: 'var(--color-text-secondary)'
        }}
      >
        渲染中...
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="mermaid-container"
      style={{
        display: 'flex',
        justifyContent: 'center',
        padding: '1rem',
        background: 'var(--color-bg-secondary)',
        borderRadius: '8px',
        margin: '1rem 0',
        overflow: 'auto'
      }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

export { MermaidRenderer, initMermaid }
