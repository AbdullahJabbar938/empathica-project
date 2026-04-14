import React, { useEffect, useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  Stack,
  Chip,
  LinearProgress,
  CircularProgress,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  TrendingFlat as TrendingFlatIcon,
  ShowChart as ChartIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';

interface Trend {
  id: string;
  name: string;
  value: number;
  change: string;
  trend: 'up' | 'down' | 'flat';
  description: string;
}

interface TrendAnalysisProps {
  timeline: Array<{
    _id: string;
    avgScore: number;
    count: number;
  }>;
  timeRange: 'week' | 'month' | 'year' | 'all';
  isLoading?: boolean;
}

const TrendAnalysis: React.FC<TrendAnalysisProps> = ({ 
  timeline, 
  timeRange,
  isLoading = false 
}) => {
  const [trends, setTrends] = useState<Trend[]>([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState('');

  // Fetch real trends from API
  useEffect(() => {
    const fetchTrends = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/insights/trends?timeRange=${timeRange}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          setTrends(data.data?.trends || []);
          setSummary(data.data?.summary || 'Analysis complete. Continue journaling for more insights.');
        }
      } catch (error) {
        console.error('Failed to fetch trends:', error);
        setTrends([]);
      } finally {
        setLoading(false);
      }
    };
    
    if (!isLoading) {
      fetchTrends();
    }
  }, [timeRange, isLoading]);

  const getTrendIcon = (trend: 'up' | 'down' | 'flat') => {
    switch (trend) {
      case 'up': return <TrendingUpIcon sx={{ color: '#10b981' }} />;
      case 'down': return <TrendingDownIcon sx={{ color: '#ef4444' }} />;
      default: return <TrendingFlatIcon sx={{ color: '#6b7280' }} />;
    }
  };

  const getTrendColor = (trend: 'up' | 'down' | 'flat') => {
    switch (trend) {
      case 'up': return '#10b981';
      case 'down': return '#ef4444';
      default: return '#6b7280';
    }
  };

  if (isLoading || loading) {
    return (
      <Paper sx={{ p: 3, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
        <CircularProgress />
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <ChartIcon sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h6">Trend Analysis</Typography>
      </Box>

      <Typography variant="body2" color="text.secondary" paragraph>
        Key trends in your emotional journey over {timeRange}
      </Typography>

      <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, flexWrap: 'wrap' }}>
          <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center' }}>
            <CalendarIcon sx={{ mr: 1, fontSize: 16 }} />
            Time Range Analysis
          </Typography>
          <Chip
            label={timeRange.charAt(0).toUpperCase() + timeRange.slice(1)}
            size="small"
            variant="outlined"
          />
        </Box>
        <Typography variant="caption" color="text.secondary">
          Based on {timeline.length} data points from your reflections
        </Typography>
      </Box>

      {trends.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body2" color="text.secondary">
            Not enough data for trend analysis. Continue journaling to see trends.
          </Typography>
        </Box>
      ) : (
        <Stack spacing={2}>
          {trends.map((trend) => (
            <Box
              key={trend.id}
              sx={{
                p: 2,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: getTrendColor(trend.trend),
                  bgcolor: `${getTrendColor(trend.trend)}08`,
                },
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, flexWrap: 'wrap' }}>
                <Typography variant="subtitle2">{trend.name}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  {getTrendIcon(trend.trend)}
                  <Typography
                    variant="body2"
                    sx={{
                      color: getTrendColor(trend.trend),
                      fontWeight: 'medium',
                    }}
                  >
                    {trend.change}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ mb: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    Current: {trend.value}%
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Target: 90%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(trend.value, 100)}
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    bgcolor: 'grey.200',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 3,
                      bgcolor: getTrendColor(trend.trend),
                    },
                  }}
                />
              </Box>

              <Typography variant="caption" color="text.secondary">
                {trend.description}
              </Typography>
            </Box>
          ))}
        </Stack>
      )}

      <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
          Trend Insights
        </Typography>
        <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
          {summary}
        </Typography>
      </Box>
    </Paper>
  );
};

export default TrendAnalysis;