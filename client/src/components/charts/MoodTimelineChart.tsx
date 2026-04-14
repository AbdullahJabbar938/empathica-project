import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { Box, Typography, useTheme, CircularProgress } from '@mui/material';
import moment from 'moment';

interface TimelineData {
  _id?: string;
  date?: string;
  avgScore: number;
  count: number;
}

interface MoodTimelineChartProps {
  data: TimelineData[];
  timeRange: 'week' | 'month' | 'year';
  isLoading?: boolean;
}

const MoodTimelineChart: React.FC<MoodTimelineChartProps> = ({
  data,
  timeRange,
  isLoading = false,
}) => {
  const theme = useTheme();

  const processData = () => {
    if (!data || data.length === 0) return [];

    return data
      .map((item) => {
        const rawDate = item.date || item._id;
        if (!rawDate) return null;

        return {
          date: moment(rawDate).format(timeRange === 'year' ? 'MMM YY' : 'MMM D'),
          score: Math.round((item.avgScore || 0) * 100),
          count: item.count || 0,
          rawDate,
        };
      })
      .filter(Boolean);
  };

  const chartData = processData();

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
            Emotion Score: <strong>{payload[0]?.value || 0}%</strong>
          </Typography>
          <br />
          <Typography variant="caption" color="text.secondary">
            Reflections: <strong>{payload[1]?.value || 0}</strong>
          </Typography>
        </Box>
      );
    }
    return null;
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (chartData.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="body1" color="text.secondary">
          No timeline data available
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Your emotional journey will appear here as you write more reflections
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ height: 300 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{
            top: 10,
            right: 30,
            left: 0,
            bottom: 0,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
          <XAxis
            dataKey="date"
            tick={{ fill: theme.palette.text.secondary }}
            stroke={theme.palette.text.secondary}
          />
          <YAxis
            domain={[0, 100]}
            tickFormatter={(value) => `${value}%`}
            tick={{ fill: theme.palette.text.secondary }}
            stroke={theme.palette.text.secondary}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <defs>
            <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="score"
            name="Emotion Score"
            stroke="#4f46e5"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#scoreGradient)"
            dot={{ strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="count"
            name="Reflections"
            stroke={theme.palette.secondary.main}
            strokeWidth={2}
            strokeDasharray="3 3"
            dot={{ r: 3 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default MoodTimelineChart;