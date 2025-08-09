/**
 * Domain Event Base Class
 * 
 * Represents something important that happened in the domain
 */

export abstract class DomainEvent {
  public readonly occurredOn: Date;
  public readonly eventId: string;

  protected constructor(
    public readonly aggregateId: string,
    public readonly eventType: string
  ) {
    this.occurredOn = new Date();
    this.eventId = this.generateEventId();
  }

  private generateEventId(): string {
    return `${this.eventType}_${this.aggregateId}_${Date.now()}_${Math.random().toString(36).substring(2)}`;
  }

  public abstract getEventData(): Record<string, any>;

  public toJSON(): {
    eventId: string;
    eventType: string;
    aggregateId: string;
    occurredOn: string;
    data: Record<string, any>;
  } {
    return {
      eventId: this.eventId,
      eventType: this.eventType,
      aggregateId: this.aggregateId,
      occurredOn: this.occurredOn.toISOString(),
      data: this.getEventData()
    };
  }
}