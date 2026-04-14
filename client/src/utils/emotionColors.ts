// Emotion color mapping for consistent UI
export const emotionColors: Record<string, string> = {
  // Primary emotions
  joy: '#10b981',      // Green
  sadness: '#3b82f6',   // Blue
  anger: '#ef4444',     // Red
  fear: '#8b5cf6',      // Purple
  surprise: '#f59e0b',  // Amber
  love: '#ec4899',      // Pink
  neutral: '#6b7280',   // Gray
  
  // Secondary emotions
  stress: '#f97316',    // Orange
  anxiety: '#8b5cf6',   // Purple (same as fear)
  excitement: '#84cc16', // Lime
  calm: '#06b6d4',      // Cyan
  disgust: '#a855f7',   // Violet
  anticipation: '#14b8a6', // Teal
  trust: '#22c55e',     // Green
};

// Emotion labels for display
export const emotionLabels: Record<string, string> = {
  joy: 'Joy',
  sadness: 'Sadness',
  anger: 'Anger',
  fear: 'Fear',
  surprise: 'Surprise',
  love: 'Love',
  neutral: 'Neutral',
  stress: 'Stress',
  anxiety: 'Anxiety',
  excitement: 'Excitement',
  calm: 'Calm',
  disgust: 'Disgust',
  anticipation: 'Anticipation',
  trust: 'Trust',
};

// Sentiment mapping
export const sentimentColors: Record<string, string> = {
  positive: '#10b981',  // Green
  negative: '#ef4444',   // Red
  mixed: '#f59e0b',      // Amber
  neutral: '#6b7280',    // Gray
};

// Emotion to sentiment mapping
export const emotionToSentiment: Record<string, 'positive' | 'negative' | 'neutral'> = {
  joy: 'positive',
  love: 'positive',
  surprise: 'positive',
  excitement: 'positive',
  calm: 'positive',
  trust: 'positive',
  sadness: 'negative',
  anger: 'negative',
  fear: 'negative',
  stress: 'negative',
  anxiety: 'negative',
  disgust: 'negative',
  neutral: 'neutral',
  anticipation: 'neutral',
};

// Get color for an emotion
export const getEmotionColor = (emotion: string): string => {
  return emotionColors[emotion.toLowerCase()] || emotionColors.neutral;
};

// Get label for an emotion
export const getEmotionLabel = (emotion: string): string => {
  return emotionLabels[emotion.toLowerCase()] || emotion;
};

// Get sentiment for an emotion
export const getSentiment = (emotion: string): 'positive' | 'negative' | 'neutral' => {
  return emotionToSentiment[emotion.toLowerCase()] || 'neutral';
};

// Get sentiment color
export const getSentimentColor = (sentiment: string): string => {
  return sentimentColors[sentiment.toLowerCase()] || sentimentColors.neutral;
};

// Get gradient for emotion (for charts)
export const getEmotionGradient = (emotion: string): string => {
  const color = getEmotionColor(emotion);
  return `linear-gradient(135deg, ${color} 0%, ${color}80 100%)`;
};

// Get light version of emotion color (for backgrounds)
export const getEmotionLightColor = (emotion: string): string => {
  const color = getEmotionColor(emotion);
  return `${color}20`; // 20% opacity
};

// Get dark version of emotion color (for text on colored backgrounds)
export const getEmotionDarkColor = (emotion: string): string => {
  const color = getEmotionColor(emotion);
  // Simple darkening - you can adjust as needed
  return color;
};

// Get contrast color (black or white) for an emotion background
export const getContrastColor = (emotion: string): string => {
  const color = getEmotionColor(emotion);
  // Convert hex to RGB
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  
  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  
  // Return white for dark colors, black for light colors
  return luminance > 0.5 ? '#000000' : '#ffffff';
};

// Get tailwind CSS class for emotion
export const getEmotionTailwindClass = (emotion: string): string => {
  const classes: Record<string, string> = {
    joy: 'bg-green-500 text-white',
    sadness: 'bg-blue-500 text-white',
    anger: 'bg-red-500 text-white',
    fear: 'bg-purple-500 text-white',
    surprise: 'bg-amber-500 text-white',
    love: 'bg-pink-500 text-white',
    neutral: 'bg-gray-500 text-white',
    stress: 'bg-orange-500 text-white',
    anxiety: 'bg-purple-500 text-white',
  };
  return classes[emotion.toLowerCase()] || classes.neutral;
};

// Get all emotions list
export const getAllEmotions = (): string[] => {
  return Object.keys(emotionLabels);
};

// Get positive emotions
export const getPositiveEmotions = (): string[] => {
  return Object.keys(emotionToSentiment).filter(
    emotion => emotionToSentiment[emotion] === 'positive'
  );
};

// Get negative emotions
export const getNegativeEmotions = (): string[] => {
  return Object.keys(emotionToSentiment).filter(
    emotion => emotionToSentiment[emotion] === 'negative'
  );
};

// Get neutral emotions
export const getNeutralEmotions = (): string[] => {
  return Object.keys(emotionToSentiment).filter(
    emotion => emotionToSentiment[emotion] === 'neutral'
  );
};

// Get emotion icon (emoji) for display
export const getEmotionIcon = (emotion: string): string => {
  const icons: Record<string, string> = {
    joy: '😊',
    sadness: '😢',
    anger: '😠',
    fear: '😨',
    surprise: '😲',
    love: '❤️',
    neutral: '😐',
    stress: '😫',
    anxiety: '😰',
    excitement: '🤩',
    calm: '😌',
    disgust: '🤢',
    anticipation: '🤔',
    trust: '🤝',
  };
  return icons[emotion.toLowerCase()] || '😐';
};