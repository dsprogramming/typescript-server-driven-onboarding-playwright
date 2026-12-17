import { DataValidationError } from '../DataValidationError';
import type { OnboardingResource } from './OnboardingResource';
import type { OnboardingResourceLoading } from './OnboardingResourceLoading';

export type ResourceFetch = (url: URL) => Promise<Response>;

/**
 * Loads the two configuration files deployed beside the site.
 */
export class SiteResourceLoader implements OnboardingResourceLoading {
  readonly #baseUrl: string;
  readonly #fetchResource: ResourceFetch;

  constructor(
    baseUrl: string,
    fetchResource: ResourceFetch = (url) => fetch(url),
  ) {
    this.#baseUrl = baseUrl;
    this.#fetchResource = fetchResource;
  }

  async load(resource: OnboardingResource): Promise<string> {
    const url = new URL(`${resource}.json`, this.#baseUrl);
    const response = await this.#fetchResource(url);
    if (!response.ok) {
      throw new DataValidationError(
        'resourceLoad',
        `${url.toString()} responded with ${String(response.status)}.`,
      );
    }
    return response.text();
  }
}
