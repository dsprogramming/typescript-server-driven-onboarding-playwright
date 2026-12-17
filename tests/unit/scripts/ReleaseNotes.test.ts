import { describe, expect, it } from 'vitest';
import { releaseNotesFor } from '../../../scripts/release-notes';

const changelog = `# Changelog

## [Unreleased]

### Added

- The next set of changes.

## [1.2.3] — 2026-12-17

### Added

- A [relative document](docs/PLAN.md) and an [external site](https://example.com).
- The [section anchor](#added) and an ![image](docs/diagram.png).

[reference]: docs/REFERENCE.md

## [1.2.2] — 2026-11-01

### Fixed

- An older change.
`;

const options = {
  repository: 'example/routeready',
  tag: 'v1.2.3',
};

describe('Release notes', () => {
  it('extracts exactly the requested version section', () => {
    const notes = releaseNotesFor(changelog, '1.2.3', options);

    expect(notes).toContain('A [relative document]');
    expect(notes).not.toContain('An older change');
    expect(notes).not.toContain('## [1.2.3]');
  });

  it('rewrites relative inline links and images to the tag', () => {
    const notes = releaseNotesFor(changelog, '1.2.3', options);

    expect(notes).toContain(
      'https://github.com/example/routeready/blob/v1.2.3/docs/PLAN.md',
    );
    expect(notes).toContain(
      'https://github.com/example/routeready/blob/v1.2.3/docs/diagram.png',
    );
  });

  it('leaves external and anchor links unchanged', () => {
    const notes = releaseNotesFor(changelog, '1.2.3', options);

    expect(notes).toContain('https://example.com');
    expect(notes).toContain('](#added)');
  });

  it('rewrites relative reference definitions to the tag', () => {
    const notes = releaseNotesFor(changelog, '1.2.3', options);

    expect(notes).toContain(
      '[reference]: https://github.com/example/routeready/blob/v1.2.3/docs/REFERENCE.md',
    );
  });

  it('rejects a changelog without the requested version', () => {
    expect(() =>
      releaseNotesFor(changelog, '9.9.9', options),
    ).toThrow('CHANGELOG.md has no ## [9.9.9] section.');
  });
});
