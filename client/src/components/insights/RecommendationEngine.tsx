import React, { useEffect, useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Button,
  Chip,
  Divider,
  Stack,
  CircularProgress,
} from '@mui/material';
import {
  Recommend as RecommendIcon,
  Psychology as PsychologyIcon,
  EmojiObjects as EmojiIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingIcon,
} from '@mui/icons-material';

interface Recommendation {
  id: string;
  title: string;
  description: string;
  benefit: string;
  time: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
}

interface RecommendationEngineProps {
  reflectionsCount: number;
  dominantEmotion: string;
  isLoading?: boolean;
}

const RecommendationEngine: React.FC<RecommendationEngineProps> = ({ 
  reflectionsCount, 
  dominantEmotion,
  isLoading = false 
}) => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [personalizedRec, setPersonalizedRec] = useState<{ title: string; description: string; action: string } | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch real recommendations from API
  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/insights/recommendations?dominantEmotion=${dominantEmotion}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          setRecommendations(data.data?.recommendations || []);
          setPersonalizedRec(data.data?.personalized || null);
        }
      } catch (error) {
        console.error('Failed to fetch recommendations:', error);
        setRecommendations([]);
      } finally {
        setLoading(false);
      }
    };
    
    if (!isLoading && reflectionsCount > 0) {
      fetchRecommendations();
    } else {
      setLoading(false);
    }
  }, [dominantEmotion, reflectionsCount, isLoading]);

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
        <RecommendIcon sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h6">Personalized Recommendations</Typography>
      </Box>

      <Typography variant="body2" color="text.secondary" paragraph>
        AI-generated suggestions based on your emotional patterns
      </Typography>

      {personalizedRec && (
        <Box sx={{ mb: 3, p: 2, bgcolor: 'primary.50', borderRadius: 2 }}>
          <Typography variant="subtitle2" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <PsychologyIcon sx={{ mr: 1, fontSize: 16 }} />
            Personalized for you
          </Typography>
          <Typography variant="body2" sx={{ mb: 1 }}>
            <strong>{personalizedRec.title}:</strong> {personalizedRec.description}
          </Typography>
          <Chip
            label={personalizedRec.action}
            size="small"
            icon={<EmojiIcon />}
            sx={{ mt: 1 }}
          />
        </Box>
      )}

      {recommendations.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body2" color="text.secondary">
            Write more reflections to receive personalized recommendations.
          </Typography>
        </Box>
      ) : (
        <List dense>
          {recommendations.map((rec, index) => (
            <React.Fragment key={rec.id}>
              <ListItem alignItems="flex-start" sx={{ px: 0 }}>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  {rec.priority === 'high' ? (
                    <TrendingIcon sx={{ color: 'error.main', fontSize: 20 }} />
                  ) : (
                    <CheckCircleIcon sx={{ color: 'success.main', fontSize: 20 }} />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      {rec.title}
                      <Chip
                        label={rec.priority}
                        size="small"
                        color={rec.priority === 'high' ? 'error' : 'warning'}
                      />
                    </Typography>
                  }
                  secondary={
                    <>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {rec.description}
                      </Typography>
                      <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap">
                        <Chip
                          label={rec.time}
                          size="small"
                          variant="outlined"
                          icon={<ScheduleIcon />}
                        />
                        <Chip
                          label={rec.benefit}
                          size="small"
                          variant="outlined"
                          color="success"
                        />
                      </Stack>
                    </>
                  }
                />
              </ListItem>
              {index < recommendations.length - 1 && <Divider component="li" />}
            </React.Fragment>
          ))}
        </List>
      )}

      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          fullWidth
          startIcon={<RecommendIcon />}
          onClick={() => window.location.href = '/resources'}
        >
          View More Resources
        </Button>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', textAlign: 'center' }}>
          Based on {reflectionsCount} reflections • Updated daily
        </Typography>
      </Box>
    </Paper>
  );
};

export default RecommendationEngine;