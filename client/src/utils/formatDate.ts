import { format, formatDistance, formatRelative, isToday, isYesterday, isThisWeek, differenceInDays } from 'date-fns';

export type DateFormat = 
  | 'short'      // "MMM dd"
  | 'long'       // "MMMM dd, yyyy"
  | 'full'       // "EEEE, MMMM dd, yyyy"
  | 'relative'   // "2 days ago"
  | 'time'       // "hh:mm a"
  | 'datetime'   // "MMM dd, hh:mm a"
  | 'calendar'   // "Today at 2:30 PM"
  | 'iso'        // "2024-01-15T10:30:00Z"
  | 'yearMonth'  // "Jan 2024"
  | 'monthDay';  // "Jan 15"

/**
 * Format a date with various options
 */
export const formatDate = (
  date: Date | string | number,
  formatType: DateFormat = 'long'
): string => {
  const dateObj = typeof date === 'string' || typeof date === 'number' 
    ? new Date(date) 
    : date;

  if (isNaN(dateObj.getTime())) {
    console.warn('Invalid date provided to formatDate:', date);
    return 'Invalid date';
  }

  switch (formatType) {
    case 'short':
      return format(dateObj, 'MMM dd');
    case 'long':
      return format(dateObj, 'MMMM dd, yyyy');
    case 'full':
      return format(dateObj, 'EEEE, MMMM dd, yyyy');
    case 'relative':
      return formatDistance(dateObj, new Date(), { addSuffix: true });
    case 'time':
      return format(dateObj, 'h:mm a');
    case 'datetime':
      return format(dateObj, 'MMM dd, h:mm a');
    case 'calendar':
      if (isToday(dateObj)) {
        return `Today at ${format(dateObj, 'h:mm a')}`;
      } else if (isYesterday(dateObj)) {
        return `Yesterday at ${format(dateObj, 'h:mm a')}`;
      } else if (isThisWeek(dateObj)) {
        return format(dateObj, 'EEEE, h:mm a');
      } else {
        return format(dateObj, 'MMM dd, yyyy');
      }
    case 'iso':
      return dateObj.toISOString();
    case 'yearMonth':
      return format(dateObj, 'MMM yyyy');
    case 'monthDay':
      return format(dateObj, 'MMM dd');
    default:
      return format(dateObj, 'MMMM dd, yyyy');
  }
};

/**
 * Get relative time (e.g., "2 days ago", "in 3 hours")
 */
export const getRelativeTime = (date: Date | string | number): string => {
  const dateObj = typeof date === 'string' || typeof date === 'number' 
    ? new Date(date) 
    : date;
  return formatDistance(dateObj, new Date(), { addSuffix: true });
};

/**
 * Check if a date is within a certain range
 */
export const isWithinDays = (date: Date | string | number, days: number): boolean => {
  const dateObj = typeof date === 'string' || typeof date === 'number' 
    ? new Date(date) 
    : date;
  const diff = differenceInDays(new Date(), dateObj);
  return diff <= days;
};

/**
 * Get date range label (e.g., "Last 7 days", "This month")
 */
export const getDateRangeLabel = (range: 'week' | 'month' | 'year' | 'all'): string => {
  switch (range) {
    case 'week':
      return 'Last 7 days';
    case 'month':
      return 'Last 30 days';
    case 'year':
      return 'Last 12 months';
    case 'all':
      return 'All time';
    default:
      return 'Last 30 days';
  }
};

/**
 * Format a date range for display
 */
export const formatDateRange = (startDate: Date | string, endDate: Date | string): string => {
  const start = typeof startDate === 'string' ? new Date(startDate) : startDate;
  const end = typeof endDate === 'string' ? new Date(endDate) : endDate;
  
  return `${formatDate(start, 'short')} - ${formatDate(end, 'short')}`;
};

/**
 * Get start date based on range selection
 */
export const getStartDateFromRange = (range: 'week' | 'month' | 'year' | 'all'): Date => {
  const now = new Date();
  
  switch (range) {
    case 'week':
      return new Date(now.setDate(now.getDate() - 7));
    case 'month':
      return new Date(now.setMonth(now.getMonth() - 1));
    case 'year':
      return new Date(now.setFullYear(now.getFullYear() - 1));
    case 'all':
      return new Date(2020, 0, 1); // Far past
    default:
      return new Date(now.setMonth(now.getMonth() - 1));
  }
};

/**
 * Get formatted date for API calls (YYYY-MM-DD)
 */
export const getApiDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'yyyy-MM-dd');
};

/**
 * Parse API date string to Date object
 */
export const parseApiDate = (dateString: string): Date => {
  return new Date(dateString);
};

/**
 * Get day of week name
 */
export const getDayName = (date: Date | string | number, short = false): string => {
  const dateObj = typeof date === 'string' || typeof date === 'number' 
    ? new Date(date) 
    : date;
  return format(dateObj, short ? 'EEE' : 'EEEE');
};

/**
 * Get month name
 */
export const getMonthName = (date: Date | string | number, short = false): string => {
  const dateObj = typeof date === 'string' || typeof date === 'number' 
    ? new Date(date) 
    : date;
  return format(dateObj, short ? 'MMM' : 'MMMM');
};