// src/components/dashboard/CalendarHeatmap.tsx
import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Tooltip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import { format, eachDayOfInterval, startOfYear, endOfYear, isSameDay } from 'date-fns';
import { EmotionColors } from '../../utils/constants';

interface DayData {
  date: Date;
  emotion: string;
  score: number;
  reflectionId?: string;
}

interface CalendarHeatmapProps {
  data: DayData[];
  onDayClick?: (day: DayData) => void;
}

const CalendarHeatmap: React.FC<CalendarHeatmapProps> = ({ data, onDayClick }) => {
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState<number | 'all'>('all');

  // Generate all days of the selected year
  const yearStart = startOfYear(new Date(year, 0, 1));
  const yearEnd = endOfYear(new Date(year, 11, 31));
  const allDays = eachDayOfInterval({ start: yearStart, end: yearEnd });

  // Get days for selected month
  const daysInView = month === 'all' 
    ? allDays 
    : allDays.filter(day => day.getMonth() === month);

  // Find data for each day
  const getDayData = (date: Date): DayData | null => {
    return data.find(d => isSameDay(d.date, date)) || null;
  };

  // Get color based on emotion and score
  const getDayColor = (dayData: DayData | null): string => {
    if (!dayData) return '#f0f0f0';
    
    const baseColor = EmotionColors[dayData.emotion as keyof typeof EmotionColors] || '#6366f1';
    const intensity = Math.min(0.9, 0.3 + (dayData.score * 0.6));
    
    // Adjust color intensity based on confidence score
    return adjustColorIntensity(baseColor, intensity);
  };

  // Group days by week for grid display
  const weeks: Date[][] = [];
  let currentWeek: Date[] = [];
  
  daysInView.forEach((day, index) => {
    if (day.getDay() === 0 && currentWeek.length > 0) {
      weeks.push(currentWeek);
      currentWeek = [day];
    } else {
      currentWeek.push(day);
    }
    
    if (index === daysInView.length - 1 && currentWeek.length > 0) {
      weeks.push(currentWeek);
    }
  });

  // Add empty days at start for proper alignment
  if (weeks[0] && weeks[0][0].getDay() > 0) {
    const firstDay = weeks[0][0].getDay();
    const emptyDays = Array(firstDay).fill(null);
    weeks[0] = [...emptyDays, ...weeks[0]];
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h6">Mood Calendar</Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Year</InputLabel>
              <Select
                value={year}
                label="Year"
                onChange={(e) => setYear(Number(e.target.value))}
              >
                {[2023, 2024, 2025].map(y => (
                  <MenuItem key={y} value={y}>{y}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Month</InputLabel>
              <Select
                value={month}
                label="Month"
                onChange={(e) => setMonth(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              >
                <MenuItem value="all">All Months</MenuItem>
                {Array.from({ length: 12 }, (_, i) => (
                  <MenuItem key={i} value={i}>
                    {format(new Date(year, i, 1), 'MMMM')}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Box>

        {/* Day labels */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', mb: 1 }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <Typography key={day} variant="caption" align="center" color="text.secondary">
              {day}
            </Typography>
          ))}
        </Box>

        {/* Calendar grid */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {weeks.map((week, weekIndex) => (
            <Box
              key={weekIndex}
              sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5 }}
            >
              {week.map((day, dayIndex) => {
                const dayData = day ? getDayData(day) : null;
                const color = getDayColor(dayData);
                
                if (!day) {
                  return <Box key={`empty-${dayIndex}`} sx={{ height: 24 }} />;
                }

                return (
                  <Tooltip
                    key={day.toISOString()}
                    title={
                      dayData ? (
                        <Box>
                          <Typography variant="body2">
                            {format(day, 'MMMM d, yyyy')}
                          </Typography>
                          <Typography variant="body2">
                            Emotion: {dayData.emotion}
                          </Typography>
                          <Typography variant="body2">
                            Confidence: {(dayData.score * 100).toFixed(0)}%
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="body2">
                          {format(day, 'MMMM d, yyyy')}
                          <br />
                          No reflection
                        </Typography>
                      )
                    }
                    arrow
                  >
                    <Box
                      sx={{
                        height: 24,
                        bgcolor: color,
                        borderRadius: 1,
                        cursor: dayData ? 'pointer' : 'default',
                        transition: 'transform 0.2s',
                        '&:hover': {
                          transform: dayData ? 'scale(1.1)' : 'none',
                        },
                      }}
                      onClick={() => dayData && onDayClick?.(dayData)}
                    />
                  </Tooltip>
                );
              })}
            </Box>
          ))}
        </Box>

        {/* Legend */}
        <Box sx={{ display: 'flex', alignItems: 'center', mt: 3, gap: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Legend:
          </Typography>
          {Object.entries(EmotionColors).map(([emotion, color]) => (
            <Box key={emotion} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  bgcolor: color,
                  borderRadius: '50%',
                }}
              />
              <Typography variant="caption">
                {emotion}
              </Typography>
            </Box>
          ))}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: 2 }}>
            <Box
              sx={{
                width: 12,
                height: 12,
                bgcolor: '#f0f0f0',
                borderRadius: '50%',
              }}
            />
            <Typography variant="caption">
              No data
            </Typography>
          </Box>
        </Box>

        {/* Statistics */}
        {data.length > 0 && (
          <Box sx={{ mt: 3, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
            <Typography variant="subtitle2" gutterBottom>
              Year {year} Summary:
            </Typography>
            <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Days with reflections
                </Typography>
                <Typography variant="h6">
                  {data.length}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Most frequent emotion
                </Typography>
                <Typography variant="h6">
                  {getMostFrequentEmotion(data)}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Consistency score
                </Typography>
                <Typography variant="h6">
                  {calculateConsistency(data)}%
                </Typography>
              </Box>
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Helper functions
function adjustColorIntensity(color: string, intensity: number): string {
  // Convert hex to rgb and adjust intensity
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  
  const adjustedR = Math.floor(r * intensity);
  const adjustedG = Math.floor(g * intensity);
  const adjustedB = Math.floor(b * intensity);
  
  return `rgb(${adjustedR}, ${adjustedG}, ${adjustedB})`;
}

function getMostFrequentEmotion(data: DayData[]): string {
  const frequency: Record<string, number> = {};
  data.forEach(day => {
    frequency[day.emotion] = (frequency[day.emotion] || 0) + 1;
  });
  
  return Object.entries(frequency).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';
}

function calculateConsistency(data: DayData[]): number {
  if (data.length < 2) return 0;
  
  let consistentDays = 0;
  const sortedData = [...data].sort((a, b) => a.date.getTime() - b.date.getTime());
  
  for (let i = 1; i < sortedData.length; i++) {
    const prevDate = sortedData[i - 1].date;
    const currDate = sortedData[i].date;
    const diffDays = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 1) {
      consistentDays++;
    }
  }
  
  return Math.round((consistentDays / (sortedData.length - 1)) * 100);
}

export default CalendarHeatmap;