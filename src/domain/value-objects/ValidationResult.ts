/**
 * Validation Result Value Object
 * 
 * Represents the result of validation operations
 */

export class ValidationResult {
  private constructor(
    private readonly _isValid: boolean,
    private readonly _errors: readonly string[] = []
  ) {}

  public static valid(): ValidationResult {
    return new ValidationResult(true, []);
  }

  public static invalid(errors: string[]): ValidationResult {
    return new ValidationResult(false, errors);
  }

  public static invalidWithSingleError(error: string): ValidationResult {
    return new ValidationResult(false, [error]);
  }

  public get isValid(): boolean {
    return this._isValid;
  }

  public get isInvalid(): boolean {
    return !this._isValid;
  }

  public get errors(): readonly string[] {
    return this._errors;
  }

  public get firstError(): string | null {
    return this._errors.length > 0 ? this._errors[0] : null;
  }

  public combine(other: ValidationResult): ValidationResult {
    if (this.isValid && other.isValid) {
      return ValidationResult.valid();
    }

    const allErrors = [...this._errors, ...other._errors];
    return ValidationResult.invalid(allErrors);
  }

  public static combineResults(results: ValidationResult[]): ValidationResult {
    const allErrors: string[] = [];
    
    for (const result of results) {
      if (result.isInvalid) {
        allErrors.push(...result.errors);
      }
    }

    return allErrors.length === 0 
      ? ValidationResult.valid() 
      : ValidationResult.invalid(allErrors);
  }

  public throwIfInvalid(): void {
    if (this.isInvalid) {
      throw new Error(this.errors.join(', '));
    }
  }
}