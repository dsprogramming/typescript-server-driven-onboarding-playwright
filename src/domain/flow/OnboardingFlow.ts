import { OnboardingSession } from './OnboardingSession';
import type { OnboardingStep } from './OnboardingStep';
import type { StepOutput } from './StepOutput';
import type { ValidatedFlow } from './ValidatedFlow';

export class OnboardingFlow {
  readonly #steps: readonly OnboardingStep[];
  #cursor = 0;
  #session = new OnboardingSession();

  constructor(flow: ValidatedFlow) {
    this.#steps = flow.steps;
  }

  get steps(): readonly OnboardingStep[] {
    return this.#steps;
  }

  get cursor(): number {
    return this.#cursor;
  }

  get session(): OnboardingSession {
    return this.#session;
  }

  get currentStep(): OnboardingStep {
    const step = this.#steps[this.#cursor];
    if (step === undefined) {
      throw new Error('The onboarding flow has no current step.');
    }
    return step;
  }

  advanceWith(output: StepOutput): OnboardingStep | null {
    this.#session.apply(output);
    const next = this.#cursor + 1;
    if (next >= this.#steps.length) {
      return null;
    }
    this.#cursor = next;
    return this.#steps[next] ?? null;
  }

  /**
   * Aligns the flow with a visible history entry. Back and Forward both pass through here.
   */
  moveTo(index: number): void {
    const last = this.#steps.length - 1;
    this.#cursor = Math.min(Math.max(0, index), last);
  }

  restart(): void {
    this.#cursor = 0;
    this.#session = new OnboardingSession();
  }
}
