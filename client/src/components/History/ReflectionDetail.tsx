import React from 'react';
import {
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Chip,
  Stack,
  Divider,
  Paper,
  LinearProgress,
  Grid,
  IconButton,
} from '@mui/material';
import {
  Close as CloseIcon,
  CalendarToday as CalendarIcon,
  Tag as TagIcon,
  Psychology as PsychologyIcon,
  SentimentSatisfied as PositiveIcon,
  SentimentDissatisfied as NegativeIcon,
  SentimentNeutral as NeutralIcon,
  Edit as EditIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';

// Define the Reflection interface locally since the imported one might be incomplete
interface Reflection {
  id?: string;
  _id?: string;
  userId?: string;
  content: string;
  text?: string;
  emotion: string;
  emotionLabel?: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  confidence: number;
  tags: string[];
  createdAt?: string;
  updatedAt?: string;
  date?: string;
  wordCount?: number;
  analysisVersion?: string;
  analysis?: {
    keywords: string[];
    entities: string[];
    summary?: string;
    recommendations?: string[];
  };
}

interface ReflectionDetailProps {
  reflection: Reflection;
  onClose: () => void;
}

const ReflectionDetail: React.FC<ReflectionDetailProps> = ({ reflection, onClose }) => {
  // Helper functions to safely access properties
  const getReflectionId = (): string => {
    return reflection.id || reflection._id || 'unknown-id';
  };

  const getReflectionDate = (): string => {
    return reflection.date || reflection.createdAt || new Date().toISOString();
  };

  const getReflectionText = (): string => {
    return reflection.content || reflection.text || '';
  };

  const getEmotionLabel = (): string => {
    return reflection.emotion || reflection.emotionLabel || 'neutral';
  };

  const getWordCount = (): number => {
    return reflection.wordCount || 
           reflection.analysis?.summary?.split(' ').length || 
           getReflectionText().split(' ').length;
  };

  const getAnalysisVersion = (): string => {
    return reflection.analysisVersion || '1.0.0';
  };

  // Emotion colors
  const emotionColors: { [key: string]: string } = {
    joy: '#10b981',
    happiness: '#10b981',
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
  };

  // Get sentiment icon
  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return <PositiveIcon sx={{ color: '#10b981' }} />;
      case 'negative':
        return <NegativeIcon sx={{ color: '#ef4444' }} />;
      default:
        return <NeutralIcon sx={{ color: '#6b7280' }} />;
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return 'No date available';
    try {
      return format(new Date(dateString), 'MMMM dd, yyyy • h:mm a');
    } catch (error) {
      return 'Invalid date';
    }
  };

  // Calculate reading time
  const calculateReadingTime = (wordCount: number) => {
    const wordsPerMinute = 200;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return `${minutes} min read`;
  };

  // Get values using helper functions
  const emotionLabel = getEmotionLabel();
  const reflectionText = getReflectionText();
  const reflectionDate = getReflectionDate();
  const wordCount = getWordCount();
  const analysisVersion = getAnalysisVersion();

  return (
    <>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PsychologyIcon color="primary" />
          Reflection Details
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {/* Header Info */}
        <Paper sx={{ p: 2, mb: 3, bgcolor: 'action.hover' }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Stack direction="row" spacing={1} alignItems="center">
                <CalendarIcon color="action" fontSize="small" />
                <Typography variant="body2" color="text.secondary">
                  {formatDate(reflectionDate)}
                </Typography>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary" align="right">
                {calculateReadingTime(wordCount)}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* Emotion & Sentiment */}
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle2" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <PsychologyIcon sx={{ mr: 1, fontSize: 16 }} />
                  Emotion Analysis
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Chip
                    label={emotionLabel}
                    sx={{
                      bgcolor: `${emotionColors[emotionLabel] || '#6b7280'}15`,
                      color: emotionColors[emotionLabel] || '#6b7280',
                      fontWeight: 'bold',
                      fontSize: '1rem',
                    }}
                  />
                  <Typography variant="body2" sx={{ ml: 'auto' }}>
                    {(reflection.confidence * 100).toFixed(1)}% confidence
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={reflection.confidence * 100}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    bgcolor: 'grey.100',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 4,
                      bgcolor: emotionColors[emotionLabel] || '#6b7280',
                    },
                  }}
                />
              </Paper>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle2" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  {getSentimentIcon(reflection.sentiment)}
                  <Box sx={{ ml: 1 }}>Sentiment</Box>
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    color:
                      reflection.sentiment === 'positive'
                        ? '#10b981'
                        : reflection.sentiment === 'negative'
                        ? '#ef4444'
                        : '#6b7280',
                    textTransform: 'capitalize',
                  }}
                >
                  {reflection.sentiment}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Overall emotional tone of this reflection
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>

        {/* Tags */}
        {reflection.tags && reflection.tags.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <TagIcon sx={{ mr: 1, fontSize: 16 }} />
              Tags
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {reflection.tags.map((tag: string, index: number) => (
                <Chip
                  key={index}
                  label={tag}
                  size="medium"
                  variant="outlined"
                />
              ))}
            </Stack>
          </Box>
        )}

        <Divider sx={{ my: 3 }} />

        {/* Reflection Text */}
        <Box>
          <Typography variant="subtitle2" gutterBottom>
            Reflection Content
          </Typography>
          <Paper sx={{ p: 3, bgcolor: 'grey.50', borderRadius: 2 }}>
            <Typography
              variant="body1"
              sx={{
                lineHeight: 1.8,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {reflectionText}
            </Typography>
          </Paper>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            {wordCount} words
          </Typography>
        </Box>

        {/* Technical Info */}
        <Box sx={{ mt: 4 }}>
          <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
            Technical Information
          </Typography>
          <Grid container spacing={1}>
            <Grid item xs={6}>
              <Typography variant="body2">
                <strong>Analysis Version:</strong> {analysisVersion}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="body2">
                <strong>Word Count:</strong> {wordCount}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="body2">
                <strong>Created:</strong> {format(new Date(reflectionDate), 'yyyy-MM-dd')}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="body2">
                <strong>Updated:</strong> {format(new Date(reflectionDate), 'yyyy-MM-dd')}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body2">
                <strong>ID:</strong> {getReflectionId()}
              </Typography>
            </Grid>
            {reflection.userId && (
              <Grid item xs={12}>
                <Typography variant="body2">
                  <strong>User ID:</strong> {reflection.userId}
                </Typography>
              </Grid>
            )}
          </Grid>
        </Box>

        {/* Analysis Data */}
        {reflection.analysis && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
              AI Analysis
            </Typography>
            <Paper sx={{ p: 2, bgcolor: 'primary.50' }}>
              {reflection.analysis.summary && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2">Summary:</Typography>
                  <Typography variant="body2">{reflection.analysis.summary}</Typography>
                </Box>
              )}
              {reflection.analysis.keywords && reflection.analysis.keywords.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2">Keywords:</Typography>
                  <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                    {reflection.analysis.keywords.map((keyword: string, index: number) => (
                      <Chip
                        key={index}
                        label={keyword}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '0.7rem' }}
                      />
                    ))}
                  </Stack>
                </Box>
              )}
              {reflection.analysis.recommendations && reflection.analysis.recommendations.length > 0 && (
                <Box>
                  <Typography variant="subtitle2">Recommendations:</Typography>
                  <ul style={{ margin: 0, paddingLeft: 20 }}>
                    {reflection.analysis.recommendations.map((rec: string, index: number) => (
                      <li key={index}>
                        <Typography variant="body2">{rec}</Typography>
                      </li>
                    ))}
                  </ul>
                </Box>
              )}
            </Paper>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button startIcon={<EditIcon />} variant="outlined">
          Edit
        </Button>
        <Button startIcon={<DownloadIcon />} variant="outlined">
          Export
        </Button>
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>
    </>
  );
};

export default ReflectionDetail;