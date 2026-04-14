import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Stack,
  IconButton,
  LinearProgress,
} from '@mui/material';
import {
  Bookmark as BookmarkIcon,
  BookmarkBorder as BookmarkBorderIcon,
  AccessTime as TimeIcon,
  PlayArrow as PlayIcon,
  Article as ArticleIcon,
  SelfImprovement as ExerciseIcon,
} from '@mui/icons-material';
import type { Resource } from '../../types/resources.types';

interface ResourceCardProps {
  resource: Resource;
  onClick: () => void;
  onBookmark: () => void;
  categoryIcon: React.ReactNode;
  categoryColor: string;
}

const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  onClick,
  onBookmark,
  categoryIcon,
  categoryColor,
}) => {
  const getTypeIcon = () => {
    switch (resource.type) {
      case 'article':
        return <ArticleIcon sx={{ fontSize: 16 }} />;
      case 'video':
        return <PlayIcon sx={{ fontSize: 16 }} />;
      case 'exercise':
        return <ExerciseIcon sx={{ fontSize: 16 }} />;
      default:
        return <ArticleIcon sx={{ fontSize: 16 }} />;
    }
  };

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onBookmark();
  };

  return (
    <Card
      sx={{
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        borderLeft: `4px solid ${categoryColor}`,
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 3,
        },
      }}
      onClick={onClick}
    >
      <CardContent>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 1.5,
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <Box
              sx={{
                bgcolor: `${categoryColor}15`,
                borderRadius: 1,
                p: 0.75,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {categoryIcon}
            </Box>
            <Typography variant="subtitle1" fontWeight="medium">
              {resource.title}
            </Typography>
          </Stack>

          <IconButton size="small" onClick={handleBookmarkClick} sx={{ ml: 1 }}>
            {resource.isBookmarked ? (
              <BookmarkIcon sx={{ color: 'warning.main' }} />
            ) : (
              <BookmarkBorderIcon />
            )}
          </IconButton>
        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          paragraph
          sx={{ mb: 2 }}
        >
          {resource.description}
        </Typography>

        <Stack
          direction="row"
          spacing={1}
          sx={{ mb: 2 }}
          flexWrap="wrap"
          useFlexGap
        >
          <Chip
            label={resource.type}
            size="small"
            variant="outlined"
            icon={getTypeIcon()}
          />

          {resource.duration && (
            <Chip
              label={resource.duration}
              size="small"
              variant="outlined"
              icon={<TimeIcon sx={{ fontSize: 14 }} />}
            />
          )}

          {resource.difficulty && (
            <Chip
              label={resource.difficulty}
              size="small"
              color={
                resource.difficulty === 'beginner'
                  ? 'success'
                  : resource.difficulty === 'intermediate'
                  ? 'warning'
                  : 'error'
              }
            />
          )}

          {resource.tags.slice(0, 2).map((tag) => (
            <Chip
              key={tag}
              label={tag}
              size="small"
              variant="outlined"
              sx={{ fontSize: '0.7rem' }}
            />
          ))}

          {resource.tags.length > 2 && (
            <Chip
              label={`+${resource.tags.length - 2}`}
              size="small"
              sx={{ fontSize: '0.7rem' }}
            />
          )}
        </Stack>

        {resource.type === 'exercise' && resource.completion !== undefined && (
          <Box sx={{ mt: 1 }}>
            <Box
              sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}
            >
              <Typography variant="caption" color="text.secondary">
                Progress: {resource.completion}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {resource.completion === 100 ? 'Completed!' : 'In Progress'}
              </Typography>
            </Box>

            <LinearProgress
              variant="determinate"
              value={resource.completion}
              sx={{
                height: 6,
                borderRadius: 3,
                bgcolor: 'grey.100',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 3,
                  bgcolor:
                    resource.completion === 100
                      ? 'success.main'
                      : 'primary.main',
                },
              }}
            />
          </Box>
        )}

        {(resource.author || resource.publishedDate) && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mt: 1, display: 'block' }}
          >
            {resource.author && `By ${resource.author}`}
            {resource.author && resource.publishedDate && ' • '}
            {resource.publishedDate && `Published ${resource.publishedDate}`}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default ResourceCard;