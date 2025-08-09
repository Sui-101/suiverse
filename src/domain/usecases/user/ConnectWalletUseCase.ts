/**
 * Connect Wallet Use Case
 * 
 * Encapsulates the business logic for connecting a wallet to a user account
 * Follows Single Responsibility Principle - only handles wallet connection logic
 */

import { User } from '../../entities/User';
import { IUserRepository } from '../../repositories/IUserRepository';
import { UserId } from '../../value-objects/UserId';
import { WalletAddress } from '../../value-objects/WalletAddress';

export interface ConnectWalletParams {
  userId: string;
  walletAddress: string;
  network?: 'mainnet' | 'testnet' | 'devnet';
}

export interface ConnectWalletResult {
  success: boolean;
  user?: User;
  error?: {
    code: 'INVALID_ADDRESS' | 'ADDRESS_IN_USE' | 'USER_NOT_FOUND' | 'USER_NOT_VERIFIED' | 'UNKNOWN_ERROR';
    message: string;
  };
}

export class ConnectWalletUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(params: ConnectWalletParams): Promise<ConnectWalletResult> {
    try {
      // Parse wallet address
      let walletAddress: WalletAddress;
      try {
        walletAddress = WalletAddress.create(params.walletAddress);
      } catch (error) {
        return {
          success: false,
          error: {
            code: 'INVALID_ADDRESS',
            message: 'Invalid Sui wallet address format'
          }
        };
      }

      // Parse user ID
      const userId = UserId.fromString(params.userId);

      // Get user
      const user = await this.userRepository.findById(userId);
      if (!user) {
        return {
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        };
      }

      // Check if user is verified
      if (!user.isEmailVerified) {
        return {
          success: false,
          error: {
            code: 'USER_NOT_VERIFIED',
            message: 'Email must be verified before connecting a wallet'
          }
        };
      }

      // Check if address is already in use
      const existingUser = await this.userRepository.findByWalletAddress(walletAddress);
      if (existingUser && !existingUser.equals(user)) {
        return {
          success: false,
          error: {
            code: 'ADDRESS_IN_USE',
            message: 'This wallet address is already connected to another account'
          }
        };
      }

      // Connect wallet
      user.connectWallet(walletAddress);

      // Save user
      await this.userRepository.save(user);

      return {
        success: true,
        user
      };
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'UNKNOWN_ERROR',
          message: error instanceof Error ? error.message : 'Failed to connect wallet'
        }
      };
    }
  }
}