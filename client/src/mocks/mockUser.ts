// client/src/mockUser.ts

export interface UserStats {
  totalReflections: number;
  averageMood: number;
  consistencyScore: number;
  totalWords?: number;
  mostFrequentEmotion?: string;
  longestStreak?: number;
}

export interface MockUserType {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin' | 'counselor';
  streak: number;
  reflectionCount: number;
  lastLogin: Date;
  createdAt: Date;
  updatedAt: Date;
  stats: UserStats;
  notifications?: any;
  privacySettings?: any;
  preferences?: any;
}

export const mockUser: MockUserType = {
  id: 'mock-user-123',
  name: 'Test Student',
  email: 'test@student.edu',
  role: 'student',
  streak: 7,
  reflectionCount: 15,
  lastLogin: new Date(),
  createdAt: new Date('2024-01-15'),
  updatedAt: new Date(),
  stats: {
    totalReflections: 15,
    averageMood: 6.8,
    consistencyScore: 85,
    totalWords: 1250,
    mostFrequentEmotion: 'joy',
    longestStreak: 10
  },
  notifications: {
    emailDigest: true,
    weeklyInsights: true,
    moodReminders: true,
    newResources: false,
    promotional: false,
    securityAlerts: true,
    systemUpdates: true,
    friendActivity: false
  },
  privacySettings: {
    dataSharing: 'standard',
    researchParticipation: false,
    personalizedAds: false,
    locationTracking: false,
    analyticsCollection: true,
    backupEnabled: true,
    autoDeleteOldData: false,
    dataRetentionDays: 365
  },
  preferences: {
    theme: 'light',
    language: 'en',
    timezone: 'UTC',
    dateFormat: 'MM/DD/YYYY',
    weeklyReportDay: 0,
    dailyReminderTime: '09:00'
  }
};

export const mockToken = 'mock-jwt-token-for-development';