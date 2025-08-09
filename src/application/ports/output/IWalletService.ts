/**
 * Wallet Service Interface
 * 
 * Service for interacting with blockchain wallets
 */

export interface WalletInfo {
  address: string;
  balance: string;
  publicKey: string;
}

export interface IWalletService {
  /**
   * Verify a wallet signature
   */
  verifySignature(
    walletAddress: string,
    message: string,
    signature: string
  ): Promise<boolean>;

  /**
   * Get wallet information
   */
  getWalletInfo(walletAddress: string): Promise<WalletInfo>;

  /**
   * Check if a wallet address is valid
   */
  isValidAddress(address: string): boolean;

  /**
   * Generate a message for wallet signature
   */
  generateSignatureMessage(userId: string, timestamp: number): string;
}