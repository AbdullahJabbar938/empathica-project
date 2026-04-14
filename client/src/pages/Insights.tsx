import React, { useEffect, useMemo, useState } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Alert,
  Stack,
  LinearProgress,
  Button,
} from '@mui/material';
import {
  Insights as InsightsIcon,
  TrendingUp as TrendingUpIcon,
  Psychology as PsychologyIcon,
  EmojiObjects as EmojiObjectsIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';

const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Insights: React.FC = () => {
  const [reflections, setReflections] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

  const fetchReflections = async () => {
    try {
      setIsFetching(true);
      const token = localStorage.getItem('token');

      const response = await fetch(
        `${API_BASE_URL}/reflections?page=1&limit=100`,
        {
          method: 'GET',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          cache: 'no-store',
        }
      );

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json?.error || json?.message || 'Failed to fetch reflections');
      }

      const items =
        json?.data?.data ||
        json?.data?.items ||
        json?.data?.reflections ||
        json?.data ||
        [];

      setReflections(Array.isArray(items) ? items : []);
    } catch (error) {
      console.error('❌ Failed to fetch insights reflections:', error);
      setReflections([]);
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchReflections();
  }, []);

  const computed = useMemo(() => {
    const allThemes: Record<string, number> = {};
    const allTriggers: Record<string, number> = {};
    const allInsights: string[] = [];
    const allSuggestions: string[] = [];
    const riskCounts = { low: 0, moderate: 0, high: 0 };

    reflections.forEach((r: any) => {
      (r.metadata?.themes || []).forEach((theme: string) => {
        allThemes[theme] = (allThemes[theme] || 0) + 1;
      });

      (r.metadata?.triggers || []).forEach((trigger: string) => {
        allTriggers[trigger] = (allTriggers[trigger] || 0) + 1;
      });

      (r.metadata?.insights || []).forEach((item: string) => {
        allInsights.push(item);
      });

      (r.metadata?.suggestions || []).forEach((item: string) => {
        allSuggestions.push(item);
      });

      const risk = r.metadata?.riskLevel || 'low';
      if (riskCounts[risk as keyof typeof riskCounts] !== undefined) {
        riskCounts[risk as keyof typeof riskCounts] += 1;
      }
    });

    const topThemes = Object.entries(allThemes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    const topTriggers = Object.entries(allTriggers)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    return {
      total: reflections.length,
      topThemes,
      topTriggers,
      allInsights: [...new Set(allInsights)].slice(0, 12),
      allSuggestions: [...new Set(allSuggestions)].slice(0, 12),
      riskCounts,
    };
  }, [reflections]);

  if (isLoading) {
    return (
      <Container maxWidth="xl" sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {isFetching && (
        <Box sx={{ mb: 2 }}>
          <LinearProgress />
        </Box>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, alignItems: 'center' }}>
        <Box>
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            AI Insights
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Patterns, themes, triggers, and recommendations generated from your saved reflections.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={fetchReflections}
        >
          Refresh
        </Button>
      </Box>

      {reflections.length === 0 ? (
        <Alert severity="info" sx={{ mb: 3 }}>
          No advanced insights yet. Save some reflections first.
        </Alert>
      ) : null}

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <InsightsIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
              <Typography variant="h4" fontWeight="bold">
                {computed.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Reflections Analyzed
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <PsychologyIcon sx={{ fontSize: 40, color: 'info.main', mb: 1 }} />
              <Typography variant="h4" fontWeight="bold">
                {computed.topThemes.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Key Themes
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <TrendingUpIcon sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
              <Typography variant="h4" fontWeight="bold">
                {computed.topTriggers.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Common Triggers
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <EmojiObjectsIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
              <Typography variant="h4" fontWeight="bold">
                {computed.allSuggestions.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Recommendations
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {reflections.length > 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Top Themes
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {computed.topThemes.map(([theme, count]) => (
                  <Chip key={theme} label={`${theme} (${count})`} color="primary" variant="outlined" />
                ))}
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Common Triggers
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {computed.topTriggers.map(([trigger, count]) => (
                  <Chip key={trigger} label={`${trigger} (${count})`} color="warning" variant="outlined" />
                ))}
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Repeated Insights
              </Typography>
              <Stack spacing={1}>
                {computed.allInsights.map((item, idx) => (
                  <Typography key={idx} variant="body2">
                    • {item}
                  </Typography>
                ))}
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Suggested Actions
              </Typography>
              <Stack spacing={1}>
                {computed.allSuggestions.map((item, idx) => (
                  <Typography key={idx} variant="body2">
                    • {item}
                  </Typography>
                ))}
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Risk Overview
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Chip label={`Low: ${computed.riskCounts.low}`} color="success" />
                <Chip label={`Moderate: ${computed.riskCounts.moderate}`} color="warning" />
                <Chip label={`High: ${computed.riskCounts.high}`} color="error" />
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Container>
  );
};

export default Insights;