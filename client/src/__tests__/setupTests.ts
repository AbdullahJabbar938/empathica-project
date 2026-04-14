// src/tests/setupTests.ts
import '@testing-library/jest-dom';
import { configure } from '@testing-library/react';

// Configure testing library
configure({
  testIdAttribute: 'data-testid',
  asyncUtilTimeout: 10000,
});

// Mock window.matchMedia
const mockMatchMedia = () => {
  return {
    matches: false,
    media: '',
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  };
};

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn(mockMatchMedia),
});

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value.toString();
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
    key: jest.fn((index: number) => {
      const keys = Object.keys(store);
      return keys[index] || null;
    }),
    get length() {
      return Object.keys(store).length;
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock IntersectionObserver
const MockIntersectionObserver = jest.fn(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
  root: null,
  rootMargin: '',
  thresholds: [],
  takeRecords: jest.fn(),
}));

Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
});

// Mock ResizeObserver
const MockResizeObserver = jest.fn(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  configurable: true,
  value: MockResizeObserver,
});

// Mock fetch
(global as any).fetch = jest.fn();

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();
  localStorageMock.clear();
});

// Declare global types
declare global {
  // eslint-disable-next-line no-var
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
  
  // eslint-disable-next-line no-var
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

// Global test utilities
global.testUser = {
  id: 'test-user-id',
  name: 'Test User',
  email: 'test@university.edu',
  role: 'student',
  preferences: {
    notifications: true,
    theme: 'light',
  },
};

global.testReflection = {
  id: 'test-reflection-id',
  userId: 'test-user-id',
  text: 'This is a test reflection about my day.',
  emotionLabel: 'joy',
  emotionScore: 0.85,
  sentiment: 'positive',
  tags: ['test', 'academic'],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};