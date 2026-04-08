import { useEffect } from 'react'
import { useEditorStore } from '../stores/editor-store'

export function useTheme() {
  const { theme, setTheme, toggleTheme } = useEditorStore()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  return { theme, setTheme, toggleTheme }
}
