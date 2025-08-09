/**
 * Email Value Object
 * 
 * Represents a valid email address with business rules
 */

import { ValueObject } from './ValueObject';

export class Email extends ValueObject<string> {
  private constructor(value: string) {
    super(value.toLowerCase().trim());
  }

  public static create(value: string): Email {
    return new Email(value);
  }

  protected validate(): void {
    if (!this._value) {
      throw new Error('Email cannot be empty');
    }

    if (typeof this._value !== 'string') {
      throw new Error('Email must be a string');
    }

    // Comprehensive email validation
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    
    if (!emailRegex.test(this._value)) {
      throw new Error('Invalid email format');
    }

    if (this._value.length > 254) {
      throw new Error('Email address is too long');
    }

    // Check for common disposable email domains (business rule)
    const disposableEmailDomains = [
      '10minutemail.com',
      'tempmail.org',
      'guerrillamail.com',
      'mailinator.com'
    ];

    const domain = this._value.split('@')[1];
    if (disposableEmailDomains.includes(domain)) {
      throw new Error('Disposable email addresses are not allowed');
    }
  }

  public getDomain(): string {
    return this._value.split('@')[1];
  }

  public getLocalPart(): string {
    return this._value.split('@')[0];
  }
}