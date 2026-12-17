import type { WeeklyHours } from '../../domain/models/WeeklyHours';
import type { WeeklyHoursBounds } from '../../domain/models/WeeklyHoursBounds';
import type { WeeklyHoursError } from '../../domain/useCases/WeeklyHoursError';
import type { WeeklyHoursParser } from '../../domain/useCases/WeeklyHoursParser';

export class WeeklyHoursViewModel {
  readonly #bounds: WeeklyHoursBounds;
  readonly #parser: WeeklyHoursParser;
  readonly #onContinue: (hours: WeeklyHours) => void;
  #input: string;
  #error: WeeklyHoursError | null = null;

  constructor(
    prefilled: WeeklyHours | null,
    bounds: WeeklyHoursBounds,
    parser: WeeklyHoursParser,
    onContinue: (hours: WeeklyHours) => void,
  ) {
    this.#bounds = bounds;
    this.#parser = parser;
    this.#onContinue = onContinue;
    this.#input = prefilled?.value.toString() ?? '';
  }

  get input(): string {
    return this.#input;
  }

  get error(): WeeklyHoursError | null {
    return this.#error;
  }

  inputChanged(value: string): void {
    this.#input = value;
    this.#error = null;
  }

  continueTapped(): void {
    const result = this.#parser.parse(this.#input, this.#bounds);
    if (!result.ok) {
      this.#error = result.error;
      return;
    }
    this.#error = null;
    this.#onContinue(result.value);
  }
}
