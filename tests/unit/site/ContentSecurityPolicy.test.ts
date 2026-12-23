import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

function policyOf(page: string): string | undefined {
  const html = readFileSync(resolve(process.cwd(), page), 'utf8');
  return /http-equiv="Content-Security-Policy"\s+content="([^"]+)"/.exec(html)?.[1];
}

it('both pages carry the same policy, with no exception for inline code or styles', () => {
  const policy = policyOf('index.html');
  expect(policy).toBe(
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'",
  );
  expect(policyOf('design-kit/index.html')).toBe(policy);
});
