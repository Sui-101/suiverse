/**
 * User Mapper
 * 
 * Maps between User domain entity and persistence DTOs
 */

import { User, UserProfile, UserPreferences, UserStats } from '../../domain/entities/User';

export interface UserDTO {
  id: string;
  email: string;
  role: string;
  profile: UserProfile;
  preferences: UserPreferences;
  walletAddress?: string;
  stats?: UserStats;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  isEmailVerified: boolean;
}

export class UserMapper {
  public toDomain(dto: UserDTO): User {
    return User.fromPersistence({
      id: dto.id,
      email: dto.email,
      role: dto.role,
      profile: dto.profile,
      preferences: dto.preferences,
      walletAddress: dto.walletAddress,
      stats: dto.stats,
      createdAt: new Date(dto.createdAt),
      updatedAt: new Date(dto.updatedAt),
      isActive: dto.isActive,
      isEmailVerified: dto.isEmailVerified
    });
  }

  public toDTO(user: User): UserDTO {
    const persistence = user.toPersistence();
    
    return {
      id: persistence.id,
      email: persistence.email,
      role: persistence.role,
      profile: persistence.profile,
      preferences: persistence.preferences,
      walletAddress: persistence.walletAddress,
      stats: persistence.stats,
      createdAt: persistence.createdAt.toISOString(),
      updatedAt: persistence.updatedAt.toISOString(),
      isActive: persistence.isActive,
      isEmailVerified: persistence.isEmailVerified
    };
  }

  public toDomainList(dtos: UserDTO[]): User[] {
    return dtos.map(dto => this.toDomain(dto));
  }

  public toDTOList(users: User[]): UserDTO[] {
    return users.map(user => this.toDTO(user));
  }
}