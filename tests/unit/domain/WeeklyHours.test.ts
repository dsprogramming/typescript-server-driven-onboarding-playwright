import { describe, expect, it } from 'vitest';
import { WeeklyHours } from '../../../src/domain/models/WeeklyHours';
import { WeeklyHoursBounds } from '../../../src/domain/models/WeeklyHoursBounds';
import { decimal, weeklyHoursBounds } from './DomainFixtures';

describe('Weekly hours', () => {
  it.each(['0', '-5'])(
    'rejects a non-positive minimum %s',
    (minimum) => {
      expect(
        WeeklyHoursBounds.create(decimal(minimum), decimal('60')),
      ).toBeNull();
    },
  );

  it('rejects an inverted range', () => {
    expect(
      WeeklyHoursBounds.create(decimal('60'), decimal('5')),
    ).toBeNull();
  });

  it('contains both of its inclusive boundaries', () => {
    const bounds = weeklyHoursBounds();

    expect(bounds.contains(decimal('5'))).toBe(true);
    expect(bounds.contains(decimal('60'))).toBe(true);
    expect(bounds.contains(decimal('12.5'))).toBe(true);
    expect(bounds.contains(decimal('4.99'))).toBe(false);
    expect(bounds.contains(decimal('60.01'))).toBe(false);
  });

  it('creates a value only inside its bounds', () => {
    const bounds = weeklyHoursBounds();

    expect(WeeklyHours.create(decimal('12.5'), bounds)?.value.toString()).toBe(
      '12.5',
    );
    expect(WeeklyHours.create(decimal('2'), bounds)).toBeNull();
    expect(WeeklyHours.create(decimal('61'), bounds)).toBeNull();
  });
});
