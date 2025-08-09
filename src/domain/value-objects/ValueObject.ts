/**
 * Base Value Object
 * 
 * Abstract base class for all value objects in the domain
 * Value objects are immutable and equality is based on their value
 */

export abstract class ValueObject<T> {
  protected readonly _value: T;

  protected constructor(value: T) {
    this._value = value;
    this.validate();
  }

  public get value(): T {
    return this._value;
  }

  public equals(other: ValueObject<T>): boolean {
    if (this === other) return true;
    if (!other) return false;
    if (this.constructor !== other.constructor) return false;
    
    return this.isEqual(other._value);
  }

  public toString(): string {
    return String(this._value);
  }

  protected abstract validate(): void;

  protected isEqual(otherValue: T): boolean {
    return this._value === otherValue;
  }
}