import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Box, Typography, useTheme, CircularProgress } from '@mui/material';

interface EmotionDistributionData {
  _id?: string;
  emotion?: string;
  count: number;
  avgScore: number;
}

interface EmotionDistributionChartProps {
  data: EmotionDistributionData[];
  timeRange: 'week' | 'month' | 'year';
  loading?: boolean;
}

const EmotionDistributionChart: React.FC<EmotionDistributionChartProps> = ({
  data,
  timeRange,
  loading = false,
}) => {
  const theme = useTheme();

  const emotionColors: { [key: string]: string } = {
    joy: '#10b981',
    happiness: '#10b981',
    happy: '#10b981',
    sadness: '#3b82f6',
    sad: '#3b82f6',
    anger: '#ef4444',
    angry: '#ef4444',
    fear: '#8b5cf6',
    anxious: '#8b5cf6',
    surprise: '#f59e0b',
    love: '#ec4899',
    neutral: '#6b7280',
    stress: '#f97316',
    anxiety: '#8b5cf6',
    excited: '#84cc16',
    calm: '#06b6d4',
    unavailable: '#9ca3af',
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  const chartData = (Array.isArray(data) ? data : [])
    .map((item) => {
      const emotionKey = item.emotion || item._id || 'neutral';

      return {
        emotion: emotionKey.charAt(0).toUpperCase() + emotionKey.slice(1),
        count: item.count || 0,
        avgScore: Math.round((item.avgScore || 0) * 100),
        color: emotionColors[String(emotionKey).toLowerCase()] || '#6b7280',
      };
    })
    .sort((a, b) => b.count - a.count);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Box
          sx={{
            bgcolor: 'background.paper',
            p: 2,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            boxShadow: theme.shadows[3],
          }}
        >
          <Typography variant="body2" fontWeight="bold" gutterBottom>
            {label}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Count: {payload[0]?.value || 0}
          </Typography>
          <br />
          <Typography variant="caption" color="text.secondary">
            Avg. Score: {payload[1]?.value || 0}%
          </Typography>
        </Box>
      );
    }
    return null;
  };

  if (chartData.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="body1" color="text.secondary">
          No data available for the selected period
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Start writing reflections to see your emotional patterns
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ height: 400 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 60,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
          <XAxis
            dataKey="emotion"
            angle={-45}
            textAnchor="end"
            height={60}
            tick={{ fill: theme.palette.text.secondary }}
            stroke={theme.palette.text.secondary}
          />
          <YAxis
            yAxisId="left"
            tick={{ fill: theme.palette.text.secondary }}
            stroke={theme.palette.text.secondary}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[0, 100]}
            tickFormatter={(value: any) => `${value}%`}
            tick={{ fill: theme.palette.text.secondary }}
            stroke={theme.palette.text.secondary}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar
            yAxisId="left"
            dataKey="count"
            name="Occurrences"
            radius={[4, 4, 0, 0]}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
          <Bar
            yAxisId="right"
            dataKey="avgScore"
            name="Avg. Score %"
            radius={[4, 4, 0, 0]}
            fill={theme.palette.primary.main}
            opacity={0.7}
          />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default EmotionDistributionChart;