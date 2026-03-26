import React, { useState } from 'react'
import {
  Paper, Grid, TextField, Button, Typography, Box, Stack
} from '@mui/material'
import axios from 'axios'
import TimetableView from './TimetableView'

function emptySubject() { return { name: '', teacher: '', periods_per_week: 1 } }

export default function GeneratePage() {
  const [days, setDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'])
  const [periods, setPeriods] = useState(6)
  const [classes, setClasses] = useState(['10A'])
  const [subjects, setSubjects] = useState([emptySubject()])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [timetable, setTimetable] = useState(null)

  const addSubject = () => setSubjects(s => [...s, emptySubject()])
  const updateSubject = (idx, key, val) => {
    const c = [...subjects]; c[idx][key] = val; setSubjects(c)
  }
  const removeSubject = (idx) => setSubjects(s => s.filter((_, i) => i !== idx))
  const addClass = () => setClasses(c => [...c, `Class${c.length + 1}`])
  const updateClass = (idx, val) => { const c = [...classes]; c[idx] = val; setClasses(c) }

  const handleGenerate = async () => {
    setLoading(true); setError(null)
    try {
      const payload = { days, periods_per_day: periods, classes, subjects }
      const apiBase = import.meta.env.VITE_API_URL || ''
      const res = await axios.post(`${apiBase}/generate`, payload)
      setTimetable(res.data)
    } catch (e) {
      setError(e.response?.data?.error || e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box>
      <Paper sx={{ p: { xs: 2, md: 3 } }}>
        <Typography variant="h6" gutterBottom>Input</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Days (comma separated)"
              fullWidth
              value={days.join(',')}
              onChange={e => setDays(e.target.value.split(',').map(s => s.trim()))}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Periods per day"
              type="number"
              fullWidth
              value={periods}
              onChange={e => setPeriods(Number(e.target.value))}
            />
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" gutterBottom>Classes</Typography>
            <Stack spacing={1}>
              {classes.map((c, i) => (
                <Box key={i} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    size="small"
                    value={c}
                    onChange={e => updateClass(i, e.target.value)}
                    sx={{ flex: 1, maxWidth: 200 }}
                  />
                </Box>
              ))}
            </Stack>
            <Button size="small" sx={{ mt: 1 }} onClick={addClass}>+ Add Class</Button>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" gutterBottom>Subjects</Typography>
            <Stack spacing={1.5}>
              {subjects.map((s, i) => (
                <Box
                  key={i}
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 1,
                    alignItems: 'center',
                    p: 1.5,
                    borderRadius: 1,
                    bgcolor: 'grey.50',
                    border: '1px solid',
                    borderColor: 'grey.200',
                  }}
                >
                  <TextField
                    label="Subject"
                    size="small"
                    value={s.name}
                    onChange={e => updateSubject(i, 'name', e.target.value)}
                    sx={{ flex: '1 1 140px' }}
                  />
                  <TextField
                    label="Teacher"
                    size="small"
                    value={s.teacher}
                    onChange={e => updateSubject(i, 'teacher', e.target.value)}
                    sx={{ flex: '1 1 140px' }}
                  />
                  <TextField
                    label="Periods/week"
                    type="number"
                    size="small"
                    value={s.periods_per_week}
                    onChange={e => updateSubject(i, 'periods_per_week', Number(e.target.value))}
                    sx={{ width: 120 }}
                  />
                  <Button
                    size="small"
                    color="error"
                    variant="outlined"
                    onClick={() => removeSubject(i)}
                    sx={{ whiteSpace: 'nowrap' }}
                  >
                    Remove
                  </Button>
                </Box>
              ))}
            </Stack>
            <Button size="small" sx={{ mt: 1 }} onClick={addSubject}>+ Add Subject</Button>
          </Grid>

          <Grid item xs={12}>
            <Button variant="contained" onClick={handleGenerate} disabled={loading}>
              {loading ? 'Generating...' : 'Generate Timetable'}
            </Button>
            {error && <Typography color="error" sx={{ mt: 1 }}>{error}</Typography>}
          </Grid>
        </Grid>
      </Paper>

      <Box sx={{ mt: 3 }}>
        {timetable
          ? <TimetableView timetable={timetable} />
          : <Paper sx={{ p: 3 }}><Typography color="text.secondary">No timetable generated yet.</Typography></Paper>
        }
      </Box>
    </Box>
  )
}
