import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Tooltip as MuiTooltip,
  useTheme,
  IconButton,
} from '@mui/material';
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';
import moment from 'moment';

interface HeatmapDay {
  date: string;
  count: number;
  level: number; // 0-4
}

const CalendarHeatmap: React.FC = () => {
  const theme = useTheme();
  const [currentMonth, setCurrentMonth] = useState(moment());
  const [heatmapData, setHeatmapData] = useState<HeatmapDay[]>([]);

  // Generate mock data for the heatmap
  useEffect(() => {
    const generateHeatmapData = () => {
      const data: HeatmapDay[] = [];
      const daysInMonth = currentMonth.daysInMonth();
      const startOfMonth = currentMonth.startOf('month');
      
      // Generate some mock reflection data
      for (let i = 0; i < daysInMonth; i++) {
        const date = moment(startOfMonth).add(i, 'days');
        const randomCount = Math.floor(Math.random() * 3); // 0-2 reflections per day
        const level = randomCount === 0 ? 0 : randomCount === 1 ? 2 : 4;
        
        data.push({
          date: date.format('YYYY-MM-DD'),
          count: randomCount,
          level,
        });
      }
      
      setHeatmapData(data);
    };

    generateHeatmapData();
  }, [currentMonth]);

  // Handle month navigation
  const handlePrevMonth = () => {
    setCurrentMonth(moment(currentMonth).subtract(1, 'month'));
  };

  const handleNextMonth = () => {
    setCurrentMonth(moment(currentMonth).add(1, 'month'));
  };

  // Get color for heatmap level
  const getHeatmapColor = (level: number) => {
    const colors = [
      theme.palette.grey[100], // Level 0: No activity
      '#dbeafe', // Level 1: Light blue
      '#93c5fd', // Level 2: Blue
      '#3b82f6', // Level 3: Dark blue
      '#1d4ed8', // Level 4: Very active
    ];
    return colors[level] || colors[0];
  };

  // Generate day labels
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Generate weeks for the month
  const generateWeeks = () => {
    const weeks: (HeatmapDay | null)[][] = [];
    const startOfMonth = currentMonth.startOf('month');
    const endOfMonth = currentMonth.endOf('month');
    
    let currentWeek: (HeatmapDay | null)[] = [];
    
    // Add empty days for the start of the month
    const startDay = startOfMonth.day();
    for (let i = 0; i < startDay; i++) {
      currentWeek.push(null);
    }
    
    // Add days of the month
    const daysInMonth = currentMonth.daysInMonth();
    for (let day = 1; day <= daysInMonth; day++) {
      const date = moment(startOfMonth).add(day - 1, 'days');
      const dateStr = date.format('YYYY-MM-DD');
      const dayData = heatmapData.find(d => d.date === dateStr) || {
        date: dateStr,
        count: 0,
        level: 0,
      };
      
      currentWeek.push(dayData);
      
      if (currentWeek.length === 7 || day === daysInMonth) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    
    return weeks;
  };

  const weeks = generateWeeks();

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="subtitle1" fontWeight="bold">
          {currentMonth.format('MMMM YYYY')}
        </Typography>
        <Box>
          <IconButton onClick={handlePrevMonth} size="small">
            <ChevronLeftIcon />
          </IconButton>
          <IconButton onClick={handleNextMonth} size="small">
            <ChevronRightIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Day Labels */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5, mb: 1 }}>
        {dayLabels.map((day) => (
          <Typography
            key={day}
            variant="caption"
            color="text.secondary"
            align="center"
            sx={{ fontSize: '0.7rem' }}
          >
            {day}
          </Typography>
        ))}
      </Box>

      {/* Heatmap Grid */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {weeks.map((week, weekIndex) => (
          <Box
            key={weekIndex}
            sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5 }}
          >
            {week.map((day, dayIndex) => (
              <MuiTooltip
                key={`${weekIndex}-${dayIndex}`}
                title={
                  day ? (
                    <Box>
                      <Typography variant="body2">
                        {moment(day.date).format('MMM D, YYYY')}
                      </Typography>
                      <Typography variant="caption">
                        {day.count} reflection{day.count !== 1 ? 's' : ''}
                      </Typography>
                    </Box>
                  ) : null
                }
                arrow
              >
                <Box
                  sx={{
                    aspectRatio: '1',
                    bgcolor: day ? getHeatmapColor(day.level) : 'transparent',
                    borderRadius: 1,
                    border: day ? 'none' : `1px dashed ${theme.palette.divider}`,
                    cursor: day ? 'pointer' : 'default',
                    transition: 'all 0.2s ease',
                    '&:hover': day
                      ? {
                          transform: 'scale(1.1)',
                          boxShadow: theme.shadows[2],
                        }
                      : {},
                  }}
                >
                  {day && (
                    <Typography
                      variant="caption"
                      sx={{
                        display: 'block',
                        width: '100%',
                        height: '100%',
                        lineHeight: '1.5',
                        textAlign: 'center',
                        color: day.level > 2 ? 'white' : 'text.primary',
                        fontSize: '0.6rem',
                        fontWeight: day.level > 0 ? 'bold' : 'normal',
                      }}
                    >
                      {moment(day.date).date()}
                    </Typography>
                  )}
                </Box>
              </MuiTooltip>
            ))}
          </Box>
        ))}
      </Box>

      {/* Legend */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 2, gap: 1 }}>
        <Typography variant="caption" color="text.secondary" sx={{ mr: 1 }}>
          Activity:
        </Typography>
        {[0, 1, 2, 3, 4].map((level) => (
          <Box
            key={level}
            sx={{
              width: 16,
              height: 16,
              bgcolor: getHeatmapColor(level),
              borderRadius: 0.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontSize: '0.5rem',
                color: level > 2 ? 'white' : 'text.primary',
                fontWeight: 'bold',
              }}
            >
              {level}
            </Typography>
          </Box>
        ))}
        <Typography variant="caption" color="text.secondary" sx={{ ml: 2 }}>
          Higher = more reflections
        </Typography>
      </Box>
    </Box>
  );
};

export default CalendarHeatmap;