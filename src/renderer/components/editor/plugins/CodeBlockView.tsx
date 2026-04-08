import { type FC, useEffect, useState, useRef } from 'react'
import { HighlightedCode, getHighlighter } from './ShikiPlugin'
import { MermaidRenderer } from './MermaidPlugin'
import { useEditorStore } from '../../../stores/editor-store'

interface CodeBlockViewProps {
  code: string
  language: string
}

const CodeBlockView: FC<CodeBlockViewProps> = ({ code, language }) => {
  const theme = useEditorStore((s) => s.theme)

  if (language === 'mermaid') {
    return <MermaidRenderer code={code} theme={theme} />
  }

  return <HighlightedCode code={code} language={language} theme={theme} />
}

export function enhanceCodeBlocks(): void {
  const observer = new MutationObserver(() => {
    const codeBlocks = document.querySelectorAll(
      '.milkdown-editor pre code:not([data-highlighted])'
    )
    codeBlocks.forEach(async (el) => {
      el.setAttribute('data-highlighted', 'true')
      const code = el.textContent || ''
      const language = el.className?.match(/language-(\w+)/)?.[1] || ''
      const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'

      if (language === 'mermaid') {
        return
      }

      try {
        const highlighter = await getHighlighter()
        const langs = highlighter.getLoadedLanguages()
        const lang = langs.includes(language) ? language : 'text'
        const themeName = theme === 'dark' ? 'github-dark' : 'github-light'
        const html = highlighter.codeToHtml(code, { lang, theme: themeName })
        const wrapper = el.closest('pre')
        if (wrapper) {
          const container = document.createElement('div')
          container.innerHTML = html
          container.className = 'shiki-wrapper'
          wrapper.parentNode?.replaceChild(container, wrapper)
        }
      } catch {
        // fallback to default rendering
      }
    })
  })

  const editorEl = document.querySelector('.milkdown-editor')
  if (editorEl) {
    observer.observe(editorEl, { childList: true, subtree: true })
  }

  return () => observer.disconnect()
}

export { CodeBlockView }
