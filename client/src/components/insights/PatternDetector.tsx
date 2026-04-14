import React, { useEffect, useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Divider,
  LinearProgress,
  CircularProgress,
} from '@mui/material';
import {
  BarChart as BarChartIcon,
  Psychology as PsychologyIcon,
  EmojiEmotions as EmojiIcon,
  Whatshot as HotIcon,
} from '@mui/icons-material';

interface Pattern {
  id: string;
  title: string;
  description: string;
  confidence: number;
  frequency: string;
  emotion: string;
}

interface PatternDetectorProps {
  emotions: Array<{
    _id: string;
    count: number;
    avgScore: number;
  }>;
  timeRange: 'week' | 'month' | 'year' | 'all';
  isLoading?: boolean;
}

const PatternDetector: React.FC<PatternDetectorProps> = ({ 
  emotions, 
  timeRange,
  isLoading = false 
}) => {
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch real patterns from API
  useEffect(() => {
    const fetchPatterns = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/insights/patterns?timeRange=${timeRange}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          setPatterns(data.data || []);
        }
      } catch (error) {
        console.error('Failed to fetch patterns:', error);
        setPatterns([]);
      } finally {
        setLoading(false);
      }
    };
    
    if (!isLoading) {
      fetchPatterns();
    }
  }, [timeRange, isLoading]);

  // Find top emotion from real data
  const topEmotion = emotions.length > 0 
    ? emotions.reduce((prev, current) => (prev.count > current.count) ? prev : current)
    : null;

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
        <BarChartIcon sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h6">Pattern Detection</Typography>
      </Box>

      <Typography variant="body2" color="text.secondary" paragraph>
        AI-detected patterns in your emotional journey
      </Typography>

      {topEmotion && (
        <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
          <Typography variant="subtitle2" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <HotIcon sx={{ mr: 1, fontSize: 16, color: 'warning.main' }} />
            Most Frequent Emotion
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Chip
              label={topEmotion._id}
              color="primary"
              size="small"
              icon={<EmojiIcon />}
            />
            <Typography variant="body2">
              {topEmotion.count} occurrences
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {(topEmotion.avgScore * 100).toFixed(0)}% avg. intensity
            </Typography>
          </Box>
        </Box>
      )}

      {patterns.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body2" color="text.secondary">
            No patterns detected yet. Continue writing reflections to unlock insights.
          </Typography>
        </Box>
      ) : (
        <List dense>
          {patterns.map((pattern, index) => (
            <React.Fragment key={pattern.id}>
              <ListItem alignItems="flex-start" sx={{ px: 0 }}>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <PsychologyIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      {pattern.title}
                      <Chip
                        label={`${(pattern.confidence * 100).toFixed(0)}%`}
                        size="small"
                        color={pattern.confidence > 0.8 ? 'success' : 'warning'}
                      />
                    </Typography>
                  }
                  secondary={
                    <>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {pattern.description}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                        <Chip
                          label={pattern.frequency}
                          size="small"
                          variant="outlined"
                        />
                        <Chip
                          label={pattern.emotion}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                    </>
                  }
                />
              </ListItem>
              {index < patterns.length - 1 && <Divider component="li" />}
            </React.Fragment>
          ))}
        </List>
      )}

      <Box sx={{ mt: 3 }}>
        <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
          Pattern Detection Status
        </Typography>
        <LinearProgress
          variant="determinate"
          value={patterns.length > 0 ? 100 : 25}
          sx={{ height: 6, borderRadius: 3 }}
        />
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
          {patterns.length > 0 
            ? `${patterns.length} patterns detected in your ${timeRange} data`
            : `Analyzing ${timeRange} data for patterns...`}
        </Typography>
      </Box>
    </Paper>
  );
};

export default PatternDetector;