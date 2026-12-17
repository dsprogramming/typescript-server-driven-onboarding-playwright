import type { EquipmentConfiguration } from './EquipmentConfiguration';
import type { EquipmentItem } from './EquipmentItem';
import type { TransportMode } from './TransportMode';

/**
 * Proof that every configured item for one transport was confirmed.
 */
export class EquipmentReadiness {
  readonly transportMode: TransportMode;
  readonly #confirmedItems: ReadonlySet<EquipmentItem>;

  private constructor(
    transportMode: TransportMode,
    confirmedItems: ReadonlySet<EquipmentItem>,
  ) {
    this.transportMode = transportMode;
    this.#confirmedItems = confirmedItems;
    Object.freeze(this);
  }

  static create(
    transportMode: TransportMode,
    confirmedItems: ReadonlySet<EquipmentItem>,
    configuration: EquipmentConfiguration,
  ): EquipmentReadiness | null {
    const required = new Set(configuration.itemsFor(transportMode));
    if (required.size !== confirmedItems.size) {
      return null;
    }
    for (const item of required) {
      if (!confirmedItems.has(item)) {
        return null;
      }
    }
    return new EquipmentReadiness(transportMode, new Set(confirmedItems));
  }

  get confirmedItems(): ReadonlySet<EquipmentItem> {
    return new Set(this.#confirmedItems);
  }

  get confirmedCount(): number {
    return this.#confirmedItems.size;
  }

  isConfirmed(item: EquipmentItem): boolean {
    return this.#confirmedItems.has(item);
  }
}
