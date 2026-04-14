import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Stack,
  IconButton,
  Fade,
  Skeleton,
} from '@mui/material';
import {
  BarChart as BarChartIcon,
  TrendingUp as TrendingUpIcon,
  Recommend as RecommendIcon,
  Psychology as PsychologyIcon,
  OpenInNew as OpenInNewIcon,
  Schedule as ScheduleIcon,
  EmojiObjects as EmojiObjectsIcon,
} from '@mui/icons-material';

interface InsightCardProps {
  insight: {
    id: string;
    type: 'pattern' | 'trend' | 'recommendation' | 'summary';
    title: string;
    content: string;
    confidence: number;
    emotionTags: string[];
    timeRange: string;
    createdAt: string;
    isRead: boolean;
    priority: 'high' | 'medium' | 'low';
  };
  onClick: () => void;
  loading?: boolean;
}

const InsightCard: React.FC<InsightCardProps> = ({ insight, onClick, loading = false }) => {
  const getInsightIcon = () => {
    switch (insight.type) {
      case 'pattern': return <BarChartIcon />;
      case 'trend': return <TrendingUpIcon />;
      case 'recommendation': return <RecommendIcon />;
      case 'summary': return <PsychologyIcon />;
      default: return <EmojiObjectsIcon />;
    }
  };

  const getInsightColor = () => {
    switch (insight.type) {
      case 'pattern': return 'primary';
      case 'trend': return 'success';
      case 'recommendation': return 'warning';
      case 'summary': return 'info';
      default: return 'default';
    }
  };

  const getPriorityColor = () => {
    switch (insight.priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const truncateContent = (text: string, maxLength: number = 120) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Skeleton variant="text" width="60%" height={32} />
          <Skeleton variant="text" width="90%" height={20} sx={{ mt: 1 }} />
          <Skeleton variant="text" width="80%" height={20} />
          <Box sx={{ mt: 2 }}>
            <Skeleton variant="rounded" width={80} height={24} />
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Fade in={true}>
      <Card
        sx={{
          height: '100%',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          borderLeft: `4px solid`,
          borderLeftColor: insight.isRead ? 'transparent' : `${getInsightColor()}.main`,
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: 3,
          },
        }}
        onClick={onClick}
        elevation={insight.isRead ? 1 : 2}
      >
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Box
                sx={{
                  bgcolor: `${getInsightColor()}.light`,
                  borderRadius: 1,
                  p: 0.75,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {getInsightIcon()}
              </Box>
              <Typography variant="subtitle1" fontWeight="medium">
                {insight.title}
              </Typography>
            </Stack>
            <IconButton size="small">
              <OpenInNewIcon fontSize="small" />
            </IconButton>
          </Box>

          <Typography variant="body2" color="text.secondary" paragraph sx={{ mb: 2 }}>
            {truncateContent(insight.content)}
          </Typography>

          <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
            <Chip
              label={insight.type}
              size="small"
              variant="outlined"
              color={getInsightColor()}
              icon={getInsightIcon()}
            />
            <Chip
              label={`${(insight.confidence * 100).toFixed(0)}% confidence`}
              size="small"
              variant="outlined"
              color={insight.confidence > 0.8 ? 'success' : insight.confidence > 0.6 ? 'warning' : 'error'}
            />
            <Chip
              label={insight.priority}
              size="small"
              color={getPriorityColor()}
            />
          </Stack>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {insight.emotionTags.slice(0, 3).map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  size="small"
                  variant="outlined"
                  sx={{ fontSize: '0.7rem' }}
                />
              ))}
              {insight.emotionTags.length > 3 && (
                <Chip
                  label={`+${insight.emotionTags.length - 3}`}
                  size="small"
                  sx={{ fontSize: '0.7rem' }}
                />
              )}
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <ScheduleIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                {formatDate(insight.createdAt)}
              </Typography>
              {!insight.isRead && (
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                  }}
                />
              )}
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Fade>
  );
};

export default InsightCard;