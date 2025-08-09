/**
 * Mock User Repository
 * 
 * Mock implementation of UserRepository for development
 */

import { UserRepository } from '@/src/domain/repositories/UserRepository';
import { User } from '@/src/domain/entities/User';
import { UserId } from '@/src/domain/value-objects/UserId';
import { Email } from '@/src/domain/value-objects/Email';

export class MockUserRepository implements UserRepository {
  private users: Map<string, User> = new Map();
  private emailIndex: Map<string, string> = new Map(); // email -> userId

  constructor() {
    // Add some mock users
    this.initializeMockData();
  }

  private initializeMockData(): void {
    const mockUser = User.create(
      Email.create('demo@suiverse.io'),
      'Demo User'
    );

    this.save(mockUser);
  }

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async findByEmail(email: Email): Promise<User | null> {
    const userId = this.emailIndex.get(email.value);
    return userId ? this.users.get(userId) || null : null;
  }

  async save(user: User): Promise<void> {
    this.users.set(user.id.value, user);
    this.emailIndex.set(user.email.value, user.id.value);
  }

  async update(user: User): Promise<void> {
    if (this.users.has(user.id.value)) {
      this.users.set(user.id.value, user);
      this.emailIndex.set(user.email.value, user.id.value);
    }
  }

  async delete(id: string): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      this.emailIndex.delete(user.email.value);
      this.users.delete(id);
    }
  }

  async findAll(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async findByWalletAddress(address: string): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.walletAddress?.value === address) {
        return user;
      }
    }
    return null;
  }

  async existsByEmail(email: Email): Promise<boolean> {
    return this.emailIndex.has(email.value);
  }

  async countActiveUsers(): Promise<number> {
    let count = 0;
    for (const user of this.users.values()) {
      if (user.isActive) {
        count++;
      }
    }
    return count;
  }
}