import { useEffect } from 'react'
import { ConfigProvider, theme as antTheme } from 'antd'
import Sidebar from './components/layout/Sidebar'
import Toolbar from './components/layout/Toolbar'
import StatusBar from './components/layout/StatusBar'
import EditorContainer from './components/editor/EditorContainer'
import SearchDialog from './components/common/SearchDialog'
import { useEditorStore } from './stores/editor-store'
import { useMenuActions } from './hooks/useFile'

export default function App(): JSX.Element {
  const { theme, sidebarVisible } = useEditorStore()

  useMenuActions()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  return (
    <ConfigProvider
      theme={{
        algorithm: theme === 'dark' ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
        token: {
          colorPrimary: '#3b82f6',
          borderRadius: 6
        }
      }}
    >
      <div className="flex h-screen w-screen flex-col overflow-hidden">
        <Toolbar />
        <div className="flex flex-1 overflow-hidden">
          {sidebarVisible && <Sidebar />}
          <main className="flex-1 overflow-hidden" style={{ background: 'var(--color-bg)' }}>
            <EditorContainer />
          </main>
        </div>
        <StatusBar />
        <SearchDialog />
      </div>
    </ConfigProvider>
  )
}
