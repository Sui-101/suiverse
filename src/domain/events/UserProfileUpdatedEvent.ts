/**
 * User Profile Updated Domain Event
 * 
 * Triggered when a user's profile is updated
 */

import { DomainEvent } from './DomainEvent';
import { UserProfile } from '../entities/User';

export class UserProfileUpdatedEvent extends DomainEvent {
  constructor(
    aggregateId: string,
    public readonly newProfile: UserProfile
  ) {
    super(aggregateId, 'USER_PROFILE_UPDATED');
  }

  public getEventData(): Record<string, any> {
    return {
      profile: this.newProfile
    };
  }
}