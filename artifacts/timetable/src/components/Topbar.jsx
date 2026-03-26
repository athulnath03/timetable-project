import React from 'react'
import { AppBar, Toolbar, Typography, Box, Avatar, IconButton } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'

export default function Topbar({ onMenuClick }) {
  return (
    <AppBar position="static" color="primary" elevation={0}>
      <Toolbar>
        <IconButton
          color="inherit"
          edge="start"
          onClick={onMenuClick}
          sx={{ mr: 1, display: { md: 'none' } }}
        >
          <MenuIcon />
        </IconButton>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h6">Automatic Timetable</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' } }}>Admin</Typography>
          <Avatar sx={{ width: 32, height: 32, fontSize: 14 }}>AD</Avatar>
        </Box>
      </Toolbar>
    </AppBar>
  )
}
