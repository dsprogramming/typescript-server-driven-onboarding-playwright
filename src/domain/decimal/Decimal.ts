const DECIMAL_PATTERN =
  /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/;

function compareBigInt(left: bigint, right: bigint): -1 | 0 | 1 {
  if (left < right) {
    return -1;
  }
  if (left > right) {
    return 1;
  }
  return 0;
}

/**
 * An exact finite decimal: a signed integer coefficient and a base-10 scale.
 *
 * Binary floating point never represents a coefficient, so a value such as 0.85 is
 * stored as 85 with scale 2. Multiplication composes coefficients and adds scales;
 * the only rounding operation is the explicit floor.
 */
export class Decimal {
  readonly #coefficient: bigint;
  readonly #scale: number;

  private constructor(coefficient: bigint, scale: number) {
    this.#coefficient = coefficient;
    this.#scale = scale;
    Object.freeze(this);
  }

  static readonly ZERO = new Decimal(0n, 0);
  static readonly ONE = new Decimal(1n, 0);

  /**
   * Reads a finite decimal from text, including a decimal point and a scientific
   * exponent. Surrounding whitespace and a comma separator are not accepted here.
   */
  static parse(text: string): Decimal | null {
    const match = DECIMAL_PATTERN.exec(text);
    if (match === null) {
      return null;
    }

    const integerPart = match[2] ?? '';
    const fractionalPart = match[3] ?? match[4] ?? '';
    const exponentText = match[5];

    let coefficient = BigInt(`${integerPart}${fractionalPart}`);
    if (match[1] === '-') {
      coefficient = -coefficient;
    }
    if (coefficient === 0n) {
      return Decimal.ZERO;
    }

    let scale = fractionalPart.length;
    if (exponentText !== undefined) {
      const exponent = Number(exponentText);
      if (!Number.isSafeInteger(exponent)) {
        return null;
      }
      scale -= exponent;
    }

    if (scale < 0) {
      coefficient *= 10n ** BigInt(-scale);
      scale = 0;
    }

    return Decimal.normalize(coefficient, scale);
  }

  multiply(other: Decimal): Decimal {
    if (this.#coefficient === 0n || other.#coefficient === 0n) {
      return Decimal.ZERO;
    }
    return Decimal.normalize(
      this.#coefficient * other.#coefficient,
      this.#scale + other.#scale,
    );
  }

  compare(other: Decimal): -1 | 0 | 1 {
    if (this.#scale === other.#scale) {
      return compareBigInt(this.#coefficient, other.#coefficient);
    }

    const scale = Math.max(this.#scale, other.#scale);
    const left = this.#coefficient * 10n ** BigInt(scale - this.#scale);
    const right = other.#coefficient * 10n ** BigInt(scale - other.#scale);
    return compareBigInt(left, right);
  }

  equals(other: Decimal): boolean {
    return this.compare(other) === 0;
  }

  isPositive(): boolean {
    return this.#coefficient > 0n;
  }

  isZero(): boolean {
    return this.#coefficient === 0n;
  }

  /**
   * Rounds toward negative infinity once, as the capacity estimate requires.
   */
  floorToBigInt(): bigint {
    if (this.#scale === 0) {
      return this.#coefficient;
    }

    const divisor = 10n ** BigInt(this.#scale);
    const quotient = this.#coefficient / divisor;
    const remainder = this.#coefficient % divisor;
    if (this.#coefficient < 0n && remainder !== 0n) {
      return quotient - 1n;
    }
    return quotient;
  }

  toString(): string {
    const negative = this.#coefficient < 0n;
    const digits = (negative ? -this.#coefficient : this.#coefficient).toString();
    const sign = negative ? '-' : '';

    if (this.#scale === 0) {
      return `${sign}${digits}`;
    }
    if (digits.length <= this.#scale) {
      return `${sign}0.${'0'.repeat(this.#scale - digits.length)}${digits}`;
    }
    const split = digits.length - this.#scale;
    return `${sign}${digits.slice(0, split)}.${digits.slice(split)}`;
  }

  private static normalize(coefficient: bigint, scale: number): Decimal {
    let normalizedCoefficient = coefficient;
    let normalizedScale = scale;
    while (normalizedScale > 0 && normalizedCoefficient % 10n === 0n) {
      normalizedCoefficient /= 10n;
      normalizedScale -= 1;
    }
    return new Decimal(normalizedCoefficient, normalizedScale);
  }
}
