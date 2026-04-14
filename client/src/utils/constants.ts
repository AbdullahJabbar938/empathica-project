// src/utils/constants.ts
// Emotion color mapping
export const EmotionColors: Record<string, string> = {
  joy: '#fbbf24', // amber-400
  sadness: '#60a5fa', // blue-400
  anger: '#ef4444', // red-500
  fear: '#8b5cf6', // violet-500
  surprise: '#ec4899', // pink-500
  love: '#f87171', // rose-400
  neutral: '#94a3b8', // slate-400
  stress: '#f97316', // orange-500
  anxiety: '#d97706', // amber-600
};

// Emotion labels
export const EmotionLabels = [
  'joy',
  'sadness', 
  'anger',
  'fear',
  'surprise',
  'love',
  'neutral',
  'stress',
  'anxiety'
] as const;

// Emotion categories
export type Emotion = typeof EmotionLabels[number];

// Sentiment mapping
export const SentimentMapping: Record<Emotion, 'positive' | 'negative' | 'neutral'> = {
  joy: 'positive',
  sadness: 'negative',
  anger: 'negative',
  fear: 'negative',
  surprise: 'positive',
  love: 'positive',
  neutral: 'neutral',
  stress: 'negative',
  anxiety: 'negative',
};

// App constants
export const AppConstants = {
  MAX_TEXT_LENGTH: 2000,
  MIN_TEXT_LENGTH: 10,
  MAX_TAGS: 10,
  REFLECTION_DEBOUNCE_MS: 1500,
  CHART_COLORS: [
    '#3b82f6', // blue-500
    '#10b981', // emerald-500
    '#f59e0b', // amber-500
    '#ef4444', // red-500
    '#8b5cf6', // violet-500
    '#ec4899', // pink-500
    '#14b8a6', // teal-500
    '#f97316', // orange-500
    '#84cc16', // lime-500
  ],
};

// Date formats
export const DateFormats = {
  SHORT: 'MMM d, yyyy',
  LONG: 'MMMM d, yyyy',
  WITH_TIME: 'MMM d, yyyy • h:mm a',
  ISO: 'yyyy-MM-dd',
  TIME_ONLY: 'h:mm a',
};

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    ME: '/api/auth/me',
  },
  REFLECTIONS: {
    BASE: '/api/reflections',
    STATS: '/api/reflections/stats',
    BY_ID: (id: string) => `/api/reflections/${id}`,
  },
  AI_SERVICE: {
    ANALYZE: '/analyze',
    BATCH_ANALYZE: '/analyze/batch',
    HEALTH: '/health',
  },
};

export default {
  EmotionColors,
  EmotionLabels,
  SentimentMapping,
  AppConstants,
  DateFormats,
  API_ENDPOINTS,
};