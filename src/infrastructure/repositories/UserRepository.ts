/**
 * User Repository Implementation
 * 
 * Concrete implementation of user data persistence using HTTP API
 */

import { User } from '../../domain/entities/User';
import { UserId } from '../../domain/value-objects/UserId';
import { Email } from '../../domain/value-objects/Email';
import { WalletAddress } from '../../domain/value-objects/WalletAddress';
import { 
  IUserRepository, 
  UserFilters, 
  PaginationOptions, 
  PaginatedResult 
} from '../../domain/repositories/IUserRepository';
import { IHttpClient } from '../http/IHttpClient';
import { UserMapper } from '../mappers/UserMapper';
import { InfrastructureError } from '../errors/InfrastructureError';

export class UserRepository implements IUserRepository {
  constructor(
    private readonly httpClient: IHttpClient,
    private readonly userMapper: UserMapper
  ) {}

  public async save(user: User): Promise<void> {
    try {
      const userDto = this.userMapper.toDTO(user);
      
      // Check if user exists
      const existingUser = await this.findById(user.id);
      
      if (existingUser) {
        // Update existing user
        await this.httpClient.put(`/users/${user.id.value}`, userDto);
      } else {
        // Create new user
        await this.httpClient.post('/users', userDto);
      }
    } catch (error) {
      throw new InfrastructureError(
        'USER_SAVE_FAILED',
        `Failed to save user: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  public async findById(id: UserId): Promise<User | null> {
    try {
      const response = await this.httpClient.get(`/users/${id.value}`);
      
      if (!response) {
        return null;
      }

      return this.userMapper.toDomain(response);
    } catch (error) {
      if (this.isNotFoundError(error)) {
        return null;
      }
      
      throw new InfrastructureError(
        'USER_FETCH_FAILED',
        `Failed to fetch user by ID: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  public async findByEmail(email: Email): Promise<User | null> {
    try {
      const response = await this.httpClient.get(`/users/by-email/${encodeURIComponent(email.value)}`);
      
      if (!response) {
        return null;
      }

      return this.userMapper.toDomain(response);
    } catch (error) {
      if (this.isNotFoundError(error)) {
        return null;
      }
      
      throw new InfrastructureError(
        'USER_FETCH_FAILED',
        `Failed to fetch user by email: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  public async findByWalletAddress(walletAddress: WalletAddress): Promise<User | null> {
    try {
      const response = await this.httpClient.get(`/users/by-wallet/${walletAddress.value}`);
      
      if (!response) {
        return null;
      }

      return this.userMapper.toDomain(response);
    } catch (error) {
      if (this.isNotFoundError(error)) {
        return null;
      }
      
      throw new InfrastructureError(
        'USER_FETCH_FAILED',
        `Failed to fetch user by wallet address: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  public async findMany(
    filters: UserFilters,
    pagination: PaginationOptions
  ): Promise<PaginatedResult<User>> {
    try {
      const queryParams = this.buildQueryParams(filters, pagination);
      const response = await this.httpClient.get(`/users?${queryParams}`);

      if (!response || !response.items) {
        return {
          items: [],
          total: 0,
          page: pagination.page,
          limit: pagination.limit,
          totalPages: 0
        };
      }

      const users = response.items.map((item: any) => this.userMapper.toDomain(item));

      return {
        items: users,
        total: response.total || 0,
        page: response.page || pagination.page,
        limit: response.limit || pagination.limit,
        totalPages: response.totalPages || Math.ceil((response.total || 0) / pagination.limit)
      };
    } catch (error) {
      throw new InfrastructureError(
        'USER_FETCH_FAILED',
        `Failed to fetch users: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  public async delete(id: UserId): Promise<void> {
    try {
      await this.httpClient.delete(`/users/${id.value}`);
    } catch (error) {
      if (this.isNotFoundError(error)) {
        return; // Already deleted
      }
      
      throw new InfrastructureError(
        'USER_DELETE_FAILED',
        `Failed to delete user: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  public async exists(id: UserId): Promise<boolean> {
    try {
      await this.httpClient.head(`/users/${id.value}`);
      return true;
    } catch (error) {
      if (this.isNotFoundError(error)) {
        return false;
      }
      
      throw new InfrastructureError(
        'USER_CHECK_FAILED',
        `Failed to check user existence: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  public async isEmailTaken(email: Email): Promise<boolean> {
    try {
      const response = await this.httpClient.get(`/users/check-email/${encodeURIComponent(email.value)}`);
      return response.exists || false;
    } catch (error) {
      throw new InfrastructureError(
        'EMAIL_CHECK_FAILED',
        `Failed to check email availability: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  public async isWalletAddressTaken(walletAddress: WalletAddress): Promise<boolean> {
    try {
      const response = await this.httpClient.get(`/users/check-wallet/${walletAddress.value}`);
      return response.exists || false;
    } catch (error) {
      throw new InfrastructureError(
        'WALLET_CHECK_FAILED',
        `Failed to check wallet availability: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  public async count(filters?: UserFilters): Promise<number> {
    try {
      const queryParams = filters ? this.buildFilterParams(filters) : '';
      const response = await this.httpClient.get(`/users/count?${queryParams}`);
      return response.count || 0;
    } catch (error) {
      throw new InfrastructureError(
        'USER_COUNT_FAILED',
        `Failed to count users: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  private buildQueryParams(filters: UserFilters, pagination: PaginationOptions): string {
    const params = new URLSearchParams();

    // Pagination
    params.append('page', pagination.page.toString());
    params.append('limit', pagination.limit.toString());
    
    if (pagination.sortBy) {
      params.append('sortBy', pagination.sortBy);
    }
    
    if (pagination.sortOrder) {
      params.append('sortOrder', pagination.sortOrder);
    }

    // Filters
    this.appendFilterParams(params, filters);

    return params.toString();
  }

  private buildFilterParams(filters: UserFilters): string {
    const params = new URLSearchParams();
    this.appendFilterParams(params, filters);
    return params.toString();
  }

  private appendFilterParams(params: URLSearchParams, filters: UserFilters): void {
    if (filters.role !== undefined) {
      params.append('role', filters.role);
    }
    
    if (filters.isActive !== undefined) {
      params.append('isActive', filters.isActive.toString());
    }
    
    if (filters.isEmailVerified !== undefined) {
      params.append('isEmailVerified', filters.isEmailVerified.toString());
    }
    
    if (filters.hasWallet !== undefined) {
      params.append('hasWallet', filters.hasWallet.toString());
    }
    
    if (filters.createdAfter) {
      params.append('createdAfter', filters.createdAfter.toISOString());
    }
    
    if (filters.createdBefore) {
      params.append('createdBefore', filters.createdBefore.toISOString());
    }
  }

  private isNotFoundError(error: any): boolean {
    return error && (error.status === 404 || error.statusCode === 404);
  }
}