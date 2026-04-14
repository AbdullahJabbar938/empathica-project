import React, { useEffect, useMemo, useState } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  CircularProgress,
  Chip,
  Stack,
  Alert,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  CalendarToday as CalendarIcon,
  Psychology as PsychologyIcon,
  EmojiEmotions as HappyIcon,
  Insights as InsightsIcon,
} from '@mui/icons-material';

import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import toast from 'react-hot-toast';
import StatsOverview from '../components/dashboard/StatsOverview';
import QuickActions from '../components/dashboard/QuickActions';
import StreakCounter from '../components/dashboard/StreakCounter';
import EmotionDistributionChart from '../components/charts/EmotionDistributionChart';
import MoodTimelineChart from '../components/charts/MoodTimelineChart';

const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);

  const [greeting, setGreeting] = useState('');
  const [timeRange] = useState<'week' | 'month' | 'year'>('month');

  const [reflectionStats, setReflectionStats] = useState<any>({});
  const [recentReflections, setRecentReflections] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const fetchDashboardData = async () => {
    try {
      setError('');
      setIsRefreshing(true);

      const token = localStorage.getItem('token');

      const headers: Record<string, string> = {};

if (token) {
  headers['Authorization'] = `Bearer ${token}`;
}

    const [statsRes, reflectionsRes] = await Promise.all([
      fetch(`${API_BASE_URL}/reflections/stats`, {
        method: 'GET',
        headers,
        cache: 'no-store',
      }),
      fetch(`${API_BASE_URL}/reflections?page=1&limit=20`, {
        method: 'GET',
        headers,
        cache: 'no-store',
      }),
    ]);

      const statsJson = await statsRes.json().catch(() => ({}));
      const reflectionsJson = await reflectionsRes.json().catch(() => ({}));

      if (!statsRes.ok) {
        throw new Error(
          statsJson?.error || statsJson?.message || 'Failed to load dashboard stats'
        );
      }

      if (!reflectionsRes.ok) {
        throw new Error(
          reflectionsJson?.error || reflectionsJson?.message || 'Failed to load recent reflections'
        );
      }

      const stats = statsJson?.data || {};
      const reflections =
        reflectionsJson?.data?.data ||
        reflectionsJson?.data?.items ||
        reflectionsJson?.data?.reflections ||
        reflectionsJson?.data ||
        [];

      setReflectionStats(stats);
      setRecentReflections(Array.isArray(reflections) ? reflections : []);

      console.log('Dashboard stats JSON:', statsJson);
      console.log('Dashboard parsed stats:', stats);
      console.log('Dashboard reflections JSON:', reflectionsJson);
    } catch (err: any) {
      console.error('❌ Dashboard fetch failed:', err);
      setError(err?.message || 'Failed to load dashboard data');
      setReflectionStats({});
      setRecentReflections([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRefresh = async () => {
    await fetchDashboardData();
    toast.success('Dashboard updated');
  };

  const recentThemes = useMemo(() => {
    const counts: Record<string, number> = {};

    recentReflections.forEach((r: any) => {
      (r.metadata?.themes || []).forEach((theme: string) => {
        counts[theme] = (counts[theme] || 0) + 1;
      });
    });

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [recentReflections]);

  if (isLoading) {
    return (
      <Container sx={{ py: 3, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          <div>
            <Typography variant="h3" fontWeight="bold">
              {greeting}, {user?.name?.split(' ')[0] || 'there'} 👋
            </Typography>
            <Typography color="text.secondary">
              Your emotional wellness dashboard
            </Typography>
          </div>

          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <StatsOverview
            title="Total Reflections"
            value={reflectionStats.totalReflections || 0}
            icon={<PsychologyIcon />}
            color="primary"
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <StatsOverview
            title="Current Streak"
            value={reflectionStats.streak || 0}
            icon={<CalendarIcon />}
            suffix="days"
            color="success"
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <StatsOverview
            title="Avg Score"
            value={
              reflectionStats.averageScore
                ? Math.round(reflectionStats.averageScore * 100)
                : 0
            }
            icon={<HappyIcon />}
            suffix="/100"
            color="warning"
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <QuickActions />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6">Emotion Distribution</Typography>
            <EmotionDistributionChart
              data={reflectionStats.emotionDistribution || []}
              timeRange={timeRange}
            />
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <StreakCounter
            streak={reflectionStats.streak || 0}
            longestStreak={reflectionStats.longestStreak || 0}
            lastEntry={reflectionStats.lastEntry || ''}
          />
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6">Mood Timeline</Typography>
        <MoodTimelineChart
          data={reflectionStats.timeline || []}
          timeRange={timeRange}
        />
      </Paper>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <InsightsIcon sx={{ mr: 1 }} />
              <Typography variant="h6">Recent AI Themes</Typography>
            </Box>

            {recentThemes.length > 0 ? (
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {recentThemes.map(([theme, count]) => (
                  <Chip
                    key={theme}
                    label={`${theme} (${count})`}
                    color="primary"
                    variant="outlined"
                  />
                ))}
              </Stack>
            ) : (
              <Typography color="text.secondary">
                Save more reflections to build pattern insights.
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recent Deep Insights
            </Typography>

            {recentReflections.length > 0 ? (
              recentReflections.slice(0, 3).map((item: any) => (
                <Paper key={item._id} sx={{ p: 2, mb: 2 }}>
                  <Typography fontWeight="bold">
                    {item.metadata?.summary || item.emotionLabel || 'Reflection'}
                  </Typography>
                  {item.metadata?.insights?.[0] && (
                    <Typography variant="body2" color="text.secondary">
                      {item.metadata.insights[0]}
                    </Typography>
                  )}
                </Paper>
              ))
            ) : (
              <Typography color="text.secondary">
                No reflections yet. Start writing to build your dashboard.
              </Typography>
            )}

            <Button
              variant="contained"
              sx={{ mt: 2 }}
              onClick={() => navigate('/journal')}
            >
              Write Reflection
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;