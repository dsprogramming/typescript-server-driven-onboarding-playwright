import { DataValidationError } from '../DataValidationError';

function compareIdentifiers(left: string, right: string): number {
  if (left < right) {
    return -1;
  }
  if (left > right) {
    return 1;
  }
  return 0;
}

/**
 * Re-keys wire entries onto closed domain identities.
 *
 * Unknown identifiers are dropped; completeness is then a domain decision.
 * Two identifiers that collapse onto the same domain key are rejected instead of
 * silently overwriting an entry. Entries are visited in identifier order so the
 * reported ambiguity does not depend on object property order.
 */
export function mappedToDomainKeys<WireValue, DomainKey, DomainValue>(
  entries: Readonly<Record<string, WireValue>>,
  mapKey: (identifier: string) => DomainKey | undefined,
  mapValue: (value: WireValue) => DomainValue,
): Map<DomainKey, DomainValue> {
  const result = new Map<DomainKey, DomainValue>();
  const sortedEntries = Object.entries(entries).sort(([left], [right]) =>
    compareIdentifiers(left, right),
  );

  for (const [identifier, wireValue] of sortedEntries) {
    const domainKey = mapKey(identifier);
    if (domainKey === undefined) {
      continue;
    }
    const mappedValue = mapValue(wireValue);
    if (result.has(domainKey)) {
      throw new DataValidationError('ambiguousIdentifier', identifier);
    }
    result.set(domainKey, mappedValue);
  }
  return result;
}
