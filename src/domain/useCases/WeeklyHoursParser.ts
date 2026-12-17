import { Decimal } from '../decimal/Decimal';
import { WeeklyHours } from '../models/WeeklyHours';
import type { WeeklyHoursBounds } from '../models/WeeklyHoursBounds';
import type { WeeklyHoursError } from './WeeklyHoursError';

export type WeeklyHoursParseResult =
  | { readonly ok: true; readonly value: WeeklyHours }
  | { readonly ok: false; readonly error: WeeklyHoursError };

/**
 * Parses the courier's text into a bounded weekly-hours value.
 *
 * Both a point and a comma are decimal separators, independent of the browser's locale.
 * Only ASCII digits and one separator are accepted; surrounding whitespace is ignored.
 */
export class WeeklyHoursParser {
  parse(text: string, bounds: WeeklyHoursBounds): WeeklyHoursParseResult {
    const trimmed = text.trim();
    if (trimmed.length === 0) {
      return { ok: false, error: { kind: 'empty' } };
    }

    let digits = 0;
    let separators = 0;
    for (const character of trimmed) {
      if (character >= '0' && character <= '9') {
        digits += 1;
      } else if (character === '.' || character === ',') {
        separators += 1;
      } else {
        return { ok: false, error: { kind: 'notANumber' } };
      }
    }

    if (digits === 0 || separators > 1) {
      return { ok: false, error: { kind: 'notANumber' } };
    }

    const value = Decimal.parse(trimmed.replace(',', '.'));
    if (value === null) {
      return { ok: false, error: { kind: 'notANumber' } };
    }

    const hours = WeeklyHours.create(value, bounds);
    if (hours === null) {
      return { ok: false, error: { kind: 'outOfBounds', bounds } };
    }
    return { ok: true, value: hours };
  }
}
