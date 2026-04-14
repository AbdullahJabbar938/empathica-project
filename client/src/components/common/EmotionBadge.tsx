import React from 'react';
import { Chip, Box } from '@mui/material';

interface EmotionBadgeProps {
  emotion: string;
  score?: number;
  size?: 'small' | 'medium';
}

const emotionColors: { [key: string]: string } = {
  joy: '#10b981',
  sadness: '#3b82f6',
  anger: '#ef4444',
  fear: '#8b5cf6',
  surprise: '#f59e0b',
  love: '#ec4899',
  neutral: '#6b7280',
  stress: '#f97316',
  anxiety: '#8b5cf6',
};

const EmotionBadge: React.FC<EmotionBadgeProps> = ({ 
  emotion, 
  score, 
  size = 'medium' 
}) => {
  const color = emotionColors[emotion.toLowerCase()] || '#6b7280';
  
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
      <Chip
        label={
          score !== undefined 
            ? `${emotion} (${(score * 100).toFixed(0)}%)`
            : emotion
        }
        size={size}
        sx={{
          backgroundColor: `${color}20`,
          color: color,
          fontWeight: 600,
          border: `1px solid ${color}40`,
          '& .MuiChip-label': {
            px: 1.5,
          },
        }}
      />
    </Box>
  );
};

export default EmotionBadge;