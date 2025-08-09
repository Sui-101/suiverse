/**
 * User Repository Interface
 * 
 * Defines the contract for user data persistence
 */

import { User } from '../entities/User';
import { UserId } from '../value-objects/UserId';
import { Email } from '../value-objects/Email';
import { WalletAddress } from '../value-objects/WalletAddress';

export interface UserFilters {
  role?: string;
  isActive?: boolean;
  isEmailVerified?: boolean;
  hasWallet?: boolean;
  createdAfter?: Date;
  createdBefore?: Date;
}

export interface PaginationOptions {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IUserRepository {
  /**
   * Save a user (create or update)
   */
  save(user: User): Promise<void>;

  /**
   * Find user by ID
   */
  findById(id: UserId): Promise<User | null>;

  /**
   * Find user by email
   */
  findByEmail(email: Email): Promise<User | null>;

  /**
   * Find user by wallet address
   */
  findByWalletAddress(walletAddress: WalletAddress): Promise<User | null>;

  /**
   * Find users with filters and pagination
   */
  findMany(
    filters: UserFilters,
    pagination: PaginationOptions
  ): Promise<PaginatedResult<User>>;

  /**
   * Delete a user
   */
  delete(id: UserId): Promise<void>;

  /**
   * Check if user exists by ID
   */
  exists(id: UserId): Promise<boolean>;

  /**
   * Check if email is taken
   */
  isEmailTaken(email: Email): Promise<boolean>;

  /**
   * Check if wallet address is taken
   */
  isWalletAddressTaken(walletAddress: WalletAddress): Promise<boolean>;

  /**
   * Get user count
   */
  count(filters?: UserFilters): Promise<number>;
}