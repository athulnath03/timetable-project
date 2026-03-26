import React from 'react'
import {
  Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography, Box
} from '@mui/material'

export default function TimetableView({ timetable }) {
  if (!timetable) return null
  const { days, periods_per_day, grid } = timetable
  return (
    <Box>
      {Object.keys(grid).map(cls => (
        <Box key={cls} sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>{cls}</Typography>
          <Box sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <TableContainer component={Paper} sx={{ minWidth: 400 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Day</TableCell>
                    {Array.from({ length: periods_per_day }).map((_, i) => (
                      <TableCell key={i} sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>P{i + 1}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {grid[cls].map((row, ri) => (
                    <TableRow key={ri}>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{days[ri]}</TableCell>
                      {row.map((cell, ci) => (
                        <TableCell key={ci} sx={{ whiteSpace: 'pre-line', fontSize: { xs: 12, sm: 14 } }}>
                          {cell}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Box>
      ))}
    </Box>
  )
}
