// ─────────────────────────────────────────────────────────────────
//  Layout.jsx — DKW System · Premium Dark Layout
// ─────────────────────────────────────────────────────────────────
import { useState, useCallback } from 'react'
import Sidebar from '../Sidebar/Sidebar'
import Navbar  from '../Navbar/Navbar'

export default function Layout({ children, pageTitle = 'Início', onNavigate, currentPage }) {
  const [sidebarCollapsed, setSidebarCollapsed]   = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  const SIDEBAR_EXPANDED  = 240
  const SIDEBAR_COLLAPSED = 62

  const sidebarWidth = sidebarCollapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED

  const handleSidebarToggle = useCallback(() => {
    const isMobile = window.innerWidth < 1024
    if (isMobile) {
      setMobileSidebarOpen(prev => !prev)
    } else {
      setSidebarCollapsed(prev => !prev)
    }
  }, [])

  return (
    <div className="min-h-screen" style={{ background: '#070b14' }}>
      <Sidebar
        isCollapsed={sidebarCollapsed}
        isMobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
        onNavigate={onNavigate}
        currentPage={currentPage}
      />

      <div
        className="flex flex-col min-h-screen transition-all duration-300 ease-in-out"
        style={{
          paddingLeft: typeof window !== 'undefined' && window.innerWidth >= 1024
            ? sidebarWidth
            : 0,
        }}
      >
        <Navbar
          pageTitle={pageTitle}
          onSidebarToggle={handleSidebarToggle}
        />

        {/* pt-[106px] = 64px (row1) + 42px (row2) */}
        <main className="flex-1 pt-[106px]">
          <div className="p-5 lg:p-7 max-w-[1440px] mx-auto animate-fade-up">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
