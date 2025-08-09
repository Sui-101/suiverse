/**
 * Connect Wallet Use Case
 * 
 * Handles connecting a wallet to a user account
 */

import { UseCase } from '../UseCase';
import { UserId } from '../../../domain/value-objects/UserId';
import { WalletAddress } from '../../../domain/value-objects/WalletAddress';
import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { IWalletService } from '../../ports/output/IWalletService';
import { ApplicationError } from '../../errors/ApplicationError';

export interface ConnectWalletRequest {
  userId: string;
  walletAddress: string;
  signature: string;
  message: string;
}

export interface ConnectWalletResponse {
  userId: string;
  walletAddress: string;
  connectedAt: Date;
}

export class ConnectWalletUseCase extends UseCase<ConnectWalletRequest, ConnectWalletResponse> {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly walletService: IWalletService
  ) {
    super();
  }

  public async execute(request: ConnectWalletRequest): Promise<ConnectWalletResponse> {
    // Validate input
    this.validateRequest(request);

    // Create value objects
    const userId = UserId.fromString(request.userId);
    const walletAddress = WalletAddress.create(request.walletAddress);

    // Get user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new ApplicationError(
        'USER_NOT_FOUND',
        `User with ID ${request.userId} not found`,
        404
      );
    }

    // Verify wallet signature
    const isValidSignature = await this.walletService.verifySignature(
      request.walletAddress,
      request.message,
      request.signature
    );

    if (!isValidSignature) {
      throw new ApplicationError(
        'INVALID_SIGNATURE',
        'Wallet signature verification failed',
        400
      );
    }

    // Check if wallet is already connected to another user
    const existingUser = await this.userRepository.findByWalletAddress(walletAddress);
    if (existingUser && !existingUser.equals(user)) {
      throw new ApplicationError(
        'WALLET_ALREADY_CONNECTED',
        'This wallet is already connected to another account',
        409
      );
    }

    // Connect wallet to user
    user.connectWallet(walletAddress);

    // Save user
    await this.userRepository.save(user);

    return {
      userId: user.id.value,
      walletAddress: walletAddress.value,
      connectedAt: user.updatedAt
    };
  }

  private validateRequest(request: ConnectWalletRequest): void {
    if (!request.userId) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'User ID is required',
        400
      );
    }

    if (!request.walletAddress) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Wallet address is required',
        400
      );
    }

    if (!request.signature) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Signature is required',
        400
      );
    }

    if (!request.message) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Message is required',
        400
      );
    }
  }
}