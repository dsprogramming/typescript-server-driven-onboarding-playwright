import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AppComposition } from '../../../src/composition/AppComposition';
import type { ResourceFetch } from '../../../src/data/loading/SiteResourceLoader';

const baseUrl = 'https://example.test/routeready/';

function deployedResource(pathname: string): Response {
  const file = pathname.endsWith('/flow.json') ? 'flow.json' : 'config.json';
  return new Response(
    readFileSync(resolve(process.cwd(), 'public', file), 'utf8'),
    { status: 200 },
  );
}

describe('Application composition', () => {
  it('loads the complete deployed definition through the concrete graph', async () => {
    const composition = new AppComposition({
      baseUrl,
      fetchResource: (url) => Promise.resolve(deployedResource(url.pathname)),
    });

    const definition = await composition.makeLoadOnboarding().load();

    expect(definition.flow.steps).toHaveLength(6);
    expect(definition.flow.steps.map((step) => step.id)).toEqual([
      'welcome',
      'transport',
      'equipment',
      'area',
      'availability',
      'plan',
    ]);
    expect(
      definition.config.weeklyHoursBounds.maximum.toString(),
    ).toBe('60');
  });

  it('requests both configuration files beside the configured base path', async () => {
    const requested: string[] = [];
    const fetchResource: ResourceFetch = (url) => {
      requested.push(url.toString());
      return Promise.resolve(deployedResource(url.pathname));
    };
    const composition = new AppComposition({ baseUrl, fetchResource });

    await composition.makeLoadOnboarding().load();

    expect(requested.sort()).toEqual([
      'https://example.test/routeready/config.json',
      'https://example.test/routeready/flow.json',
    ]);
  });
});
