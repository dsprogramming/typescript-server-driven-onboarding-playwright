import type { Decimal } from '../decimal/Decimal';

/**
 * The inclusive range a courier's weekly availability must fall within.
 */
export class WeeklyHoursBounds {
  readonly minimum: Decimal;
  readonly maximum: Decimal;

  private constructor(minimum: Decimal, maximum: Decimal) {
    this.minimum = minimum;
    this.maximum = maximum;
    Object.freeze(this);
  }

  static create(minimum: Decimal, maximum: Decimal): WeeklyHoursBounds | null {
    if (!minimum.isPositive() || minimum.compare(maximum) > 0) {
      return null;
    }
    return new WeeklyHoursBounds(minimum, maximum);
  }

  contains(value: Decimal): boolean {
    return (
      value.compare(this.minimum) >= 0 && value.compare(this.maximum) <= 0
    );
  }
}
