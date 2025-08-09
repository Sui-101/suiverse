/**
 * Bookmark Domain Entity
 * 
 * Represents a user's bookmark with business rules and validation
 */

import { ValueObject } from '../value-objects/ValueObject';
import { UserId } from '../value-objects/UserId';
import { DomainEvent } from '../events/DomainEvent';

export type BookmarkContentType = 'article' | 'project' | 'user';

export class ContentReference extends ValueObject<{
  type: BookmarkContentType;
  id: number;
}> {
  protected validate(): void {
    const value = this._value;
    
    if (!['article', 'project', 'user'].includes(value.type)) {
      throw new Error('Invalid content type');
    }
    
    if (!Number.isInteger(value.id) || value.id <= 0) {
      throw new Error('Content ID must be a positive integer');
    }
  }

  public get type(): BookmarkContentType {
    return this._value.type;
  }

  public get id(): number {
    return this._value.id;
  }

  public static create(type: BookmarkContentType, id: number): ContentReference {
    return new ContentReference({ type, id });
  }

  public equals(other: ContentReference): boolean {
    return this._value.type === other._value.type && this._value.id === other._value.id;
  }
}

export class BookmarkCreatedEvent extends DomainEvent {
  constructor(
    public readonly bookmarkId: string,
    public readonly userId: UserId,
    public readonly contentReference: ContentReference,
    eventId?: string,
    occurredOn?: Date
  ) {
    super('BOOKMARK_CREATED', eventId, occurredOn);
  }
}

export class BookmarkRemovedEvent extends DomainEvent {
  constructor(
    public readonly bookmarkId: string,
    public readonly userId: UserId,
    public readonly contentReference: ContentReference,
    eventId?: string,
    occurredOn?: Date
  ) {
    super('BOOKMARK_REMOVED', eventId, occurredOn);
  }
}

export class Bookmark {
  private _domainEvents: DomainEvent[] = [];

  private constructor(
    private readonly _id: string,
    private readonly _userId: UserId,
    private readonly _contentReference: ContentReference,
    private readonly _createdAt: Date = new Date(),
    private _isActive: boolean = true
  ) {
    this.validate();
  }

  public static create(
    userId: UserId,
    contentReference: ContentReference
  ): Bookmark {
    const id = `bookmark_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const bookmark = new Bookmark(id, userId, contentReference);
    
    bookmark.addDomainEvent(new BookmarkCreatedEvent(
      id,
      userId,
      contentReference
    ));
    
    return bookmark;
  }

  public static fromPersistence(data: {
    id: string;
    userId: string;
    contentType: BookmarkContentType;
    contentId: number;
    createdAt: Date;
    isActive: boolean;
  }): Bookmark {
    const userId = UserId.fromString(data.userId);
    const contentReference = ContentReference.create(data.contentType, data.contentId);
    
    return new Bookmark(
      data.id,
      userId,
      contentReference,
      data.createdAt,
      data.isActive
    );
  }

  // Getters
  public get id(): string {
    return this._id;
  }

  public get userId(): UserId {
    return this._userId;
  }

  public get contentReference(): ContentReference {
    return this._contentReference;
  }

  public get createdAt(): Date {
    return this._createdAt;
  }

  public get isActive(): boolean {
    return this._isActive;
  }

  public get domainEvents(): readonly DomainEvent[] {
    return [...this._domainEvents];
  }

  // Business methods
  public remove(): void {
    this.ensureActive();
    
    this._isActive = false;
    
    this.addDomainEvent(new BookmarkRemovedEvent(
      this._id,
      this._userId,
      this._contentReference
    ));
  }

  public restore(): void {
    if (this._isActive) {
      throw new Error('Bookmark is already active');
    }
    
    this._isActive = true;
    
    this.addDomainEvent(new BookmarkCreatedEvent(
      this._id,
      this._userId,
      this._contentReference
    ));
  }

  public clearDomainEvents(): void {
    this._domainEvents = [];
  }

  // Business rules
  public canBeRemovedBy(userId: UserId): boolean {
    return this._userId.equals(userId) && this._isActive;
  }

  public belongsToUser(userId: UserId): boolean {
    return this._userId.equals(userId);
  }

  public isContentType(contentType: BookmarkContentType): boolean {
    return this._contentReference.type === contentType;
  }

  public referencesContent(contentType: BookmarkContentType, contentId: number): boolean {
    return this._contentReference.type === contentType && this._contentReference.id === contentId;
  }

  // Equality
  public equals(other: Bookmark): boolean {
    return this._id === other._id;
  }

  // Serialization for persistence
  public toPersistence(): {
    id: string;
    userId: string;
    contentType: BookmarkContentType;
    contentId: number;
    createdAt: Date;
    isActive: boolean;
  } {
    return {
      id: this._id,
      userId: this._userId.value,
      contentType: this._contentReference.type,
      contentId: this._contentReference.id,
      createdAt: this._createdAt,
      isActive: this._isActive
    };
  }

  // Legacy compatibility - convert to old format
  public toLegacyFormat(): {
    id: number;
    user_id: number;
    content_type: BookmarkContentType;
    content_id: number;
    created_at: string;
  } {
    return {
      id: parseInt(this._id.split('_')[1]) || 0, // Extract timestamp or fallback
      user_id: parseInt(this._userId.value),
      content_type: this._contentReference.type,
      content_id: this._contentReference.id,
      created_at: this._createdAt.toISOString()
    };
  }

  private validate(): void {
    if (!this._id) {
      throw new Error('Bookmark ID is required');
    }
    if (!this._userId) {
      throw new Error('User ID is required');
    }
    if (!this._contentReference) {
      throw new Error('Content reference is required');
    }
  }

  private ensureActive(): void {
    if (!this._isActive) {
      throw new Error('Cannot perform operation on inactive bookmark');
    }
  }

  private addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }
}

// Bookmark collection for managing multiple bookmarks
export class BookmarkCollection {
  private constructor(private readonly bookmarks: Bookmark[]) {}

  public static create(bookmarks: Bookmark[] = []): BookmarkCollection {
    return new BookmarkCollection([...bookmarks]);
  }

  public add(bookmark: Bookmark): BookmarkCollection {
    const existing = this.findByContent(
      bookmark.contentReference.type,
      bookmark.contentReference.id
    );
    
    if (existing && existing.isActive) {
      throw new Error('Content is already bookmarked');
    }
    
    return new BookmarkCollection([...this.bookmarks, bookmark]);
  }

  public remove(contentType: BookmarkContentType, contentId: number): BookmarkCollection {
    const bookmark = this.findByContent(contentType, contentId);
    if (bookmark) {
      bookmark.remove();
    }
    
    return new BookmarkCollection(this.bookmarks);
  }

  public findByContent(contentType: BookmarkContentType, contentId: number): Bookmark | null {
    return this.bookmarks.find(b => 
      b.referencesContent(contentType, contentId) && b.isActive
    ) || null;
  }

  public isBookmarked(contentType: BookmarkContentType, contentId: number): boolean {
    return this.findByContent(contentType, contentId) !== null;
  }

  public filterByContentType(contentType: BookmarkContentType): Bookmark[] {
    return this.bookmarks.filter(b => b.isContentType(contentType) && b.isActive);
  }

  public getActive(): Bookmark[] {
    return this.bookmarks.filter(b => b.isActive);
  }

  public getAll(): Bookmark[] {
    return [...this.bookmarks];
  }

  public count(): number {
    return this.getActive().length;
  }

  public countByType(contentType: BookmarkContentType): number {
    return this.filterByContentType(contentType).length;
  }

  public getStats(): {
    total: number;
    articles: number;
    projects: number;
    users: number;
  } {
    const active = this.getActive();
    return {
      total: active.length,
      articles: active.filter(b => b.isContentType('article')).length,
      projects: active.filter(b => b.isContentType('project')).length,
      users: active.filter(b => b.isContentType('user')).length
    };
  }
}