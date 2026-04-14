import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Skeleton,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  TrendingFlat as TrendingFlatIcon,
} from '@mui/icons-material';

interface StatsOverviewProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info';
  trend?: 'up' | 'down' | 'stable';
  description?: string;
  suffix?: string;
  prefix?: string;
  loading?: boolean;
}

const StatsOverview: React.FC<StatsOverviewProps> = ({
  title,
  value,
  icon,
  color,
  trend,
  description,
  suffix = '',
  prefix = '',
  loading = false,
}) => {
  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUpIcon sx={{ color: '#10b981' }} />;
      case 'down':
        return <TrendingDownIcon sx={{ color: '#ef4444' }} />;
      default:
        return <TrendingFlatIcon sx={{ color: '#6b7280' }} />;
    }
  };

  const getColorValue = () => {
    const colors = {
      primary: '#4f46e5',
      secondary: '#6b7280',
      success: '#10b981',
      error: '#ef4444',
      warning: '#f59e0b',
      info: '#3b82f6',
    };
    return colors[color] || colors.primary;
  };

  if (loading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Skeleton variant="circular" width={40} height={40} />
          <Skeleton variant="text" width="60%" height={40} sx={{ mt: 1 }} />
          <Skeleton variant="text" width="80%" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      sx={{
        height: '100%',
        borderLeft: `4px solid ${getColorValue()}`,
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        },
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box
            sx={{
              bgcolor: `${getColorValue()}15`,
              borderRadius: 2,
              p: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Box sx={{ color: getColorValue() }}>{icon}</Box>
          </Box>
          {trend && (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {getTrendIcon()}
            </Box>
          )}
        </Box>

        <Typography variant="h3" fontWeight="bold" gutterBottom>
          {prefix}
          {typeof value === 'number' ? value.toLocaleString() : value}
          {suffix}
        </Typography>

        <Typography variant="subtitle2" color="text.primary" gutterBottom>
          {title}
        </Typography>

        {description && (
          <Typography variant="caption" color="text.secondary">
            {description}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default StatsOverview;