import { DeliveryCapacity } from '../models/DeliveryCapacity';
import type { CapacityInput } from '../models/CapacityInput';
import type { OnboardingConfig } from '../models/OnboardingConfig';

export class CalculateDeliveryCapacityUseCase {
  calculate(input: CapacityInput, config: OnboardingConfig): DeliveryCapacity {
    const estimate = input.weeklyHours.value
      .multiply(config.capacity.baseStopsPerHour)
      .multiply(
        config.capacity.transportMultiplier(input.transportMode),
      )
      .multiply(config.capacity.areaMultiplier(input.serviceArea));
    return new DeliveryCapacity(estimate.floorToBigInt());
  }
}
