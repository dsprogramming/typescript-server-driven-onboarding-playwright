import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { OnboardingResource } from '../../../src/data/loading/OnboardingResource';
import type { OnboardingResourceLoading } from '../../../src/data/loading/OnboardingResourceLoading';

/**
 * Serves the deployed files from disk unless a test replaces one section.
 */
export class StaticResourceSource implements OnboardingResourceLoading {
  readonly #replacements: Partial<Record<OnboardingResource, string>>;

  constructor(
    replacements: Partial<Record<OnboardingResource, string>> = {},
  ) {
    this.#replacements = replacements;
  }

  load(resource: OnboardingResource): Promise<string> {
    const replacement = this.#replacements[resource];
    if (replacement !== undefined) {
      return Promise.resolve(replacement);
    }
    return Promise.resolve(
      readFileSync(
        resolve(process.cwd(), 'public', `${resource}.json`),
        'utf8',
      ),
    );
  }
}
