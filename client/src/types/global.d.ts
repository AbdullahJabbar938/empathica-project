// src/types/global.d.ts
export {};

declare global {
  // Jest mocks
  var localStorageMock: {
    getItem: jest.Mock;
    setItem: jest.Mock;
    removeItem: jest.Mock;
    clear: jest.Mock;
    length: number;
    key: jest.Mock;
  };

  // Test utilities
  var testUser: {
    id: string;
    name: string;
    email: string;
    role: string;
    preferences: {
      notifications: boolean;
      theme: string;
    };
  };

  var testReflection: {
    id: string;
    userId: string;
    text: string;
    emotionLabel: string;
    emotionScore: number;
    sentiment: string;
    tags: string[];
    createdAt: string;
    updatedAt: string;
  };
}