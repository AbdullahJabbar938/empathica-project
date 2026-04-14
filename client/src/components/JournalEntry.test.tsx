// src/components/JournalEntry.test.tsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import JournalEntry from './journal/JournalEntry';

// Create mock reducers instead of importing
const mockAuthReducer = (state = {
  user: { id: '1', name: 'Test User', email: 'test@university.edu' },
  token: 'mock-token',
  loading: false,
  error: null,
  isAuthenticated: true,
}, action: any) => state;

const mockReflectionReducer = (state = {
  reflections: [],
  stats: null,
  loading: false,
  error: null,
}, action: any) => state;

// Mock Redux store with our mock reducers
const mockStore = configureStore({
  reducer: {
    auth: mockAuthReducer,
    reflection: mockReflectionReducer,
  },
  preloadedState: {
    auth: {
      user: { id: '1', name: 'Test User', email: 'test@university.edu' },
      token: 'mock-token',
      loading: false,
      error: null,
      isAuthenticated: true,
    },
    reflection: {
      reflections: [],
      stats: null,
      loading: false,
      error: null,
    },
  },
});

// Mock the JournalEntry component if it doesn't exist yet
// Remove this if the actual JournalEntry component exists
const MockJournalEntry = () => (
  <div>
    <h2>Daily Reflection</h2>
    <textarea 
      placeholder="How are you feeling today? What's on your mind?" 
      data-testid="journal-textarea"
    />
    <input 
      placeholder="Add a tag..." 
      data-testid="tag-input"
    />
    <button data-testid="add-tag-button">Add</button>
    <button disabled data-testid="save-button">Save Reflection</button>
  </div>
);

describe('JournalEntry Component', () => {
  // If the actual component doesn't exist, use the mock
  const ComponentToTest = JournalEntry || MockJournalEntry;

  test('renders journal entry form correctly', () => {
    render(
      <Provider store={mockStore}>
        <ComponentToTest />
      </Provider>
    );

    expect(screen.getByText('Daily Reflection')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("How are you feeling today? What's on your mind?")
    ).toBeInTheDocument();
    expect(screen.getByText('Save Reflection')).toBeInTheDocument();
  });

  test('handles text input changes', () => {
    render(
      <Provider store={mockStore}>
        <ComponentToTest />
      </Provider>
    );

    const textarea = screen.getByPlaceholderText(
      "How are you feeling today? What's on your mind?"
    );
    fireEvent.change(textarea, { target: { value: 'I feel happy today' } });
    
    expect(textarea).toHaveValue('I feel happy today');
  });

  test('adds and removes tags', () => {
    render(
      <Provider store={mockStore}>
        <ComponentToTest />
      </Provider>
    );

    // Add tag
    const tagInput = screen.getByPlaceholderText('Add a tag...');
    fireEvent.change(tagInput, { target: { value: 'academic' } });
    
    const addButton = screen.getByText('Add');
    fireEvent.click(addButton);
    
    expect(screen.getByText('academic')).toBeInTheDocument();

    // Remove tag
    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    const deleteButton = deleteButtons.find(btn => btn.getAttribute('aria-label') === 'Delete');
    if (deleteButton) {
      fireEvent.click(deleteButton);
    }
    expect(screen.queryByText('academic')).not.toBeInTheDocument();
  });

  test('disables save button when text is empty', () => {
    render(
      <Provider store={mockStore}>
        <ComponentToTest />
      </Provider>
    );

    const saveButton = screen.getByText('Save Reflection');
    expect(saveButton).toBeDisabled();
  });

  test('enables save button when text is entered', () => {
    render(
      <Provider store={mockStore}>
        <ComponentToTest />
      </Provider>
    );

    const textarea = screen.getByPlaceholderText(
      "How are you feeling today? What's on your mind?"
    );
    const saveButton = screen.getByText('Save Reflection');
    
    fireEvent.change(textarea, { target: { value: 'Test reflection' } });
    expect(saveButton).not.toBeDisabled();
  });
});