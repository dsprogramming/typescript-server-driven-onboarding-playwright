import { describe, expect, it } from 'vitest';
import {
  SiteResourceLoader,
  type ResourceFetch,
} from '../../../src/data/loading/SiteResourceLoader';
import { OnboardingResource } from '../../../src/data/loading/OnboardingResource';
import { DataValidationError } from '../../../src/data/DataValidationError';

describe('Site resource loading', () => {
  it('loads a resource beside the deployed site base path', async () => {
    const requested: string[] = [];
    const fetchResource: ResourceFetch = (url) => {
      requested.push(url.toString());
      return Promise.resolve(
        new Response('{"version":1}', { status: 200 }),
      );
    };
    const loader = new SiteResourceLoader(
      'https://example.test/typescript-server-driven-onboarding-playwright/',
      fetchResource,
    );

    await expect(loader.load(OnboardingResource.Flow)).resolves.toBe(
      '{"version":1}',
    );
    expect(requested).toEqual([
      'https://example.test/typescript-server-driven-onboarding-playwright/flow.json',
    ]);
  });

  it('reports a failed response as a resourceLoad error', async () => {
    const loader = new SiteResourceLoader(
      'https://example.test/typescript-server-driven-onboarding-playwright/',
      () => Promise.resolve(new Response('missing', { status: 404 })),
    );

    let thrown: unknown;
    try {
      await loader.load(OnboardingResource.Config);
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(DataValidationError);
    if (thrown instanceof DataValidationError) {
      expect(thrown.kind).toBe('resourceLoad');
    }
  });
});
