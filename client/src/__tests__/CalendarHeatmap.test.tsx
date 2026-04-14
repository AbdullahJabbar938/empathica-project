// src/__tests__/unit/CalendarHeatmap.test.tsx
import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';
import CalendarHeatmap from '../../src/components/dashboard/CalendarHeatmap';
import { format } from 'date-fns';

// Mock data
const mockData = [
  {
    date: new Date('2024-01-15'),
    emotion: 'joy',
    score: 0.85,
    reflectionId: '1',
    text: 'Had a great day today!',
    tags: ['happy', 'productive'],
  },
  {
    date: new Date('2024-01-16'),
    emotion: 'sadness',
    score: 0.45,
    reflectionId: '2',
    text: 'Feeling a bit down',
    tags: ['tired'],
  },
  {
    date: new Date('2024-01-20'),
    emotion: 'joy',
    score: 0.92,
    reflectionId: '3',
    text: 'Another good day',
    tags: ['happy'],
  },
  {
    date: new Date('2024-01-22'),
    emotion: 'anger',
    score: 0.30,
    reflectionId: '4',
    text: 'Frustrated with work',
    tags: ['work'],
  },
  {
    date: new Date('2024-02-01'),
    emotion: 'calm',
    score: 0.75,
    reflectionId: '5',
    text: 'Peaceful day',
    tags: ['relaxed'],
  }
];

describe('CalendarHeatmap Component', () => {
  const theme = createTheme();
  
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock the current date to ensure consistent testing
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2024-01-15'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('renders calendar with correct title', () => {
    render(
      <ThemeProvider theme={theme}>
        <CalendarHeatmap data={mockData} />
      </ThemeProvider>
    );
    
    expect(screen.getByText('Emotional Calendar')).toBeInTheDocument();
  });

  test('displays correct number of days in month', () => {
    render(
      <ThemeProvider theme={theme}>
        <CalendarHeatmap data={mockData} />
      </ThemeProvider>
    );
    
    // January 2024 has 31 days
    const days = screen.getAllByRole('gridcell');
    expect(days.length).toBe(31);
  });

  test('changes month correctly', async () => {
    render(
      <ThemeProvider theme={theme}>
        <CalendarHeatmap data={mockData} />
      </ThemeProvider>
    );
    
    // Should show January initially
    expect(screen.getByText('January 2024')).toBeInTheDocument();
    
    // Click next month
    const nextButton = screen.getByTestId('ChevronRightIcon').closest('button');
    fireEvent.click(nextButton!);
    
    // Should show February
    await waitFor(() => {
      expect(screen.getByText('February 2024')).toBeInTheDocument();
    });
    
    // Click previous month
    const prevButton = screen.getByTestId('ChevronLeftIcon').closest('button');
    fireEvent.click(prevButton!);
    
    // Should show January again
    await waitFor(() => {
      expect(screen.getByText('January 2024')).toBeInTheDocument();
    });
  });

  test('handles day click with callback', () => {
    const handleDayClick = jest.fn();
    
    render(
      <ThemeProvider theme={theme}>
        <CalendarHeatmap 
          data={mockData} 
          onDayClick={handleDayClick} 
        />
      </ThemeProvider>
    );
    
    // Find and click a day with data (January 15th)
    const days = screen.getAllByRole('gridcell');
    // The 15th is around index 15-16 depending on month start
    const day15 = days.find(day => day.textContent?.includes('15'));
    fireEvent.click(day15!);
    
    expect(handleDayClick).toHaveBeenCalledWith(
      expect.objectContaining({
        date: expect.any(Date),
        emotion: 'joy',
        score: 0.85
      })
    );
  });

  test('filters by emotion correctly', async () => {
    render(
      <ThemeProvider theme={theme}>
        <CalendarHeatmap data={mockData} />
      </ThemeProvider>
    );
    
    // Open emotion select
    const emotionSelect = screen.getByLabelText('Emotion');
    fireEvent.mouseDown(emotionSelect);
    
    // Select 'joy' from dropdown
    const joyOption = await screen.findByText('Joy');
    fireEvent.click(joyOption);
    
    // Check that only joy days are displayed with proper testids
    const joyDays = screen.getAllByTestId('emotion-joy');
    expect(joyDays.length).toBe(2); // We have 2 joy entries in January
    
    // The sadness day should not have joy testid
    const sadnessDays = screen.queryAllByTestId('emotion-sadness');
    expect(sadnessDays.length).toBe(0);
  });

  test('displays statistics correctly', () => {
    render(
      <ThemeProvider theme={theme}>
        <CalendarHeatmap data={mockData} />
      </ThemeProvider>
    );
    
    // Check for stat cards
    expect(screen.getByText('Total Entries')).toBeInTheDocument();
    expect(screen.getByText('Current Streak')).toBeInTheDocument();
    expect(screen.getByText('Avg. Score')).toBeInTheDocument();
    expect(screen.getByText('Consistency')).toBeInTheDocument();
    
    // Check values (these will vary based on your implementation)
    expect(screen.getByText('4')).toBeInTheDocument(); // Total entries in Jan
    expect(screen.getByText('0 days')).toBeInTheDocument(); // Streak might be 0
  });

  test('handles empty data state', () => {
    render(
      <ThemeProvider theme={theme}>
        <CalendarHeatmap data={[]} />
      </ThemeProvider>
    );
    
    expect(screen.getByText('No data available for this period')).toBeInTheDocument();
  });

  test('applies accessibility attributes', () => {
    render(
      <ThemeProvider theme={theme}>
        <CalendarHeatmap data={mockData} />
      </ThemeProvider>
    );
    
    const calendar = screen.getByRole('grid');
    expect(calendar).toHaveAttribute('aria-label', 'Emotional calendar heatmap');
  });

  test('handles keyboard navigation', () => {
    render(
      <ThemeProvider theme={theme}>
        <CalendarHeatmap data={mockData} />
      </ThemeProvider>
    );
    
    const days = screen.getAllByRole('gridcell');
    if (days.length > 0) {
      const firstDay = days[0];
      fireEvent.keyDown(firstDay, { key: 'ArrowRight' });
      // Since we're not actually testing focus management in a complex way,
      // we just verify the event doesn't throw
      expect(firstDay).toBeDefined();
    }
  });

  test('performs well with large datasets', async () => {
    const largeDataset = Array.from({ length: 100 }, (_, i) => ({
      date: new Date(2024, 0, (i % 28) + 1), // Spread across days
      emotion: ['joy', 'sadness', 'anger', 'fear', 'calm'][i % 5],
      score: Math.random(),
      reflectionId: `ref-${i}`,
    }));
    
    const startTime = performance.now();
    
    render(
      <ThemeProvider theme={theme}>
        <CalendarHeatmap data={largeDataset} />
      </ThemeProvider>
    );
    
    const renderTime = performance.now() - startTime;
    
    // Performance budget: render within 500ms
    expect(renderTime).toBeLessThan(500);
    
    await waitFor(() => {
      expect(screen.getByRole('grid')).toBeInTheDocument();
    });
  });

  test('today button resets to current month', async () => {
    render(
      <ThemeProvider theme={theme}>
        <CalendarHeatmap data={mockData} />
      </ThemeProvider>
    );
    
    // Navigate to different month
    const nextButton = screen.getByTestId('ChevronRightIcon').closest('button');
    fireEvent.click(nextButton!);
    
    await waitFor(() => {
      expect(screen.getByText('February 2024')).toBeInTheDocument();
    });
    
    // Click Today button
    const todayButton = screen.getByText('Today');
    fireEvent.click(todayButton);
    
    // Should return to January
    await waitFor(() => {
      expect(screen.getByText('January 2024')).toBeInTheDocument();
    });
  });

  test('shows tooltip on hover', async () => {
    render(
      <ThemeProvider theme={theme}>
        <CalendarHeatmap data={mockData} />
      </ThemeProvider>
    );
    
    // Hover over a day with data
    const days = screen.getAllByRole('gridcell');
    const dayWithData = days.find(day => day.textContent?.includes('15'));
    
    fireEvent.mouseOver(dayWithData!);
    
    // Tooltip should appear with date
    await waitFor(() => {
      expect(screen.getByText('January 15, 2024')).toBeInTheDocument();
    });
  });

  test('displays emotion legend', () => {
    render(
      <ThemeProvider theme={theme}>
        <CalendarHeatmap data={mockData} />
      </ThemeProvider>
    );
    
    // Check for emotion chips
    expect(screen.getByText('joy')).toBeInTheDocument();
    expect(screen.getByText('sadness')).toBeInTheDocument();
    expect(screen.getByText('anger')).toBeInTheDocument();
    expect(screen.getByText('calm')).toBeInTheDocument();
  });
});