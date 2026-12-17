/**
 * Joins a count to an English noun, choosing the singular form for exactly one.
 * The estimate is a bigint, so both whole-number representations are accepted.
 */
export function countedNoun(
  count: number | bigint,
  singular: string,
  plural: string,
): string {
  const isOne = typeof count === 'bigint' ? count === 1n : count === 1;
  return `${String(count)} ${isOne ? singular : plural}`;
}
