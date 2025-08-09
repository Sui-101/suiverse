/**
 * User ID Value Object
 * 
 * Represents a unique identifier for users
 */

import { ValueObject } from './ValueObject';
import { v4 as uuidv4 } from 'uuid';

export class UserId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  public static generate(): UserId {
    return new UserId(uuidv4());
  }

  public static fromString(value: string): UserId {
    return new UserId(value);
  }

  public static create(value: string): UserId {
    // For backward compatibility - validate as UUID
    return new UserId(value);
  }

  protected validate(): void {
    if (!this._value) {
      throw new Error('User ID cannot be empty');
    }
    
    if (typeof this._value !== 'string') {
      throw new Error('User ID must be a string');
    }
    
    // UUID validation
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(this._value)) {
      throw new Error('User ID must be a valid UUID');
    }
  }
}