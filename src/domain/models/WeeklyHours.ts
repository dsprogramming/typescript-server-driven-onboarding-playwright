import type { Decimal } from '../decimal/Decimal';
import type { WeeklyHoursBounds } from './WeeklyHoursBounds';

/**
 * Weekly availability that has already been checked against its configured bounds.
 */
export class WeeklyHours {
  readonly value: Decimal;

  private constructor(value: Decimal) {
    this.value = value;
    Object.freeze(this);
  }

  static create(
    value: Decimal,
    bounds: WeeklyHoursBounds,
  ): WeeklyHours | null {
    if (!bounds.contains(value)) {
      return null;
    }
    return new WeeklyHours(value);
  }
}
