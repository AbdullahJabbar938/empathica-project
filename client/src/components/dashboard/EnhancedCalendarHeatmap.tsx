// src/components/dashboard/EnhancedCalendarHeatmap.tsx
import React, { useState, useMemo } from 'react';

import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Tooltip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  useTheme,
  LinearProgress,
  Grid, // Use regular Grid
} from '@mui/material';

// Icons
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import InfoIcon from '@mui/icons-material/Info';
import RefreshIcon from '@mui/icons-material/Refresh';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

// date-fns utilities
import { 
  format, 
  eachDayOfInterval, 
  startOfYear, 
  endOfYear, 
  isSameDay,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  differenceInDays,
  addMonths,
  subMonths,
} from 'date-fns';

import { EmotionColors } from '../../utils/constants';

interface DayData {
  date: Date;
  emotion: string;
  score: number;
  reflectionId: string;
  text?: string;
}

interface EnhancedCalendarHeatmapProps {
  data: DayData[];
  onDayClick?: (day: DayData) => void;
}

// Helper function to get emotion color safely
const getEmotionColor = (emotion: string): string => {
  return EmotionColors[emotion as keyof typeof EmotionColors] || '#6366f1';
};

const EnhancedCalendarHeatmap: React.FC<EnhancedCalendarHeatmapProps> = ({ data, onDayClick }) => {
  const theme = useTheme();
  const [viewMode, setViewMode] = useState<'year' | 'month'>('year');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedEmotion, setSelectedEmotion] = useState<string>('all');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [detailDialog, setDetailDialog] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<DayData | null>(null);

  // Calculate date range based on view mode
  const dateRange = useMemo(() => {
    if (viewMode === 'year') {
      return {
        start: startOfYear(new Date(selectedYear, 0, 1)),
        end: endOfYear(new Date(selectedYear, 11, 31)),
      };
    } else {
      return {
        start: startOfMonth(new Date(selectedYear, selectedMonth, 1)),
        end: endOfMonth(new Date(selectedYear, selectedMonth, 31)),
      };
    }
  }, [viewMode, selectedYear, selectedMonth]);

  // Filter data based on selection
  const filteredData = useMemo(() => {
    let filtered = data.filter(d => 
      d.date >= dateRange.start && d.date <= dateRange.end
    );

    if (selectedEmotion !== 'all') {
      filtered = filtered.filter(d => d.emotion === selectedEmotion);
    }

    return filtered;
  }, [data, dateRange, selectedEmotion]);

  // Get unique emotions for filter
  const uniqueEmotions = useMemo(() => {
    const emotions = Array.from(new Set(data.map(d => d.emotion)));
    return ['all', ...emotions];
  }, [data]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalDays = differenceInDays(dateRange.end, dateRange.start) + 1;
    const reflectionDays = filteredData.length;
    const consistency = totalDays > 0 ? (reflectionDays / totalDays) * 100 : 0;

    // Emotion frequency
    const emotionCount: Record<string, number> = {};
    filteredData.forEach(d => {
      emotionCount[d.emotion] = (emotionCount[d.emotion] || 0) + 1;
    });

    const mostFrequent = Object.entries(emotionCount)
      .sort((a, b) => b[1] - a[1])[0] || ['none', 0];

    return {
      totalDays,
      reflectionDays,
      consistency,
      mostFrequent: {
        emotion: mostFrequent[0],
        count: mostFrequent[1],
      },
      averageScore: filteredData.length > 0
        ? filteredData.reduce((sum, d) => sum + d.score, 0) / filteredData.length
        : 0,
    };
  }, [filteredData, dateRange]);

  // Handle day click
  const handleDayClick = (dayData: DayData) => {
    setSelectedDetail(dayData);
    setDetailDialog(true);
    onDayClick?.(dayData);
  };

  // Render month view
  const renderMonthView = () => {
    const start = startOfWeek(dateRange.start);
    const end = endOfWeek(dateRange.end);
    const days = eachDayOfInterval({ start, end });

    // Group days by week
    const weeks: Date[][] = [];
    let currentWeek: Date[] = [];
    
    days.forEach((day, index) => {
      if (day.getDay() === 0 && currentWeek.length > 0) {
        weeks.push(currentWeek);
        currentWeek = [day];
      } else {
        currentWeek.push(day);
      }

      if (index === days.length - 1) {
        weeks.push(currentWeek);
      }
    });

    return (
      <Box sx={{ mt: 2 }}>
        {/* Day labels - FIXED: Using CSS Grid instead of MUI Grid for days */}
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 0.5,
          mb: 1 
        }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <Typography 
              key={day}
              variant="caption" 
              color="text.secondary"
              sx={{ textAlign: 'center' }}
            >
              {day}
            </Typography>
          ))}
        </Box>

        {/* Calendar Grid - Using CSS Grid */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {weeks.map((week, weekIndex) => (
            <Box 
              key={weekIndex}
              sx={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: 0.5 
              }}
            >
              {week.map((day, dayIndex) => {
                const dayData = filteredData.find(d => isSameDay(d.date, day));
                const isInMonth = day.getMonth() === selectedMonth;
                
                let color = '#f0f0f0';
                let intensity = 0.3;
                
                if (dayData) {
                  const baseColor = getEmotionColor(dayData.emotion);
                  intensity = 0.3 + (dayData.score * 0.6);
                  // Convert to RGB and adjust intensity
                  const hex = baseColor.replace('#', '');
                  const r = parseInt(hex.substr(0, 2), 16);
                  const g = parseInt(hex.substr(2, 2), 16);
                  const b = parseInt(hex.substr(4, 2), 16);
                  
                  color = `rgb(${Math.floor(r * intensity)}, ${Math.floor(g * intensity)}, ${Math.floor(b * intensity)})`;
                }

                return (
                  <Box key={dayIndex}>
                    <Tooltip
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
                              Score: {(dayData.score * 100).toFixed(0)}%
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
                          height: 32 * zoomLevel,
                          backgroundColor: color,
                          borderRadius: 1,
                          cursor: dayData ? 'pointer' : 'default',
                          transition: 'all 0.2s',
                          opacity: isInMonth ? 1 : 0.4,
                          border: `1px solid ${isInMonth ? 'transparent' : theme.palette.divider}`,
                          '&:hover': {
                            transform: dayData ? 'scale(1.05)' : 'none',
                            boxShadow: dayData ? 2 : 'none',
                          },
                        }}
                        onClick={() => dayData && handleDayClick(dayData)}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            display: 'block',
                            textAlign: 'center',
                            lineHeight: `${32 * zoomLevel}px`,
                            color: isInMonth ? 'text.primary' : 'text.secondary',
                            fontWeight: dayData ? 'bold' : 'normal',
                          }}
                        >
                          {day.getDate()}
                        </Typography>
                      </Box>
                    </Tooltip>
                  </Box>
                );
              })}
            </Box>
          ))}
        </Box>
      </Box>
    );
  };

  // Render year view - Using CSS Grid for months
  const renderYearView = () => {
    const months = Array.from({ length: 12 }, (_, i) => i);
    
    return (
      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)' },
        gap: 2 
      }}>
        {months.map((month) => {
          const monthStart = startOfMonth(new Date(selectedYear, month, 1));
          const monthEnd = endOfMonth(new Date(selectedYear, month, 1));
          const monthData = filteredData.filter(d => 
            d.date >= monthStart && d.date <= monthEnd
          );
          
          const dayCount = differenceInDays(monthEnd, monthStart) + 1;
          const fillPercentage = (monthData.length / dayCount) * 100;
          
          // Calculate dominant emotion for the month
          const emotionCount: Record<string, number> = {};
          monthData.forEach(d => {
            emotionCount[d.emotion] = (emotionCount[d.emotion] || 0) + 1;
          });
          
          const dominantEmotion = Object.entries(emotionCount)
            .sort((a, b) => b[1] - a[1])[0]?.[0] || 'none';
          
          const color = dominantEmotion !== 'none' 
            ? getEmotionColor(dominantEmotion)
            : '#f0f0f0';

          return (
            <Card
              key={month}
              variant="outlined"
              sx={{
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 3,
                },
              }}
              onClick={() => {
                setViewMode('month');
                setSelectedMonth(month);
              }}
            >
              <CardContent sx={{ p: 2 }}>
                <Typography variant="subtitle2" gutterBottom align="center">
                  {format(new Date(selectedYear, month, 1), 'MMM')}
                </Typography>
                
                <Box
                  sx={{
                    height: 60,
                    width: '100%',
                    backgroundColor: `${color}20`,
                    borderRadius: 1,
                    position: 'relative',
                    overflow: 'hidden',
                    mb: 1,
                  }}
                >
                  {/* Fill indicator */}
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      width: '100%',
                      height: `${fillPercentage}%`,
                      backgroundColor: color,
                      opacity: 0.6,
                    }}
                  />
                  
                  {/* Day dots */}
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 4,
                      left: 4,
                      right: 4,
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 0.5,
                    }}
                  >
                    {monthData.slice(0, 20).map((day, index) => (
                      <Box
                        key={index}
                        sx={{
                          width: 4,
                          height: 4,
                          borderRadius: '50%',
                          backgroundColor: getEmotionColor(day.emotion),
                        }}
                      />
                    ))}
                  </Box>
                </Box>
                
                <Typography variant="caption" align="center" display="block">
                  {monthData.length} days
                </Typography>
                {dominantEmotion !== 'none' && (
                  <Chip
                    label={dominantEmotion}
                    size="small"
                    sx={{
                      mt: 0.5,
                      backgroundColor: `${color}20`,
                      color: color,
                      fontSize: '0.6rem',
                      height: 20,
                      display: 'block',
                      mx: 'auto',
                      width: 'fit-content',
                    }}
                  />
                )}
              </CardContent>
            </Card>
          );
        })}
      </Box>
    );
  };

  // Handle previous period
  const handlePrevious = () => {
    if (viewMode === 'year') {
      setSelectedYear(prev => prev - 1);
    } else {
      const newDate = subMonths(new Date(selectedYear, selectedMonth, 1), 1);
      setSelectedYear(newDate.getFullYear());
      setSelectedMonth(newDate.getMonth());
    }
  };

  // Handle next period
  const handleNext = () => {
    if (viewMode === 'year') {
      setSelectedYear(prev => prev + 1);
    } else {
      const newDate = addMonths(new Date(selectedYear, selectedMonth, 1), 1);
      setSelectedYear(newDate.getFullYear());
      setSelectedMonth(newDate.getMonth());
    }
  };

  // Statistics cards using CSS Grid
  const renderStatistics = () => (
    <Box sx={{ 
      display: 'grid', 
      gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
      gap: 2,
      mb: 3 
    }}>
      {/* Consistency */}
      <Card variant="outlined" sx={{ p: 1.5 }}>
        <Typography variant="caption" color="text.secondary" display="block">
          Consistency
        </Typography>
        <Typography variant="h6" color="primary">
          {stats.consistency.toFixed(1)}%
        </Typography>
        <LinearProgress 
          variant="determinate" 
          value={stats.consistency} 
          sx={{ height: 4, borderRadius: 2, mt: 0.5 }}
        />
      </Card>
      
      {/* Most Frequent */}
      <Card variant="outlined" sx={{ p: 1.5 }}>
        <Typography variant="caption" color="text.secondary" display="block">
          Most Frequent
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: getEmotionColor(stats.mostFrequent.emotion),
            }}
          />
          <Typography variant="h6">
            {stats.mostFrequent.emotion}
          </Typography>
        </Box>
        <Typography variant="caption" color="text.secondary">
          {stats.mostFrequent.count} times
        </Typography>
      </Card>
      
      {/* Average Score */}
      <Card variant="outlined" sx={{ p: 1.5 }}>
        <Typography variant="caption" color="text.secondary" display="block">
          Avg. Score
        </Typography>
        <Typography variant="h6" color="success.main">
          {(stats.averageScore * 100).toFixed(0)}%
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
          {stats.averageScore > 0.7 && <TrendingUpIcon color="success" fontSize="small" />}
          {stats.averageScore < 0.3 && <TrendingDownIcon color="error" fontSize="small" />}
          <Typography variant="caption" color="text.secondary">
            {stats.averageScore > 0.7 ? 'Positive' : stats.averageScore < 0.3 ? 'Needs attention' : 'Neutral'}
          </Typography>
        </Box>
      </Card>
      
      {/* Reflection Days */}
      <Card variant="outlined" sx={{ p: 1.5 }}>
        <Typography variant="caption" color="text.secondary" display="block">
          Reflection Days
        </Typography>
        <Typography variant="h6" color="info.main">
          {stats.reflectionDays}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          of {stats.totalDays} total
        </Typography>
      </Card>
    </Box>
  );

  return (
    <Card>
      <CardContent>
        {/* Header with controls */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CalendarTodayIcon />
            Emotional Calendar
          </Typography>
          
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>View</InputLabel>
              <Select
                value={viewMode}
                label="View"
                onChange={(e) => setViewMode(e.target.value as 'year' | 'month')}
              >
                <MenuItem value="year">Year View</MenuItem>
                <MenuItem value="month">Month View</MenuItem>
              </Select>
            </FormControl>
            
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Emotion</InputLabel>
              <Select
                value={selectedEmotion}
                label="Emotion"
                onChange={(e) => setSelectedEmotion(e.target.value)}
              >
                {uniqueEmotions.map(emotion => (
                  <MenuItem key={emotion} value={emotion}>
                    {emotion === 'all' ? 'All Emotions' : emotion}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <IconButton 
                size="small" 
                onClick={() => setZoomLevel(Math.min(2, zoomLevel + 0.2))}
                title="Zoom in"
              >
                <ZoomInIcon />
              </IconButton>
              <IconButton 
                size="small" 
                onClick={() => setZoomLevel(Math.max(0.6, zoomLevel - 0.2))}
                title="Zoom out"
              >
                <ZoomOutIcon />
              </IconButton>
            </Box>
          </Stack>
        </Box>

        {/* Date navigation */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton
              size="small"
              onClick={handlePrevious}
              title="Previous"
            >
              <ChevronLeftIcon />
            </IconButton>
            
            <Typography variant="h6" sx={{ minWidth: 200, textAlign: 'center' }}>
              {viewMode === 'year' 
                ? selectedYear
                : format(new Date(selectedYear, selectedMonth, 1), 'MMMM yyyy')}
            </Typography>
            
            <IconButton
              size="small"
              onClick={handleNext}
              title="Next"
              disabled={viewMode === 'year' && selectedYear >= new Date().getFullYear()}
            >
              <ChevronRightIcon />
            </IconButton>
            
            <Button
              size="small"
              startIcon={<RefreshIcon />}
              onClick={() => {
                setSelectedYear(new Date().getFullYear());
                setSelectedMonth(new Date().getMonth());
              }}
              sx={{ ml: 1 }}
            >
              Today
            </Button>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Chip
              icon={<InfoIcon />}
              label={`${stats.reflectionDays}/${stats.totalDays} days`}
              size="small"
              color="primary"
              variant="outlined"
            />
          </Box>
        </Box>

        {/* Statistics bar - Using CSS Grid instead of MUI Grid */}
        {renderStatistics()}

        {/* Calendar visualization */}
        {viewMode === 'month' ? renderMonthView() : renderYearView()}

        {/* Legend */}
        <Box sx={{ mt: 3, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            Legend:
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            {Object.entries(EmotionColors).map(([emotion, color]) => (
              <Box key={emotion} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Box
                  sx={{
                    width: 16,
                    height: 16,
                    borderRadius: 2,
                    backgroundColor: color,
                  }}
                />
                <Typography variant="caption">
                  {emotion}
                </Typography>
              </Box>
            ))}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  borderRadius: 2,
                  bgcolor: '#f0f0f0',
                  border: '1px solid #ccc',
                }}
              />
              <Typography variant="caption">
                No data
              </Typography>
            </Box>
          </Box>
          
          <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Intensity indicates emotional score
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 40,
                  height: 8,
                  borderRadius: 4,
                  background: 'linear-gradient(to right, rgba(99, 102, 241, 0.3), rgb(99, 102, 241))',
                }}
              />
              <Typography variant="caption">Low → High</Typography>
            </Box>
          </Box>
        </Box>
      </CardContent>

      {/* Detail Dialog */}
      <Dialog
        open={detailDialog}
        onClose={() => setDetailDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        {selectedDetail && (
          <>
            <DialogTitle>
              Reflection Details
            </DialogTitle>
            <DialogContent>
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  {format(selectedDetail.date, 'MMMM d, yyyy • h:mm a')}
                </Typography>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Chip
                    label={selectedDetail.emotion}
                    sx={{
                      bgcolor: `${getEmotionColor(selectedDetail.emotion)}20`,
                      color: getEmotionColor(selectedDetail.emotion),
                    }}
                  />
                  <Chip
                    label={`Score: ${(selectedDetail.score * 100).toFixed(0)}%`}
                    variant="outlined"
                    size="small"
                  />
                </Box>
                
                {selectedDetail.text && (
                  <Card variant="outlined" sx={{ p: 2, bgcolor: 'background.default' }}>
                    <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                      "{selectedDetail.text}"
                    </Typography>
                  </Card>
                )}
              </Box>
              
              <Typography variant="caption" color="text.secondary">
                ID: {selectedDetail.reflectionId}
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDetailDialog(false)}>Close</Button>
              <Button
                variant="contained"
                onClick={() => {
                  // Navigate to reflection detail page
                  window.location.href = `/reflection/${selectedDetail.reflectionId}`;
                }}
              >
                View Full Reflection
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Card>
  );
};

export default EnhancedCalendarHeatmap;