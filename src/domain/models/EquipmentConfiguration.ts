import type { EquipmentItem } from './EquipmentItem';
import { allTransportModes } from './TransportMode';
import type { TransportMode } from './TransportMode';

/**
 * The required equipment list for every selectable transport mode.
 */
export class EquipmentConfiguration {
  readonly #requirements: ReadonlyMap<
    TransportMode,
    readonly EquipmentItem[]
  >;

  private constructor(
    requirements: ReadonlyMap<TransportMode, readonly EquipmentItem[]>,
  ) {
    this.#requirements = requirements;
    Object.freeze(this);
  }

  static create(
    requirements: ReadonlyMap<TransportMode, readonly EquipmentItem[]>,
  ): EquipmentConfiguration | null {
    if (requirements.size !== allTransportModes.length) {
      return null;
    }

    const copy = new Map<TransportMode, readonly EquipmentItem[]>();
    for (const transportMode of allTransportModes) {
      const items = requirements.get(transportMode);
      if (items === undefined || items.length === 0) {
        return null;
      }
      if (new Set(items).size !== items.length) {
        return null;
      }
      copy.set(transportMode, Object.freeze([...items]));
    }
    return new EquipmentConfiguration(copy);
  }

  itemsFor(transportMode: TransportMode): readonly EquipmentItem[] {
    return this.#requirements.get(transportMode) ?? [];
  }
}
