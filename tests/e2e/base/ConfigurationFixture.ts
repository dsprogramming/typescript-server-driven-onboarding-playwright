import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { OnboardingResource } from '../../../src/data/loading/OnboardingResource';
import type { ConfigurationSection } from './launchApp';

export const ConfigurationFixture = {
  AreaFirstFlow: {
    resource: OnboardingResource.Flow,
    file: 'flow-area-first',
    changes: 'Moves the service-area step before transport.',
  },
  UnsupportedFlowVersion: {
    resource: OnboardingResource.Flow,
    file: 'flow-unsupported-version',
    changes:
      'Declares contract version 2, so the whole definition falls back to the built-in one.',
  },
  NarrowWeeklyHours: {
    resource: OnboardingResource.Config,
    file: 'config-narrow-hours',
    changes:
      'Caps weekly hours at ten, requires one item per transport, and sets every coefficient to one.',
  },
} as const;

export type ConfigurationFixture =
  (typeof ConfigurationFixture)[keyof typeof ConfigurationFixture];

export function configurationSection(
  fixture: ConfigurationFixture,
): ConfigurationSection {
  return {
    resource: fixture.resource,
    body: readFileSync(
      resolve(
        process.cwd(),
        'tests/e2e/fixtures',
        `${fixture.file}.json`,
      ),
      'utf8',
    ),
  };
}
