/**
 * Event Dispatcher Implementation
 * 
 * Concrete implementation of domain event dispatching
 */

import { IEventDispatcher } from '../../application/ports/output/IEventDispatcher';
import { DomainEvent } from '../../domain/events/DomainEvent';

export interface ILogger {
  info(message: string, data?: any): void;
  error(message: string, error?: any): void;
  warn(message: string, data?: any): void;
  debug(message: string, data?: any): void;
}

export class EventDispatcher implements IEventDispatcher {
  private handlers = new Map<string, Array<(event: DomainEvent) => Promise<void>>>();

  constructor(private readonly logger: ILogger) {}

  public async dispatchEvent(event: DomainEvent): Promise<void> {
    const handlers = this.handlers.get(event.eventType) || [];
    
    this.logger.info(`Dispatching event: ${event.eventType}`, {
      eventId: event.eventId,
      aggregateId: event.aggregateId
    });

    const promises = handlers.map(async handler => {
      try {
        await handler(event);
      } catch (error) {
        this.logger.error(`Error handling event ${event.eventType}`, error);
        // Don't rethrow to prevent one handler failure from stopping others
      }
    });

    await Promise.all(promises);
  }

  public async dispatchEvents(events: readonly DomainEvent[]): Promise<void> {
    const promises = events.map(event => this.dispatchEvent(event));
    await Promise.all(promises);
  }

  public registerHandler<T extends DomainEvent>(
    eventType: string,
    handler: (event: T) => Promise<void>
  ): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    
    this.handlers.get(eventType)!.push(handler as (event: DomainEvent) => Promise<void>);
    
    this.logger.debug(`Registered handler for event: ${eventType}`);
  }

  public unregisterHandler(eventType: string, handler: Function): void {
    const handlers = this.handlers.get(eventType);
    if (handlers) {
      const index = handlers.indexOf(handler as any);
      if (index > -1) {
        handlers.splice(index, 1);
        this.logger.debug(`Unregistered handler for event: ${eventType}`);
      }
    }
  }
}