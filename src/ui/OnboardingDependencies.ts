import { CalculateDeliveryCapacityUseCase } from '../domain/useCases/CalculateDeliveryCapacityUseCase';
import { WeeklyHoursParser } from '../domain/useCases/WeeklyHoursParser';

export class OnboardingDependencies {
  readonly hoursParser: WeeklyHoursParser;
  readonly calculateCapacity: CalculateDeliveryCapacityUseCase;

  constructor(
    hoursParser: WeeklyHoursParser = new WeeklyHoursParser(),
    calculateCapacity: CalculateDeliveryCapacityUseCase = new CalculateDeliveryCapacityUseCase(),
  ) {
    this.hoursParser = hoursParser;
    this.calculateCapacity = calculateCapacity;
  }
}
