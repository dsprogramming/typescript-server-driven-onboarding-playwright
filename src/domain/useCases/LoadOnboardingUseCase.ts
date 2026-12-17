import type { OnboardingDefinition } from '../flow/OnboardingDefinition';
import type { OnboardingDefinitionProviding } from './OnboardingDefinitionProviding';

export class LoadOnboardingUseCase {
  readonly #provider: OnboardingDefinitionProviding;

  constructor(provider: OnboardingDefinitionProviding) {
    this.#provider = provider;
  }

  load(): Promise<OnboardingDefinition> {
    return this.#provider.definition();
  }
}
