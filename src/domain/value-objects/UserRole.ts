/**
 * User Role Value Object
 * 
 * Represents user roles with associated permissions
 */

import { ValueObject } from './ValueObject';

export enum UserRoleType {
  ADMIN = 'admin',
  MODERATOR = 'moderator',
  MEMBER = 'member',
  GUEST = 'guest'
}

export class UserRole extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  public static get Admin(): UserRole {
    return new UserRole(UserRoleType.ADMIN);
  }

  public static get Moderator(): UserRole {
    return new UserRole(UserRoleType.MODERATOR);
  }

  public static get Member(): UserRole {
    return new UserRole(UserRoleType.MEMBER);
  }

  public static get Guest(): UserRole {
    return new UserRole(UserRoleType.GUEST);
  }

  public static fromString(value: string): UserRole {
    return new UserRole(value);
  }

  protected validate(): void {
    if (!this._value) {
      throw new Error('User role cannot be empty');
    }

    if (!Object.values(UserRoleType).includes(this._value as UserRoleType)) {
      throw new Error(`Invalid user role: ${this._value}`);
    }
  }

  public isAdmin(): boolean {
    return this._value === UserRoleType.ADMIN;
  }

  public isModerator(): boolean {
    return this._value === UserRoleType.MODERATOR;
  }

  public isMember(): boolean {
    return this._value === UserRoleType.MEMBER;
  }

  public isGuest(): boolean {
    return this._value === UserRoleType.GUEST;
  }

  public canModerateContent(): boolean {
    return this.isAdmin() || this.isModerator();
  }

  public canAccessAdminPanel(): boolean {
    return this.isAdmin();
  }

  public canSubmitContent(): boolean {
    return this.isAdmin() || this.isModerator() || this.isMember();
  }

  public getPermissions(): string[] {
    switch (this._value) {
      case UserRoleType.ADMIN:
        return [
          'admin:full_access',
          'content:create',
          'content:edit',
          'content:delete',
          'content:moderate',
          'user:manage',
          'system:configure'
        ];
      case UserRoleType.MODERATOR:
        return [
          'content:create',
          'content:edit',
          'content:moderate',
          'user:moderate'
        ];
      case UserRoleType.MEMBER:
        return [
          'content:create',
          'content:edit_own',
          'profile:manage'
        ];
      case UserRoleType.GUEST:
        return [
          'content:view'
        ];
      default:
        return [];
    }
  }

  public hasPermission(permission: string): boolean {
    return this.getPermissions().includes(permission);
  }
}