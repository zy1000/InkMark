import { useEffect, useRef, useState, type FC } from 'react'
import { codeBlockSchema } from '@milkdown/preset-commonmark'
import { useNodeViewFactory } from '@prosemirror-adapter/react'
import { createHighlighterCore } from 'shiki/core'
import type { HighlighterCore } from 'shiki/core'

let highlighterPromise: Promise<HighlighterCore> | null = null

function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
      langs: [
        import('shiki/langs/javascript.mjs'),
        import('shiki/langs/typescript.mjs'),
        import('shiki/langs/python.mjs'),
        import('shiki/langs/html.mjs'),
        import('shiki/langs/css.mjs'),
        import('shiki/langs/json.mjs'),
        import('shiki/langs/markdown.mjs'),
        import('shiki/langs/bash.mjs'),
        import('shiki/langs/rust.mjs'),
        import('shiki/langs/go.mjs'),
        import('shiki/langs/java.mjs'),
        import('shiki/langs/c.mjs'),
        import('shiki/langs/cpp.mjs'),
        import('shiki/langs/sql.mjs'),
        import('shiki/langs/yaml.mjs'),
        import('shiki/langs/toml.mjs'),
        import('shiki/langs/jsx.mjs'),
        import('shiki/langs/tsx.mjs')
      ],
      loadWasm: import('shiki/wasm')
    })
  }
  return highlighterPromise
}

interface CodeBlockProps {
  code: string
  language: string
  theme: 'light' | 'dark'
}

const HighlightedCode: FC<CodeBlockProps> = ({ code, language, theme }) => {
  const [html, setHtml] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    getHighlighter().then((highlighter) => {
      if (cancelled) return
      try {
        const themeName = theme === 'dark' ? 'github-dark' : 'github-light'
        const langs = highlighter.getLoadedLanguages()
        const lang = langs.includes(language) ? language : 'text'
        const result = highlighter.codeToHtml(code, { lang, theme: themeName })
        setHtml(result)
      } catch {
        setHtml(`<pre><code>${code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>`)
      }
    })
    return () => {
      cancelled = true
    }
  }, [code, language, theme])

  if (!html) {
    return (
      <pre style={{ background: 'var(--color-bg-tertiary)', padding: '1rem', borderRadius: '8px' }}>
        <code>{code}</code>
      </pre>
    )
  }

  return <div ref={containerRef} dangerouslySetInnerHTML={{ __html: html }} />
}

export { HighlightedCode, getHighlighter }
