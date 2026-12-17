import { describe, expect, it } from 'vitest';
import { WeeklyHoursParser } from '../../../../src/domain/useCases/WeeklyHoursParser';
import type { WeeklyHours } from '../../../../src/domain/models/WeeklyHours';
import { WeeklyHoursViewModel } from '../../../../src/ui/viewModels/WeeklyHoursViewModel';
import { weeklyHours, weeklyHoursBounds } from '../../domain/DomainFixtures';

describe('Weekly hours view model', () => {
  it('reports invalid input as typed feedback and does not continue', () => {
    const bounds = weeklyHoursBounds();
    const outputs: WeeklyHours[] = [];
    const model = new WeeklyHoursViewModel(
      null,
      bounds,
      new WeeklyHoursParser(),
      (hours) => {
        outputs.push(hours);
      },
    );

    model.inputChanged('2');
    model.continueTapped();

    expect(model.error).toEqual({ kind: 'outOfBounds', bounds });
    expect(outputs).toEqual([]);
  });

  it('clears feedback as soon as the input changes', () => {
    const model = new WeeklyHoursViewModel(
      null,
      weeklyHoursBounds(),
      new WeeklyHoursParser(),
      () => {
        // The test only inspects the error state.
      },
    );

    model.inputChanged('2');
    model.continueTapped();
    expect(model.error).not.toBeNull();

    model.inputChanged('20');
    expect(model.error).toBeNull();
  });

  it('emits bounded weekly hours after accepting a comma separator', () => {
    const outputs: WeeklyHours[] = [];
    const model = new WeeklyHoursViewModel(
      null,
      weeklyHoursBounds(),
      new WeeklyHoursParser(),
      (hours) => {
        outputs.push(hours);
      },
    );

    model.inputChanged('12,5');
    model.continueTapped();

    expect(outputs).toHaveLength(1);
    expect(outputs[0]?.value.toString()).toBe('12.5');
  });

  it('prefills the previous value as editable text', () => {
    const model = new WeeklyHoursViewModel(
      weeklyHours('20'),
      weeklyHoursBounds(),
      new WeeklyHoursParser(),
      () => {
        // No continuation is needed for this assertion.
      },
    );

    expect(model.input).toBe('20');
  });
});
