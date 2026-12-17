/**
 * A whole-stop weekly planning estimate.
 */
export class DeliveryCapacity {
  readonly estimatedStops: bigint;

  constructor(estimatedStops: bigint) {
    this.estimatedStops = estimatedStops < 0n ? 0n : estimatedStops;
    Object.freeze(this);
  }
}
