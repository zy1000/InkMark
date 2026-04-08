import { useState, useCallback, useEffect, useRef } from 'react'
import { Search, Replace, X, ChevronDown, ChevronUp } from 'lucide-react'
import { useEditorStore } from '../../stores/editor-store'

export default function SearchDialog(): JSX.Element {
  const { searchOpen, setSearchOpen, content, setContent } = useEditorStore()
  const [searchText, setSearchText] = useState('')
  const [replaceText, setReplaceText] = useState('')
  const [showReplace, setShowReplace] = useState(false)
  const [matchCount, setMatchCount] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (searchOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [searchOpen])

  useEffect(() => {
    if (!searchText) {
      setMatchCount(0)
      return
    }
    try {
      const regex = new RegExp(searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
      const matches = content.match(regex)
      setMatchCount(matches?.length ?? 0)
    } catch {
      setMatchCount(0)
    }
  }, [searchText, content])

  const handleReplaceOne = useCallback(() => {
    if (!searchText) return
    const escaped = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(escaped, 'i')
    setContent(content.replace(regex, replaceText))
  }, [searchText, replaceText, content, setContent])

  const handleReplaceAll = useCallback(() => {
    if (!searchText) return
    const escaped = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(escaped, 'gi')
    setContent(content.replace(regex, replaceText))
  }, [searchText, replaceText, content, setContent])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [searchOpen, setSearchOpen])

  if (!searchOpen) return <></>

  return (
    <div
      className="absolute right-4 top-12 z-50 flex flex-col gap-2 rounded-lg border p-3 shadow-lg"
      style={{
        background: 'var(--color-bg)',
        borderColor: 'var(--color-border)',
        minWidth: 320
      }}
    >
      <div className="flex items-center gap-2">
        <button
          onClick={() => setShowReplace(!showReplace)}
          className="rounded p-0.5"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {showReplace ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        <div className="flex flex-1 items-center rounded border" style={{ borderColor: 'var(--color-border)' }}>
          <Search size={14} className="ml-2" style={{ color: 'var(--color-text-secondary)' }} />
          <input
            ref={inputRef}
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="搜索..."
            className="flex-1 bg-transparent px-2 py-1 text-sm outline-none"
            style={{ color: 'var(--color-text)' }}
          />
          {searchText && (
            <span className="px-2 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              {matchCount} 个匹配
            </span>
          )}
        </div>
        <button
          onClick={() => setSearchOpen(false)}
          className="rounded p-1 transition-colors"
          style={{ color: 'var(--color-text-secondary)' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <X size={14} />
        </button>
      </div>

      {showReplace && (
        <div className="flex items-center gap-2 pl-6">
          <div className="flex flex-1 items-center rounded border" style={{ borderColor: 'var(--color-border)' }}>
            <Replace size={14} className="ml-2" style={{ color: 'var(--color-text-secondary)' }} />
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="替换..."
              className="flex-1 bg-transparent px-2 py-1 text-sm outline-none"
              style={{ color: 'var(--color-text)' }}
            />
          </div>
          <button
            onClick={handleReplaceOne}
            className="rounded px-2 py-1 text-xs transition-colors"
            style={{ background: 'var(--color-bg-tertiary)', color: 'var(--color-text)' }}
          >
            替换
          </button>
          <button
            onClick={handleReplaceAll}
            className="rounded px-2 py-1 text-xs transition-colors"
            style={{ background: 'var(--color-bg-tertiary)', color: 'var(--color-text)' }}
          >
            全部
          </button>
        </div>
      )}
    </div>
  )
}
