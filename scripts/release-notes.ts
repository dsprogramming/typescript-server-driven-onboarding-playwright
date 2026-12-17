import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export interface ReleaseNotesOptions {
  readonly repository: string;
  readonly tag: string;
}

/**
 * Reads one version's section from the changelog and rewrites its relative
 * Markdown links to the tagged repository.
 */
export function releaseNotesFor(
  changelog: string,
  version: string,
  { repository, tag }: ReleaseNotesOptions,
): string {
  const lines = changelog.split(/\r?\n/);
  const heading = `## [${version}]`;
  const start = lines.findIndex((line) => line.startsWith(heading));
  if (start === -1) {
    throw new Error(`CHANGELOG.md has no ${heading} section.`);
  }

  const end = lines.findIndex(
    (line, index) => index > start && line.startsWith('## '),
  );
  const body = lines
    .slice(start + 1, end === -1 ? lines.length : end)
    .join('\n')
    .trim();
  if (body.length === 0) {
    throw new Error(`The ${heading} section is empty.`);
  }

  return rewriteRelativeLinks(body, repository, tag);
}

function rewriteRelativeLinks(
  markdown: string,
  repository: string,
  tag: string,
): string {
  const base = `https://github.com/${repository}/blob/${tag}`;
  const inline = markdown.replace(
    /(!?\[[^\]]*\]\()([^)\s]+)([^)]*\))/g,
    (
      match: string,
      prefix: string,
      target: string,
      suffix: string,
    ) =>
      isRelative(target)
        ? `${prefix}${base}/${target.replace(/^\.?\//, '')}${suffix}`
        : match,
  );
  return inline.replace(
    /^(\s*\[[^\]]+\]:\s*)(\S+)(.*)$/gm,
    (
      match: string,
      prefix: string,
      target: string,
      suffix: string,
    ) =>
      isRelative(target)
        ? `${prefix}${base}/${target.replace(/^\.?\//, '')}${suffix}`
        : match,
  );
}

function isRelative(target: string): boolean {
  return !/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(target);
}

function main(): void {
  const tag = process.env.GITHUB_REF_NAME;
  const repository = process.env.GITHUB_REPOSITORY;
  if (
    tag === undefined ||
    !tag.startsWith('v') ||
    repository === undefined
  ) {
    console.error(
      'Release notes need a v-prefixed GITHUB_REF_NAME and GITHUB_REPOSITORY.',
    );
    process.exitCode = 1;
    return;
  }

  const changelog = readFileSync(
    resolve(process.cwd(), 'CHANGELOG.md'),
    'utf8',
  );
  process.stdout.write(
    `${releaseNotesFor(changelog, tag.slice(1), { repository, tag })}\n`,
  );
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main();
}
