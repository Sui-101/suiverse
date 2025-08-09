/**
 * Article Domain Entity
 * 
 * Represents an article with business rules and validation
 */

import { ValueObject } from '../value-objects/ValueObject';
import { UserId } from '../value-objects/UserId';
import { DomainEvent } from '../events/DomainEvent';
import { ValidationResult } from '../value-objects/ValidationResult';

export type ArticleType = 'external' | 'original';
export type ArticleStatus = 'draft' | 'published' | 'archived';
export type ArticleLanguage = 'en' | 'ko' | 'ja' | 'zh';

export class ArticleTitle extends ValueObject<string> {
  protected validate(): void {
    if (!this._value || this._value.trim().length === 0) {
      throw new Error('Article title cannot be empty');
    }
    if (this._value.length > 200) {
      throw new Error('Article title must be 200 characters or less');
    }
    if (this._value.length < 5) {
      throw new Error('Article title must be at least 5 characters');
    }
  }

  public static create(title: string): ArticleTitle {
    return new ArticleTitle(title.trim());
  }
}

export class ArticleUrl extends ValueObject<string> {
  protected validate(): void {
    if (!this._value) {
      throw new Error('Article URL cannot be empty');
    }
    
    try {
      const url = new URL(this._value);
      if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error('Article URL must use HTTP or HTTPS protocol');
      }
    } catch {
      throw new Error('Invalid article URL format');
    }
  }

  public static create(url: string): ArticleUrl {
    return new ArticleUrl(url.trim());
  }

  public getDomain(): string {
    try {
      return new URL(this._value).hostname;
    } catch {
      return '';
    }
  }
}

export class ArticleContent extends ValueObject<string> {
  protected validate(): void {
    if (this._value && this._value.length > 50000) {
      throw new Error('Article content must be 50,000 characters or less');
    }
  }

  public static create(content: string): ArticleContent {
    return new ArticleContent(content?.trim() || '');
  }

  public getWordCount(): number {
    if (!this._value) return 0;
    return this._value.trim().split(/\s+/).length;
  }

  public getReadingTime(): number {
    const wordsPerMinute = 200;
    return Math.ceil(this.getWordCount() / wordsPerMinute);
  }
}

export interface AuthorInfo {
  readonly username: string;
  readonly name?: string;
  readonly profileImage?: string;
  readonly socialMedia?: {
    twitter?: string;
    github?: string;
  };
}

export interface CategoryInfo {
  readonly id: number;
  readonly name: string;
  readonly type: string;
}

export interface ArticleImage {
  readonly url: string;
  readonly alt?: string;
  readonly width?: number;
  readonly height?: number;
}

export class ArticleCreatedEvent extends DomainEvent {
  constructor(
    public readonly articleId: string,
    public readonly title: string,
    public readonly authorId: UserId
  ) {
    super(articleId, 'ARTICLE_CREATED');
  }

  public getEventData(): Record<string, any> {
    return {
      articleId: this.articleId,
      title: this.title,
      authorId: this.authorId.value
    };
  }
}

export class ArticlePublishedEvent extends DomainEvent {
  constructor(
    public readonly articleId: string,
    public readonly title: string,
    public readonly authorId: UserId
  ) {
    super(articleId, 'ARTICLE_PUBLISHED');
  }

  public getEventData(): Record<string, any> {
    return {
      articleId: this.articleId,
      title: this.title,
      authorId: this.authorId.value
    };
  }
}

export class ArticleLikedEvent extends DomainEvent {
  constructor(
    public readonly articleId: string,
    public readonly userId: UserId,
    public readonly newLikeCount: number
  ) {
    super(articleId, 'ARTICLE_LIKED');
  }

  public getEventData(): Record<string, any> {
    return {
      articleId: this.articleId,
      userId: this.userId.value,
      newLikeCount: this.newLikeCount
    };
  }
}

export class Article {
  private _domainEvents: DomainEvent[] = [];

  private constructor(
    private readonly _id: string,
    private _title: ArticleTitle,
    private _url: ArticleUrl,
    private readonly _registrarId: UserId,
    private _content: ArticleContent,
    private _description: string,
    private _type: ArticleType,
    private _status: ArticleStatus,
    private _language: ArticleLanguage,
    private _authors: AuthorInfo[],
    private _categories: CategoryInfo[],
    private _tags: string[],
    private _image: ArticleImage | null,
    private _likeCount: number,
    private _viewCount: number,
    private readonly _createdAt: Date = new Date(),
    private _updatedAt: Date = new Date(),
    private _publishedAt: Date | null = null
  ) {
    this.validate();
  }

  public static create(
    registrarId: UserId,
    title: string,
    url: string,
    type: ArticleType = 'external',
    options: {
      content?: string;
      description?: string;
      language?: ArticleLanguage;
      authors?: AuthorInfo[];
      categories?: CategoryInfo[];
      tags?: string[];
      image?: ArticleImage;
    } = {}
  ): Article {
    const id = `article_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const articleTitle = ArticleTitle.create(title);
    const articleUrl = ArticleUrl.create(url);
    const articleContent = ArticleContent.create(options.content || '');

    const article = new Article(
      id,
      articleTitle,
      articleUrl,
      registrarId,
      articleContent,
      options.description || '',
      type,
      'draft',
      options.language || 'en',
      options.authors || [],
      options.categories || [],
      options.tags || [],
      options.image || null,
      0,
      0
    );

    article.addDomainEvent(new ArticleCreatedEvent(
      id,
      title,
      registrarId
    ));

    return article;
  }

  public static fromPersistence(data: {
    id: string;
    title: string;
    url: string;
    registrarId: string;
    content: string;
    description: string;
    type: ArticleType;
    status: ArticleStatus;
    language: ArticleLanguage;
    authors: AuthorInfo[];
    categories: CategoryInfo[];
    tags: string[];
    image: ArticleImage | null;
    likeCount: number;
    viewCount: number;
    createdAt: Date;
    updatedAt: Date;
    publishedAt: Date | null;
  }): Article {
    const registrarId = UserId.fromString(data.registrarId);
    const title = ArticleTitle.create(data.title);
    const url = ArticleUrl.create(data.url);
    const content = ArticleContent.create(data.content);

    return new Article(
      data.id,
      title,
      url,
      registrarId,
      content,
      data.description,
      data.type,
      data.status,
      data.language,
      data.authors,
      data.categories,
      data.tags,
      data.image,
      data.likeCount,
      data.viewCount,
      data.createdAt,
      data.updatedAt,
      data.publishedAt
    );
  }

  // Getters
  public get id(): string {
    return this._id;
  }

  public get title(): ArticleTitle {
    return this._title;
  }

  public get url(): ArticleUrl {
    return this._url;
  }

  public get registrarId(): UserId {
    return this._registrarId;
  }

  public get content(): ArticleContent {
    return this._content;
  }

  public get description(): string {
    return this._description;
  }

  public get type(): ArticleType {
    return this._type;
  }

  public get status(): ArticleStatus {
    return this._status;
  }

  public get language(): ArticleLanguage {
    return this._language;
  }

  public get authors(): readonly AuthorInfo[] {
    return [...this._authors];
  }

  public get categories(): readonly CategoryInfo[] {
    return [...this._categories];
  }

  public get tags(): readonly string[] {
    return [...this._tags];
  }

  public get image(): ArticleImage | null {
    return this._image;
  }

  public get likeCount(): number {
    return this._likeCount;
  }

  public get viewCount(): number {
    return this._viewCount;
  }

  public get createdAt(): Date {
    return this._createdAt;
  }

  public get updatedAt(): Date {
    return this._updatedAt;
  }

  public get publishedAt(): Date | null {
    return this._publishedAt;
  }

  public get domainEvents(): readonly DomainEvent[] {
    return [...this._domainEvents];
  }

  // Business methods
  public updateTitle(newTitle: string): void {
    this.ensureCanEdit();
    this._title = ArticleTitle.create(newTitle);
    this._updatedAt = new Date();
  }

  public updateContent(newContent: string): void {
    this.ensureCanEdit();
    this._content = ArticleContent.create(newContent);
    this._updatedAt = new Date();
  }

  public updateDescription(newDescription: string): void {
    this.ensureCanEdit();
    this._description = newDescription?.trim() || '';
    this._updatedAt = new Date();
  }

  public updateUrl(newUrl: string): void {
    this.ensureCanEdit();
    this._url = ArticleUrl.create(newUrl);
    this._updatedAt = new Date();
  }

  public updateImage(newImage: ArticleImage | null): void {
    this.ensureCanEdit();
    this._image = newImage;
    this._updatedAt = new Date();
  }

  public addAuthor(author: AuthorInfo): void {
    this.ensureCanEdit();
    
    const exists = this._authors.some(a => a.username === author.username);
    if (exists) {
      throw new Error('Author already exists');
    }
    
    this._authors.push(author);
    this._updatedAt = new Date();
  }

  public removeAuthor(username: string): void {
    this.ensureCanEdit();
    
    this._authors = this._authors.filter(a => a.username !== username);
    this._updatedAt = new Date();
  }

  public addCategory(category: CategoryInfo): void {
    this.ensureCanEdit();
    
    const exists = this._categories.some(c => c.id === category.id);
    if (exists) {
      throw new Error('Category already exists');
    }
    
    this._categories.push(category);
    this._updatedAt = new Date();
  }

  public removeCategory(categoryId: number): void {
    this.ensureCanEdit();
    
    this._categories = this._categories.filter(c => c.id !== categoryId);
    this._updatedAt = new Date();
  }

  public addTag(tag: string): void {
    this.ensureCanEdit();
    
    const normalizedTag = tag.trim().toLowerCase();
    if (!normalizedTag) return;
    
    const exists = this._tags.some(t => t.toLowerCase() === normalizedTag);
    if (exists) {
      throw new Error('Tag already exists');
    }
    
    this._tags.push(tag.trim());
    this._updatedAt = new Date();
  }

  public removeTag(tag: string): void {
    this.ensureCanEdit();
    
    const normalizedTag = tag.trim().toLowerCase();
    this._tags = this._tags.filter(t => t.toLowerCase() !== normalizedTag);
    this._updatedAt = new Date();
  }

  public publish(): void {
    if (this._status === 'published') {
      throw new Error('Article is already published');
    }

    this.validateForPublication();
    
    this._status = 'published';
    this._publishedAt = new Date();
    this._updatedAt = new Date();

    this.addDomainEvent(new ArticlePublishedEvent(
      this._id,
      this._title.value,
      this._registrarId
    ));
  }

  public unpublish(): void {
    if (this._status !== 'published') {
      throw new Error('Article is not published');
    }

    this._status = 'draft';
    this._publishedAt = null;
    this._updatedAt = new Date();
  }

  public archive(): void {
    this._status = 'archived';
    this._updatedAt = new Date();
  }

  public like(userId: UserId): void {
    this._likeCount++;
    this._updatedAt = new Date();

    this.addDomainEvent(new ArticleLikedEvent(
      this._id,
      userId,
      this._likeCount
    ));
  }

  public unlike(): void {
    if (this._likeCount > 0) {
      this._likeCount--;
      this._updatedAt = new Date();
    }
  }

  public incrementViewCount(): void {
    this._viewCount++;
    this._updatedAt = new Date();
  }

  // Business rules validation
  public canBeEditedBy(userId: UserId): boolean {
    return this._registrarId.equals(userId) && this._status !== 'archived';
  }

  public canBePublished(): boolean {
    return this._status === 'draft' && this._title.value.length > 0 && this._url.value.length > 0;
  }

  public isPublished(): boolean {
    return this._status === 'published';
  }

  public isDraft(): boolean {
    return this._status === 'draft';
  }

  public isArchived(): boolean {
    return this._status === 'archived';
  }

  public hasContent(): boolean {
    return this._content.value.length > 0;
  }

  public getReadingTime(): number {
    return this._content.getReadingTime();
  }

  public clearDomainEvents(): void {
    this._domainEvents = [];
  }

  // Validation
  public validateForPublication(): ValidationResult {
    const errors: string[] = [];

    if (!this._title.value.trim()) {
      errors.push('Title is required for publication');
    }

    if (!this._url.value.trim()) {
      errors.push('URL is required for publication');
    }

    if (this._type === 'original' && !this._content.value.trim()) {
      errors.push('Content is required for original articles');
    }

    return errors.length === 0 
      ? ValidationResult.valid() 
      : ValidationResult.invalid(errors);
  }

  // Equality
  public equals(other: Article): boolean {
    return this._id === other._id;
  }

  // Serialization for persistence
  public toPersistence(): {
    id: string;
    title: string;
    url: string;
    registrarId: string;
    content: string;
    description: string;
    type: ArticleType;
    status: ArticleStatus;
    language: ArticleLanguage;
    authors: AuthorInfo[];
    categories: CategoryInfo[];
    tags: string[];
    image: ArticleImage | null;
    likeCount: number;
    viewCount: number;
    createdAt: Date;
    updatedAt: Date;
    publishedAt: Date | null;
  } {
    return {
      id: this._id,
      title: this._title.value,
      url: this._url.value,
      registrarId: this._registrarId.value,
      content: this._content.value,
      description: this._description,
      type: this._type,
      status: this._status,
      language: this._language,
      authors: this._authors,
      categories: this._categories,
      tags: this._tags,
      image: this._image,
      likeCount: this._likeCount,
      viewCount: this._viewCount,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
      publishedAt: this._publishedAt
    };
  }

  // Legacy compatibility - convert to old format
  public toLegacyFormat(): {
    article_id: number;
    id: number;
    title: string;
    link: string;
    thumbnail?: string;
    pubDate?: string;
    categories?: Array<{ id: number; name: string; }>;
    language: string;
    heart: number;
    author?: AuthorInfo;
    registrar?: AuthorInfo;
    am_i_like: boolean;
    state: 'PUBLIC' | 'DRAFT' | 'PRIVATE';
    image?: { url: string; };
  } {
    const legacyId = parseInt(this._id.split('_')[1]) || Date.now();
    
    return {
      article_id: legacyId,
      id: legacyId,
      title: this._title.value,
      link: this._url.value,
      thumbnail: this._image?.url,
      pubDate: this._publishedAt?.toISOString(),
      categories: this._categories.map(c => ({ id: c.id, name: c.name })),
      language: this._language,
      heart: this._likeCount,
      author: this._authors[0],
      registrar: this._authors[0] || { username: 'unknown' },
      am_i_like: false, // Would need to be determined by context
      state: this._status === 'published' ? 'PUBLIC' : this._status === 'draft' ? 'DRAFT' : 'PRIVATE',
      image: this._image ? { url: this._image.url } : undefined
    };
  }

  private validate(): void {
    if (!this._id) {
      throw new Error('Article ID is required');
    }
    if (!this._registrarId) {
      throw new Error('Registrar ID is required');
    }
  }

  private ensureCanEdit(): void {
    if (this._status === 'archived') {
      throw new Error('Cannot edit archived article');
    }
  }

  private addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }
}