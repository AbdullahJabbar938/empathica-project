import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../store';

// Define types for the dashboard data
interface EmotionDistributionItem {
  _id: string;
  count: number;
  avgScore: number;
}

interface TimelineItem {
  _id: string;
  avgScore: number;
  count: number;
}

interface WeeklyPattern {
  week: number;
  year: number;
  avgScore: number;
  dominantEmotion: string;
}

interface TagDistributionItem {
  _id: string;
  count: number;
}

interface DashboardStats {
  emotionDistribution: EmotionDistributionItem[];
  timeline: TimelineItem[];
  weeklyPatterns: WeeklyPattern[];
  tagDistribution: TagDistributionItem[];
  totalReflections: number;
  streak: number;
  averageScore: number;
  dominantEmotion: string;
}

// Select the entire dashboard slice with fallback
export const selectDashboardState = (state: RootState) => {
  const stateWithDashboard = state as any;
  return stateWithDashboard.dashboard || {
    stats: null as DashboardStats | null,
    loading: false,
    error: null,
  };
};

// Select specific properties from dashboard slice
export const selectDashboardStats = createSelector(
  [selectDashboardState],
  (dashboard): DashboardStats | null => dashboard.stats
);

export const selectDashboardLoading = createSelector(
  [selectDashboardState],
  (dashboard): boolean => dashboard.loading
);

export const selectDashboardError = createSelector(
  [selectDashboardState],
  (dashboard): string | null => dashboard.error
);

// Derived selectors
export const selectCurrentStreak = createSelector(
  [selectDashboardStats],
  (stats): number => stats?.streak || 0
);

export const selectTotalReflections = createSelector(
  [selectDashboardStats],
  (stats): number => stats?.totalReflections || 0
);

export const selectAverageScore = createSelector(
  [selectDashboardStats],
  (stats): number => stats?.averageScore || 0
);

export const selectDominantEmotionFromStats = createSelector(
  [selectDashboardStats],
  (stats): string => stats?.dominantEmotion || 'neutral'
);

export const selectEmotionDistribution = createSelector(
  [selectDashboardStats],
  (stats): EmotionDistributionItem[] => stats?.emotionDistribution || []
);

export const selectMoodTimeline = createSelector(
  [selectDashboardStats],
  (stats): TimelineItem[] => stats?.timeline || []
);

export const selectWeeklyPatterns = createSelector(
  [selectDashboardStats],
  (stats): WeeklyPattern[] => stats?.weeklyPatterns || []
);

export const selectTagDistribution = createSelector(
  [selectDashboardStats],
  (stats): TagDistributionItem[] => stats?.tagDistribution || []
);

// Get top 5 emotions
export const selectTopEmotions = createSelector(
  [selectEmotionDistribution],
  (distribution: EmotionDistributionItem[]) =>
    distribution
      .sort((a: EmotionDistributionItem, b: EmotionDistributionItem) => b.count - a.count)
      .slice(0, 5)
      .map((item: EmotionDistributionItem) => ({
        emotion: item._id,
        count: item.count,
        avgScore: item.avgScore,
      }))
);

// Get recent timeline data (last 7 days)
export const selectRecentTimeline = createSelector(
  [selectMoodTimeline],
  (timeline: TimelineItem[]): TimelineItem[] => timeline.slice(-7)
);

// Get highest emotion score
export const selectHighestScore = createSelector(
  [selectMoodTimeline],
  (timeline: TimelineItem[]): number => {
    if (timeline.length === 0) return 0;
    return Math.max(...timeline.map((item: TimelineItem) => item.avgScore));
  }
);

// Get lowest emotion score
export const selectLowestScore = createSelector(
  [selectMoodTimeline],
  (timeline: TimelineItem[]): number => {
    if (timeline.length === 0) return 0;
    return Math.min(...timeline.map((item: TimelineItem) => item.avgScore));
  }
);