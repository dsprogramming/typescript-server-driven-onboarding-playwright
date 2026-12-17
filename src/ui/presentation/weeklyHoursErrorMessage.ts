import type { WeeklyHoursError } from '../../domain/useCases/WeeklyHoursError';

export function weeklyHoursErrorMessage(error: WeeklyHoursError): string {
  switch (error.kind) {
    case 'empty':
      return 'Enter the number of hours you want to deliver each week.';
    case 'notANumber':
      return 'Use a number such as 20 or 12.5.';
    case 'outOfBounds':
      return `Choose between ${error.bounds.minimum.toString()} and ${error.bounds.maximum.toString()} hours per week.`;
  }
}
