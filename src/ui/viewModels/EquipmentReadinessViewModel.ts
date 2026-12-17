import { EquipmentReadiness } from '../../domain/models/EquipmentReadiness';
import type { EquipmentConfiguration } from '../../domain/models/EquipmentConfiguration';
import type { EquipmentItem } from '../../domain/models/EquipmentItem';
import type { TransportMode } from '../../domain/models/TransportMode';

export class EquipmentReadinessViewModel {
  readonly transportMode: TransportMode;
  readonly requiredItems: readonly EquipmentItem[];
  readonly #configuration: EquipmentConfiguration;
  readonly #onContinue: (readiness: EquipmentReadiness) => void;
  #confirmedItems: Set<EquipmentItem>;

  constructor(
    transportMode: TransportMode,
    prefilled: EquipmentReadiness | null,
    configuration: EquipmentConfiguration,
    onContinue: (readiness: EquipmentReadiness) => void,
  ) {
    this.transportMode = transportMode;
    this.requiredItems = configuration.itemsFor(transportMode);
    this.#configuration = configuration;
    this.#onContinue = onContinue;
    this.#confirmedItems = new Set(
      prefilled?.transportMode === transportMode
        ? prefilled.confirmedItems
        : [],
    );
  }

  get isComplete(): boolean {
    if (this.#confirmedItems.size !== this.requiredItems.length) {
      return false;
    }
    return this.requiredItems.every((item) =>
      this.#confirmedItems.has(item),
    );
  }

  isConfirmed(item: EquipmentItem): boolean {
    return this.#confirmedItems.has(item);
  }

  toggle(item: EquipmentItem): void {
    if (this.#confirmedItems.has(item)) {
      this.#confirmedItems.delete(item);
    } else {
      this.#confirmedItems.add(item);
    }
  }

  continueTapped(): void {
    const readiness = EquipmentReadiness.create(
      this.transportMode,
      this.#confirmedItems,
      this.#configuration,
    );
    if (readiness !== null) {
      this.#onContinue(readiness);
    }
  }
}
