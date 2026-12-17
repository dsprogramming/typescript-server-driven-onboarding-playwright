import { Decimal } from '../../../src/domain/decimal/Decimal';
import { WeeklyHoursBounds } from '../../../src/domain/models/WeeklyHoursBounds';

export function decimal(text: string): Decimal {
  const value = Decimal.parse(text);
  if (value === null) {
    throw new Error(`The test fixture "${text}" is not a decimal.`);
  }
  return value;
}

export function weeklyHoursBounds(
  minimum = '5',
  maximum = '60',
): WeeklyHoursBounds {
  const bounds = WeeklyHoursBounds.create(decimal(minimum), decimal(maximum));
  if (bounds === null) {
    throw new Error(
      `The test fixture bounds ${minimum}..${maximum} are not valid.`,
    );
  }
  return bounds;
}
