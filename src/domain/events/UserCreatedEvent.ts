/**
 * User Created Domain Event
 * 
 * Triggered when a new user is created
 */

import { DomainEvent } from './DomainEvent';

export class UserCreatedEvent extends DomainEvent {
  constructor(
    aggregateId: string,
    public readonly email: string
  ) {
    super(aggregateId, 'USER_CREATED');
  }

  public getEventData(): Record<string, any> {
    return {
      email: this.email
    };
  }
}