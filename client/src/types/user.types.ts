// src/types/user.types.ts
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  bio?: string;
  role: 'student' | 'admin' | 'counselor';
  avatar?: string;
  streak: number;
  reflectionCount: number;
  lastLogin: Date;
  createdAt: Date;
  updatedAt: Date;
  notifications: {
    emailDigest: boolean;
    weeklyInsights: boolean;
    moodReminders: boolean;
    newResources: boolean;
    promotional: boolean;
    securityAlerts: boolean;
    systemUpdates: boolean;
    friendActivity: boolean;
  };
  privacySettings: PrivacySettings;
  preferences: {
    theme: 'light' | 'dark' | 'auto';
    language: string;
    timezone: string;
    dateFormat: string;
    weeklyReportDay: number;
    dailyReminderTime: string;
  };
  stats: {
    totalReflections: number;
    totalWords: number;
    averageMood: number;
    consistencyScore: number;
    mostFrequentEmotion: string;
    longestStreak: number;
  };
}

export interface UpdateProfileData {
  name?: string;
  email?: string;
  phone?: string;
  bio?: string;
  avatar?: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface PrivacySettings {
  dataSharing: 'minimal' | 'standard' | 'full';
  researchParticipation: boolean;
  personalizedAds: boolean;
  locationTracking: boolean;
  analyticsCollection: boolean;
  backupEnabled: boolean;
  autoDeleteOldData: boolean;
  dataRetentionDays: number;
}

export interface DataUsage {
  reflections: {
    count: number;
    size: string;
    lastBackup: Date | null;
  };
  insights: {
    count: number;
    size: string;
    lastBackup: Date | null;
  };
  analytics: {
    count: number;
    size: string;
    lastBackup: Date | null;
  };
  profile: {
    count: number;
    size: string;
    lastBackup: Date | null;
  };
  total: {
    count: number;
    size: string;
  };
}