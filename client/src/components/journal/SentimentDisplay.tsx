import React from 'react';
import { Box, Typography, LinearProgress } from '@mui/material';
import {
  SentimentSatisfiedAlt as PositiveIcon,
  SentimentDissatisfied as NegativeIcon,
  SentimentNeutral as NeutralIcon,
} from '@mui/icons-material';

interface SentimentDisplayProps {
  sentiment: 'positive' | 'negative' | 'neutral';
  score?: number;
}

const SentimentDisplay: React.FC<SentimentDisplayProps> = ({ 
  sentiment, 
  score = 0.5 
}) => {
  const getSentimentConfig = () => {
    switch (sentiment.toLowerCase()) {
      case 'positive':
        return {
          color: '#10b981',
          icon: <PositiveIcon sx={{ color: '#10b981' }} />,
          label: 'Positive',
          gradient: 'linear-gradient(90deg, #10b981 0%, #34d399 100%)',
        };
      case 'negative':
        return {
          color: '#ef4444',
          icon: <NegativeIcon sx={{ color: '#ef4444' }} />,
          label: 'Negative',
          gradient: 'linear-gradient(90deg, #ef4444 0%, #f87171 100%)',
        };
      default:
        return {
          color: '#6b7280',
          icon: <NeutralIcon sx={{ color: '#6b7280' }} />,
          label: 'Neutral',
          gradient: 'linear-gradient(90deg, #6b7280 0%, #9ca3af 100%)',
        };
    }
  };

  const config = getSentimentConfig();

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        {config.icon}
        <Typography variant="body2" sx={{ ml: 1, fontWeight: 600, color: config.color }}>
          {config.label} Sentiment
        </Typography>
        {score !== undefined && (
          <Typography variant="caption" sx={{ ml: 'auto', color: 'text.secondary' }}>
            {Math.round(score * 100)}%
          </Typography>
        )}
      </Box>
      
      <LinearProgress
        variant="determinate"
        value={score * 100}
        sx={{
          height: 8,
          borderRadius: 4,
          backgroundColor: `${config.color}20`,
          '& .MuiLinearProgress-bar': {
            borderRadius: 4,
            background: config.gradient,
          },
        }}
      />
      
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
        <Typography variant="caption" color="text.secondary">
          Low
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Medium
        </Typography>
        <Typography variant="caption" color="text.secondary">
          High
        </Typography>
      </Box>
    </Box>
  );
};

export default SentimentDisplay;