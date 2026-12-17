export type DataValidationErrorKind =
  | 'jsonSyntax'
  | 'invalidShape'
  | 'invalidFlow'
  | 'unsupportedVersion'
  | 'invalidHoursBounds'
  | 'invalidEquipmentRequirements'
  | 'invalidCapacity'
  | 'ambiguousIdentifier'
  | 'unknownEquipmentItem'
  | 'resourceLoad';

/**
 * A configuration document that cannot be accepted.
 *
 * The kind is stable for tests; the detail names the offending value or path
 * so a fallback is explainable without a stack trace.
 */
export class DataValidationError extends Error {
  readonly kind: DataValidationErrorKind;
  readonly detail: string;

  constructor(kind: DataValidationErrorKind, detail: string) {
    super(`${kind}: ${detail}`);
    this.name = 'DataValidationError';
    this.kind = kind;
    this.detail = detail;
    Object.freeze(this);
  }
}
