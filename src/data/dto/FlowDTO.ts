import type { Decimal } from '../../domain/decimal/Decimal';
import type { StepDTO } from './StepDTO';

export interface FlowDTO {
  readonly version: Decimal;
  readonly steps: readonly StepDTO[];
}
