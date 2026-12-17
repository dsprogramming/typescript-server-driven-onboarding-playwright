import { describe, expect, it } from 'vitest';
import { OnboardingSession } from '../../../../src/domain/flow/OnboardingSession';
import { StepOutputKind } from '../../../../src/domain/flow/StepOutput';
import { ServiceArea } from '../../../../src/domain/models/ServiceArea';
import { TransportMode } from '../../../../src/domain/models/TransportMode';
import { capacityInputFromSession } from '../../../../src/ui/presentation/capacityInputFromSession';
import { weeklyHours } from '../../domain/DomainFixtures';

describe('Capacity input from a session', () => {
  it('returns null until transport, area, and weekly hours are present', () => {
    const session = new OnboardingSession();

    expect(capacityInputFromSession(session)).toBeNull();

    session.apply({
      kind: StepOutputKind.TransportMode,
      value: TransportMode.Bicycle,
    });
    expect(capacityInputFromSession(session)).toBeNull();

    session.apply({
      kind: StepOutputKind.ServiceArea,
      value: ServiceArea.Mixed,
    });
    expect(capacityInputFromSession(session)).toBeNull();

    const hours = weeklyHours('20');
    session.apply({ kind: StepOutputKind.WeeklyHours, value: hours });
    expect(capacityInputFromSession(session)?.weeklyHours).toBe(hours);
  });

  it('builds the input from a complete planning session', () => {
    const session = new OnboardingSession();
    session.apply({
      kind: StepOutputKind.TransportMode,
      value: TransportMode.Car,
    });
    session.apply({
      kind: StepOutputKind.ServiceArea,
      value: ServiceArea.Residential,
    });
    session.apply({
      kind: StepOutputKind.WeeklyHours,
      value: weeklyHours('12.5'),
    });

    const input = capacityInputFromSession(session);

    expect(input).not.toBeNull();
    expect(input?.transportMode).toBe(TransportMode.Car);
    expect(input?.serviceArea).toBe(ServiceArea.Residential);
    expect(input?.weeklyHours.value.toString()).toBe('12.5');
  });
});
