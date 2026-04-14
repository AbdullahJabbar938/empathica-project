import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Tooltip as MuiTooltip,
  useTheme,
  IconButton,
  CircularProgress,
} from '@mui/material';
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';
import moment from 'moment';

interface HeatmapDay {
  date: string;
  count: number;
  level: number; // 0-4 based on reflection count
}

interface CalendarHeatmapProps {
  data?: HeatmapDay[];  // Optional: allow passing data from parent
  isLoading?: boolean;
  onMonthChange?: (date: Date) => void;
}

const CalendarHeatmap: React.FC<CalendarHeatmapProps> = ({ 
  data: propData, 
  isLoading = false,
  onMonthChange 
}) => {
  const theme = useTheme();
  const [currentMonth, setCurrentMonth] = useState(moment());
  const [heatmapData, setHeatmapData] = useState<HeatmapDay[]>([]);

  // Calculate level based on reflection count
  const getLevelFromCount = (count: number): number => {
    if (count === 0) return 0;
    if (count === 1) return 1;
    if (count === 2) return 2;
    if (count === 3) return 3;
    return 4;
  };

  // Fetch real data from API when month changes
  useEffect(() => {
    const fetchHeatmapData = async () => {
      try {
        const token = localStorage.getItem('token');
        const year = currentMonth.year();
        const month = currentMonth.month() + 1; // moment months are 0-indexed
        
        const response = await fetch(`/api/reflections/calendar?year=${year}&month=${month}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        if (response.ok) {
          const result = await response.json();
          const apiData = result.data || [];
          
          // Convert API data to HeatmapDay format
          const formattedData: HeatmapDay[] = apiData.map((item: any) => ({
            date: item.date,
            count: item.count,
            level: getLevelFromCount(item.count),
          }));
          
          setHeatmapData(formattedData);
        } else {
          // If API fails, use empty data (no mock fallback)
          setHeatmapData([]);
        }
      } catch (error) {
        console.error('Failed to fetch calendar data:', error);
        setHeatmapData([]);
      }
    };
    
    if (!propData) {
      fetchHeatmapData();
    }
  }, [currentMonth, propData]);

  // Use prop data if provided, otherwise use fetched data
  const displayData = propData || heatmapData;

  // Handle month navigation
  const handlePrevMonth = () => {
    const newMonth = moment(currentMonth).subtract(1, 'month');
    setCurrentMonth(newMonth);
    onMonthChange?.(newMonth.toDate());
  };

  const handleNextMonth = () => {
    const newMonth = moment(currentMonth).add(1, 'month');
    setCurrentMonth(newMonth);
    onMonthChange?.(newMonth.toDate());
  };

  const handleToday = () => {
    const newMonth = moment();
    setCurrentMonth(newMonth);
    onMonthChange?.(newMonth.toDate());
  };

  // Get color for heatmap level
  const getHeatmapColor = (level: number) => {
    const colors = [
      theme.palette.mode === 'dark' ? '#2d2d2d' : '#f5f5f5', // Level 0: No activity
      '#dbeafe', // Level 1: Light blue (1 reflection)
      '#93c5fd', // Level 2: Blue (2 reflections)
      '#3b82f6', // Level 3: Dark blue (3 reflections)
      '#1d4ed8', // Level 4: Very active (4+ reflections)
    ];
    return colors[level] || colors[0];
  };

  // Get day data for a specific date
  const getDayData = (date: moment.Moment): HeatmapDay | null => {
    const dateStr = date.format('YYYY-MM-DD');
    return displayData.find(d => d.date === dateStr) || null;
  };

  // Generate weeks for the month
  const generateWeeks = () => {
    const weeks: (HeatmapDay | null)[][] = [];
    const startOfMonth = moment(currentMonth).startOf('month');
    const endOfMonth = moment(currentMonth).endOf('month');
    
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
      const dayData = getDayData(date);
      
      currentWeek.push(dayData);
      
      if (currentWeek.length === 7 || day === daysInMonth) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    
    return weeks;
  };

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeks = generateWeeks();

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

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
          <IconButton onClick={handleToday} size="small" sx={{ mx: 0.5 }}>
            <Typography variant="caption">Today</Typography>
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
            {week.map((day, dayIndex) => {
              const date = day ? moment(day.date) : null;
              const isToday = date ? date.isSame(moment(), 'day') : false;
              
              return (
                <MuiTooltip
                  key={`${weekIndex}-${dayIndex}`}
                  title={
                    day ? (
                      <Box>
                        <Typography variant="body2">
                          {date?.format('MMM D, YYYY')}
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
                      border: day 
                        ? isToday 
                          ? `2px solid ${theme.palette.primary.main}`
                          : 'none'
                        : `1px dashed ${theme.palette.divider}`,
                      cursor: day ? 'pointer' : 'default',
                      transition: 'all 0.2s ease',
                      position: 'relative',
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
                        {date?.date()}
                      </Typography>
                    )}
                  </Box>
                </MuiTooltip>
              );
            })}
          </Box>
        ))}
      </Box>

      {/* Legend */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 2, gap: 1, flexWrap: 'wrap' }}>
        <Typography variant="caption" color="text.secondary" sx={{ mr: 1 }}>
          Activity:
        </Typography>
        {[0, 1, 2, 3, 4].map((level) => (
          <Box
            key={level}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
            }}
          >
            <Box
              sx={{
                width: 16,
                height: 16,
                bgcolor: getHeatmapColor(level),
                borderRadius: 0.5,
              }}
            />
            <Typography variant="caption" color="text.secondary">
              {level === 0 ? '0' : level === 1 ? '1' : level === 2 ? '2-3' : level === 3 ? '4-5' : '6+'}
            </Typography>
          </Box>
        ))}
        <Typography variant="caption" color="text.secondary" sx={{ ml: 2 }}>
          reflections per day
        </Typography>
      </Box>
    </Box>
  );
};

export default CalendarHeatmap;