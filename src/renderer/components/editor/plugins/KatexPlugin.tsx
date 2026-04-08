import { type FC, useMemo } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'

interface MathBlockProps {
  content: string
  displayMode?: boolean
}

const MathRenderer: FC<MathBlockProps> = ({ content, displayMode = false }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(content, {
        displayMode,
        throwOnError: false,
        trust: true,
        strict: false
      })
    } catch {
      return `<span style="color: red;">${content}</span>`
    }
  }, [content, displayMode])

  return (
    <span
      className={displayMode ? 'math-display block my-4 text-center' : 'math-inline'}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

export function renderMathInText(text: string): string {
  let result = text

  result = result.replace(/\$\$([^$]+)\$\$/g, (_match, formula) => {
    try {
      return katex.renderToString(formula, { displayMode: true, throwOnError: false })
    } catch {
      return _match
    }
  })

  result = result.replace(/\$([^$\n]+)\$/g, (_match, formula) => {
    try {
      return katex.renderToString(formula, { displayMode: false, throwOnError: false })
    } catch {
      return _match
    }
  })

  return result
}

export { MathRenderer }
