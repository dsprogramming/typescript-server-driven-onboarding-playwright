import type { WeeklyHours } from '../../domain/models/WeeklyHours';

export function weeklyHoursSummary(hours: WeeklyHours): string {
  return `${hours.value.toString()} hours / week`;
}
