/**
 * Create User Use Case
 * 
 * Handles the creation of new users in the system
 */

import { UseCase } from '../UseCase';
import { User } from '../../../domain/entities/User';
import { Email } from '../../../domain/value-objects/Email';
import { UserRole } from '../../../domain/value-objects/UserRole';
import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { IEventDispatcher } from '../../ports/output/IEventDispatcher';
import { ApplicationError } from '../../errors/ApplicationError';

export interface CreateUserRequest {
  email: string;
  displayName: string;
  role?: string;
}

export interface CreateUserResponse {
  userId: string;
  email: string;
  displayName: string;
  role: string;
  createdAt: Date;
}

export class CreateUserUseCase extends UseCase<CreateUserRequest, CreateUserResponse> {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly eventDispatcher: IEventDispatcher
  ) {
    super();
  }

  public async execute(request: CreateUserRequest): Promise<CreateUserResponse> {
    // Validate input
    this.validateRequest(request);

    // Create value objects
    const email = Email.create(request.email);
    const role = request.role ? UserRole.fromString(request.role) : UserRole.Member;

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ApplicationError(
        'USER_ALREADY_EXISTS',
        `User with email ${request.email} already exists`,
        409
      );
    }

    // Create user entity
    const user = User.create(email, request.displayName, role);

    // Save to repository
    await this.userRepository.save(user);

    // Dispatch domain events
    await this.eventDispatcher.dispatchEvents(user.domainEvents);
    user.clearDomainEvents();

    // Return response
    return {
      userId: user.id.value,
      email: user.email.value,
      displayName: user.profile.displayName,
      role: user.role.value,
      createdAt: user.createdAt
    };
  }

  private validateRequest(request: CreateUserRequest): void {
    if (!request.email) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Email is required',
        400
      );
    }

    if (!request.displayName) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Display name is required',
        400
      );
    }

    if (request.displayName.trim().length === 0) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Display name cannot be empty',
        400
      );
    }

    if (request.displayName.length > 100) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Display name must be 100 characters or less',
        400
      );
    }
  }
}