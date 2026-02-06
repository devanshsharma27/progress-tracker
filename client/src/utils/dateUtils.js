// Get all dates in a year for heatmap
export const getYearDates = (year) => {
  const dates = [];
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    dates.push(new Date(d));
  }
  
  return dates;
};

// Format date to YYYY-MM-DD
export const formatDate = (date) => {
  return date.toISOString().split('T')[0];
};

// Get week number
export const getWeekNumber = (date) => {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
};

// Get day name
export const getDayName = (date) => {
  return date.toLocaleDateString('en-US', { weekday: 'short' });
};

// Get month name
export const getMonthName = (date) => {
  return date.toLocaleDateString('en-US', { month: 'short' });
};

// Check if date is today
export const isToday = (date) => {
  const today = new Date();
  return formatDate(date) === formatDate(today);
};

// Check if date is in past
export const isPast = (date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
};