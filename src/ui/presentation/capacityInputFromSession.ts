import { CapacityInput } from '../../domain/models/CapacityInput';
import type { OnboardingSession } from '../../domain/flow/OnboardingSession';

export function capacityInputFromSession(
  session: OnboardingSession,
): CapacityInput | null {
  const transportMode = session.transportMode;
  const serviceArea = session.serviceArea;
  const weeklyHours = session.weeklyHours;
  if (
    transportMode === null ||
    serviceArea === null ||
    weeklyHours === null
  ) {
    return null;
  }
  return new CapacityInput(transportMode, serviceArea, weeklyHours);
}
