import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../store';

// Add this interface - FIXED: date should be string, not number
interface Reflection {
  emotionLabel?: string;
  emotionScore?: number;
  wordCount?: number;
  date?: string; // Changed from number to string
}

// Fix just the first line - everything else stays exactly as you wrote it
export const selectJournalState = (state: RootState) => {
  const stateWithJournal = state as any;
  return stateWithJournal.journal || {
    reflections: [] as Reflection[],
    currentReflection: null,
    stats: null,
    loading: false,
    error: null,
    success: false,
  };
};

// ALL YOUR EXISTING CODE BELOW STAYS EXACTLY THE SAME
export const selectCurrentReflection = createSelector(
  [selectJournalState],
  (journal) => journal.currentReflection
);

export const selectJournalStats = createSelector(
  [selectJournalState],
  (journal) => journal.stats
);

export const selectJournalLoading = createSelector(
  [selectJournalState],
  (journal) => journal.loading
);

export const selectJournalError = createSelector(
  [selectJournalState],
  (journal) => journal.error
);

export const selectJournalSuccess = createSelector(
  [selectJournalState],
  (journal) => journal.success
);

export const selectAllReflections = createSelector(
  [selectJournalState],
  (journal) => journal.reflections
);

export const selectReflectionsCount = createSelector(
  [selectAllReflections],
  (reflections) => reflections.length
);

export const selectRecentReflections = createSelector(
  [selectAllReflections],
  (reflections) => reflections.slice(0, 5)
);

export const makeSelectReflectionsByEmotion = (emotion: string) =>
  createSelector([selectAllReflections], (reflections) =>
    reflections.filter((reflection: Reflection) => reflection.emotionLabel === emotion)
  );

export const makeSelectReflectionsByDateRange = (startDate: string, endDate: string) =>
  createSelector([selectAllReflections], (reflections) =>
    reflections.filter(
      (reflection: Reflection) =>
        reflection.date && reflection.date >= startDate && reflection.date <= endDate
    )
  );

export const selectTotalWordCount = createSelector(
  [selectAllReflections],
  (reflections) =>
    reflections.reduce((total: number, reflection: Reflection) => total + (reflection.wordCount || 0), 0)
);

export const selectAverageEmotionScore = createSelector(
  [selectAllReflections],
  (reflections) => {
    if (reflections.length === 0) return 0;
    const total = reflections.reduce((sum: number, reflection: Reflection) => sum + (reflection.emotionScore || 0), 0);
    return total / reflections.length;
  }
);

export const selectDominantEmotion = createSelector(
  [selectAllReflections],
  (reflections) => {
    if (reflections.length === 0) return 'neutral';
    
    const emotionCounts: Record<string, number> = {};
    reflections.forEach((reflection: Reflection) => {
      const emotion = reflection.emotionLabel || 'neutral';
      emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
    });
    
    return Object.entries(emotionCounts).reduce((a, b) =>
      a[1] > b[1] ? a : b
    )[0];
  }
);

export const selectLowSentimentReflections = createSelector(
  [selectAllReflections],
  (reflections) =>
    reflections.filter((reflection: Reflection) => (reflection.emotionScore || 0) < 0.3)
);

export const selectHighSentimentReflections = createSelector(
  [selectAllReflections],
  (reflections) =>
    reflections.filter((reflection: Reflection) => (reflection.emotionScore || 0) > 0.7)
);