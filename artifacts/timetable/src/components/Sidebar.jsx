import React from 'react'
import {
  Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  Toolbar, Divider, Box, Typography
} from '@mui/material'
import { Link, useLocation } from 'react-router-dom'
import HomeIcon from '@mui/icons-material/Home'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import SaveIcon from '@mui/icons-material/Save'

const drawerWidth = 260

const navItems = [
  { to: '/', label: 'Home', icon: <HomeIcon /> },
  { to: '/generate', label: 'Generate', icon: <CalendarMonthIcon /> },
  { to: '/saved', label: 'Saved', icon: <SaveIcon /> },
]

function SidebarContent({ onClose }) {
  const location = useLocation()
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar sx={{ px: 2, py: 3 }}>
        <Box>
          <Typography fontWeight={700}>Timetable Dashboard</Typography>
          <Typography variant="caption" color="text.secondary">Automatic Scheduling</Typography>
        </Box>
      </Toolbar>
      <Divider />
      <List>
        {navItems.map(({ to, label, icon }) => (
          <ListItemButton
            key={to}
            component={Link}
            to={to}
            selected={location.pathname === to}
            onClick={onClose}
          >
            <ListItemIcon>{icon}</ListItemIcon>
            <ListItemText primary={label} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  )
}

export default function Sidebar({ open, onClose, isMobile }) {
  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={open}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' },
        }}
      >
        <SidebarContent onClose={onClose} />
      </Drawer>
    )
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' },
      }}
    >
      <SidebarContent onClose={() => {}} />
    </Drawer>
  )
}
