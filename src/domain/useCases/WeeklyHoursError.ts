import type { WeeklyHoursBounds } from '../models/WeeklyHoursBounds';

export type WeeklyHoursError =
  | { readonly kind: 'empty' }
  | { readonly kind: 'notANumber' }
  | { readonly kind: 'outOfBounds'; readonly bounds: WeeklyHoursBounds };
