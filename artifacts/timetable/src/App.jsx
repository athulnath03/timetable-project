import React, { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import DashboardHome from './components/DashboardHome'
import GeneratePage from './components/GeneratePage'
import SavedPage from './components/SavedPage'

export default function App() {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const toggleSidebar = () => setSidebarOpen(prev => !prev)
  const closeSidebar = () => setSidebarOpen(false)

  return (
    <Box sx={{ display: 'flex', height: '100%' }}>
      <Sidebar open={sidebarOpen} onClose={closeSidebar} isMobile={isMobile} />
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Topbar onMenuClick={toggleSidebar} />
        <Box className="app-content" sx={{ flex: 1, overflowY: 'auto', p: { xs: 2, md: 3 } }}>
          <Routes>
            <Route path="/" element={<DashboardHome />} />
            <Route path="/generate" element={<GeneratePage />} />
            <Route path="/saved" element={<SavedPage />} />
          </Routes>
        </Box>
      </Box>
    </Box>
  )
}
