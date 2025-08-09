/**
 * Wallet Address Value Object
 * 
 * Represents a Sui blockchain wallet address with validation
 */

import { ValueObject } from './ValueObject';

export class WalletAddress extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  public static create(value: string): WalletAddress {
    return new WalletAddress(value);
  }

  protected validate(): void {
    if (!this._value) {
      throw new Error('Wallet address cannot be empty');
    }

    if (typeof this._value !== 'string') {
      throw new Error('Wallet address must be a string');
    }

    // Sui address validation
    // Sui addresses are 32 bytes (64 hex characters) prefixed with 0x
    const suiAddressRegex = /^0x[a-fA-F0-9]{64}$/;
    
    if (!suiAddressRegex.test(this._value)) {
      throw new Error('Invalid Sui wallet address format');
    }

    // Additional business rules
    const normalizedAddress = this._value.toLowerCase();
    
    // Check for null address
    if (normalizedAddress === '0x0000000000000000000000000000000000000000000000000000000000000000') {
      throw new Error('Null wallet address is not allowed');
    }
  }

  public getShortFormat(): string {
    return `${this._value.substring(0, 6)}...${this._value.substring(this._value.length - 4)}`;
  }

  public toChecksum(): string {
    // For Sui, addresses are typically lowercase
    return this._value.toLowerCase();
  }

  public getBytes(): Uint8Array {
    // Remove 0x prefix and convert to bytes
    const hex = this._value.substring(2);
    const bytes = new Uint8Array(hex.length / 2);
    
    for (let i = 0; i < hex.length; i += 2) {
      bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16);
    }
    
    return bytes;
  }
}