import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  Stack,
  Chip,
} from '@mui/material';
import {
  Whatshot as FireIcon,
  EmojiEvents as TrophyIcon,
  CalendarToday as CalendarIcon,
  TrendingUp as TrendIcon,
} from '@mui/icons-material';
import moment from 'moment';

interface StreakCounterProps {
  streak: number;
  longestStreak: number;
  lastEntry: string;
}

const StreakCounter: React.FC<StreakCounterProps> = ({
  streak,
  longestStreak,
  lastEntry,
}) => {
  const getStreakLevel = () => {
    if (streak >= 30) return { label: 'Master', color: '#ec4899' };
    if (streak >= 14) return { label: 'Advanced', color: '#8b5cf6' };
    if (streak >= 7) return { label: 'Intermediate', color: '#3b82f6' };
    if (streak >= 3) return { label: 'Beginner', color: '#10b981' };
    return { label: 'Newbie', color: '#6b7280' };
  };

  const streakLevel = getStreakLevel();

  const getNextMilestone = () => {
    const milestones = [3, 7, 14, 30, 60, 90];
    const next = milestones.find((m) => m > streak) || 100;
    return { next, progress: Math.min((streak / next) * 100, 100) };
  };

  const milestone = getNextMilestone();

  const hasValidLastEntry = !!lastEntry && moment(lastEntry).isValid();
  const isActive = hasValidLastEntry
    ? moment().diff(moment(lastEntry), 'days') <= 1
    : false;

  const formattedLastEntry = hasValidLastEntry
    ? moment(lastEntry).format('MMM D')
    : 'N/A';

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <FireIcon sx={{ mr: 1, color: '#f97316' }} />
          Reflection Streak
        </Typography>

        <Box sx={{ textAlign: 'center', py: 2 }}>
          <Typography variant="h1" fontWeight="bold" color={streakLevel.color}>
            {streak}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            days in a row
          </Typography>
          <Chip
            label={streakLevel.label}
            size="small"
            sx={{
              mt: 1,
              bgcolor: `${streakLevel.color}15`,
              color: streakLevel.color,
              fontWeight: 'bold',
            }}
          />
        </Box>

        <Box sx={{ mt: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Progress to {milestone.next} days
            </Typography>
            <Typography variant="caption" fontWeight="bold">
              {Math.round(milestone.progress)}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={milestone.progress}
            sx={{
              height: 8,
              borderRadius: 4,
              bgcolor: 'grey.100',
              '& .MuiLinearProgress-bar': {
                borderRadius: 4,
                bgcolor: streakLevel.color,
              },
            }}
          />
        </Box>

        <Stack spacing={1.5} sx={{ mt: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <TrophyIcon sx={{ fontSize: 16, mr: 1, color: '#f59e0b' }} />
              <Typography variant="body2">Longest Streak</Typography>
            </Box>
            <Typography variant="body2" fontWeight="bold">
              {longestStreak} days
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <CalendarIcon sx={{ fontSize: 16, mr: 1, color: '#3b82f6' }} />
              <Typography variant="body2">Last Entry</Typography>
            </Box>
            <Typography variant="body2" fontWeight="bold">
              {formattedLastEntry}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <TrendIcon sx={{ fontSize: 16, mr: 1, color: isActive ? '#10b981' : '#ef4444' }} />
              <Typography variant="body2">Status</Typography>
            </Box>
            <Chip
              label={isActive ? 'Active' : 'Inactive'}
              size="small"
              sx={{
                bgcolor: isActive ? '#10b98115' : '#ef444415',
                color: isActive ? '#10b981' : '#ef4444',
              }}
            />
          </Box>
        </Stack>

        {!isActive && (
          <Box
            sx={{
              mt: 2,
              pt: 2,
              borderTop: 1,
              borderColor: 'divider',
            }}
          >
            <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
              💡 Keep your streak alive!
            </Typography>
            <Typography variant="body2">
              Write a quick reflection today to continue your {streak}-day streak.
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default StreakCounter;