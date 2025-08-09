/**
 * Event Dispatcher Interface
 * 
 * Service for dispatching domain events to event handlers
 */

import { DomainEvent } from '../../domain/events/DomainEvent';

export interface IEventDispatcher {
  /**
   * Dispatch a single domain event
   */
  dispatchEvent(event: DomainEvent): Promise<void>;

  /**
   * Dispatch multiple domain events
   */
  dispatchEvents(events: readonly DomainEvent[]): Promise<void>;

  /**
   * Register an event handler for a specific event type
   */
  registerHandler<T extends DomainEvent>(
    eventType: string, 
    handler: (event: T) => Promise<void>
  ): void;

  /**
   * Unregister an event handler
   */
  unregisterHandler(eventType: string, handler: Function): void;
}