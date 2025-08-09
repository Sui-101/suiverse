/**
 * Project Domain Entity
 * 
 * Represents a project with business rules and validation
 */

import { ValueObject } from '../value-objects/ValueObject';
import { UserId } from '../value-objects/UserId';
import { DomainEvent } from '../events/DomainEvent';
import { ValidationResult } from '../value-objects/ValidationResult';

export type ProjectStatus = 'pending' | 'approved' | 'rejected';

export class ProjectName extends ValueObject<string> {
  protected validate(): void {
    if (!this._value || this._value.trim().length === 0) {
      throw new Error('Project name cannot be empty');
    }
    if (this._value.length > 100) {
      throw new Error('Project name must be 100 characters or less');
    }
    if (this._value.length < 2) {
      throw new Error('Project name must be at least 2 characters');
    }
  }

  public static create(name: string): ProjectName {
    return new ProjectName(name.trim());
  }
}

export class ProjectDescription extends ValueObject<string> {
  protected validate(): void {
    if (!this._value || this._value.trim().length === 0) {
      throw new Error('Project description cannot be empty');
    }
    if (this._value.length > 2000) {
      throw new Error('Project description must be 2000 characters or less');
    }
    if (this._value.length < 10) {
      throw new Error('Project description must be at least 10 characters');
    }
  }

  public static create(description: string): ProjectDescription {
    return new ProjectDescription(description.trim());
  }

  public getWordCount(): number {
    return this._value.trim().split(/\s+/).length;
  }
}

export class ProjectUrl extends ValueObject<string> {
  protected validate(): void {
    if (!this._value) {
      return; // URLs are optional
    }
    
    try {
      const url = new URL(this._value);
      if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error('Project URL must use HTTP or HTTPS protocol');
      }
    } catch {
      throw new Error('Invalid project URL format');
    }
  }

  public static create(url: string): ProjectUrl {
    return new ProjectUrl(url?.trim() || '');
  }

  public getDomain(): string {
    if (!this._value) return '';
    try {
      return new URL(this._value).hostname;
    } catch {
      return '';
    }
  }

  public isEmpty(): boolean {
    return !this._value || this._value.trim().length === 0;
  }
}

export class ContactEmail extends ValueObject<string> {
  protected validate(): void {
    if (!this._value || this._value.trim().length === 0) {
      throw new Error('Contact email cannot be empty');
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this._value)) {
      throw new Error('Invalid email format');
    }
  }

  public static create(email: string): ContactEmail {
    return new ContactEmail(email.trim().toLowerCase());
  }
}

export interface ProjectLogo {
  readonly url: string;
  readonly width?: number;
  readonly height?: number;
  readonly alt?: string;
}

export interface ProjectCategory {
  readonly id: number;
  readonly name: string;
  readonly type: string;
}

export interface SocialLinks {
  readonly github?: string;
  readonly twitter?: string;
  readonly discord?: string;
  readonly telegram?: string;
  readonly linkedin?: string;
}

export interface SubmitterInfo {
  readonly id: number;
  readonly username: string;
  readonly email?: string;
  readonly profileImage?: string;
}

export class ProjectCreatedEvent extends DomainEvent {
  constructor(
    public readonly projectId: string,
    public readonly name: string,
    public readonly submitterId: UserId,
    eventId?: string,
    occurredOn?: Date
  ) {
    super('PROJECT_CREATED', eventId, occurredOn);
  }
}

export class ProjectApprovedEvent extends DomainEvent {
  constructor(
    public readonly projectId: string,
    public readonly name: string,
    public readonly approvedBy: UserId,
    eventId?: string,
    occurredOn?: Date
  ) {
    super('PROJECT_APPROVED', eventId, occurredOn);
  }
}

export class ProjectRejectedEvent extends DomainEvent {
  constructor(
    public readonly projectId: string,
    public readonly name: string,
    public readonly rejectedBy: UserId,
    public readonly reason: string,
    eventId?: string,
    occurredOn?: Date
  ) {
    super('PROJECT_REJECTED', eventId, occurredOn);
  }
}

export class ProjectHeartedEvent extends DomainEvent {
  constructor(
    public readonly projectId: string,
    public readonly userId: UserId,
    public readonly newHeartCount: number,
    eventId?: string,
    occurredOn?: Date
  ) {
    super('PROJECT_HEARTED', eventId, occurredOn);
  }
}

export class Project {
  private _domainEvents: DomainEvent[] = [];

  private constructor(
    private readonly _id: string,
    private _name: ProjectName,
    private _description: ProjectDescription,
    private readonly _submitterId: UserId,
    private _contactEmail: ContactEmail,
    private _websiteUrl: ProjectUrl,
    private _socialLinks: SocialLinks,
    private _logo: ProjectLogo | null,
    private _categories: ProjectCategory[],
    private _tags: string[],
    private _status: ProjectStatus,
    private _heartCount: number,
    private _viewCount: number,
    private _additionalInfo: string,
    private readonly _createdAt: Date = new Date(),
    private _updatedAt: Date = new Date(),
    private _reviewedAt: Date | null = null,
    private _reviewedBy: UserId | null = null,
    private _rejectionReason: string | null = null
  ) {
    this.validate();
  }

  public static create(
    submitterId: UserId,
    name: string,
    description: string,
    contactEmail: string,
    options: {
      websiteUrl?: string;
      socialLinks?: SocialLinks;
      logo?: ProjectLogo;
      categories?: ProjectCategory[];
      tags?: string[];
      additionalInfo?: string;
    } = {}
  ): Project {
    const id = `project_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const projectName = ProjectName.create(name);
    const projectDescription = ProjectDescription.create(description);
    const projectContactEmail = ContactEmail.create(contactEmail);
    const websiteUrl = ProjectUrl.create(options.websiteUrl || '');

    const project = new Project(
      id,
      projectName,
      projectDescription,
      submitterId,
      projectContactEmail,
      websiteUrl,
      options.socialLinks || {},
      options.logo || null,
      options.categories || [],
      options.tags || [],
      'pending',
      0,
      0,
      options.additionalInfo || ''
    );

    project.addDomainEvent(new ProjectCreatedEvent(
      id,
      name,
      submitterId
    ));

    return project;
  }

  public static fromPersistence(data: {
    id: string;
    name: string;
    description: string;
    submitterId: string;
    contactEmail: string;
    websiteUrl: string;
    socialLinks: SocialLinks;
    logo: ProjectLogo | null;
    categories: ProjectCategory[];
    tags: string[];
    status: ProjectStatus;
    heartCount: number;
    viewCount: number;
    additionalInfo: string;
    createdAt: Date;
    updatedAt: Date;
    reviewedAt: Date | null;
    reviewedBy: string | null;
    rejectionReason: string | null;
  }): Project {
    const submitterId = UserId.fromString(data.submitterId);
    const name = ProjectName.create(data.name);
    const description = ProjectDescription.create(data.description);
    const contactEmail = ContactEmail.create(data.contactEmail);
    const websiteUrl = ProjectUrl.create(data.websiteUrl);
    const reviewedBy = data.reviewedBy ? UserId.fromString(data.reviewedBy) : null;

    return new Project(
      data.id,
      name,
      description,
      submitterId,
      contactEmail,
      websiteUrl,
      data.socialLinks,
      data.logo,
      data.categories,
      data.tags,
      data.status,
      data.heartCount,
      data.viewCount,
      data.additionalInfo,
      data.createdAt,
      data.updatedAt,
      data.reviewedAt,
      reviewedBy,
      data.rejectionReason
    );
  }

  // Getters
  public get id(): string {
    return this._id;
  }

  public get name(): ProjectName {
    return this._name;
  }

  public get description(): ProjectDescription {
    return this._description;
  }

  public get submitterId(): UserId {
    return this._submitterId;
  }

  public get contactEmail(): ContactEmail {
    return this._contactEmail;
  }

  public get websiteUrl(): ProjectUrl {
    return this._websiteUrl;
  }

  public get socialLinks(): SocialLinks {
    return { ...this._socialLinks };
  }

  public get logo(): ProjectLogo | null {
    return this._logo;
  }

  public get categories(): readonly ProjectCategory[] {
    return [...this._categories];
  }

  public get tags(): readonly string[] {
    return [...this._tags];
  }

  public get status(): ProjectStatus {
    return this._status;
  }

  public get heartCount(): number {
    return this._heartCount;
  }

  public get viewCount(): number {
    return this._viewCount;
  }

  public get additionalInfo(): string {
    return this._additionalInfo;
  }

  public get createdAt(): Date {
    return this._createdAt;
  }

  public get updatedAt(): Date {
    return this._updatedAt;
  }

  public get reviewedAt(): Date | null {
    return this._reviewedAt;
  }

  public get reviewedBy(): UserId | null {
    return this._reviewedBy;
  }

  public get rejectionReason(): string | null {
    return this._rejectionReason;
  }

  public get domainEvents(): readonly DomainEvent[] {
    return [...this._domainEvents];
  }

  // Business methods
  public updateName(newName: string): void {
    this.ensureCanEdit();
    this._name = ProjectName.create(newName);
    this._updatedAt = new Date();
  }

  public updateDescription(newDescription: string): void {
    this.ensureCanEdit();
    this._description = ProjectDescription.create(newDescription);
    this._updatedAt = new Date();
  }

  public updateContactEmail(newEmail: string): void {
    this.ensureCanEdit();
    this._contactEmail = ContactEmail.create(newEmail);
    this._updatedAt = new Date();
  }

  public updateWebsiteUrl(newUrl: string): void {
    this.ensureCanEdit();
    this._websiteUrl = ProjectUrl.create(newUrl);
    this._updatedAt = new Date();
  }

  public updateSocialLinks(newSocialLinks: Partial<SocialLinks>): void {
    this.ensureCanEdit();
    this._socialLinks = { ...this._socialLinks, ...newSocialLinks };
    this._updatedAt = new Date();
  }

  public updateLogo(newLogo: ProjectLogo | null): void {
    this.ensureCanEdit();
    this._logo = newLogo;
    this._updatedAt = new Date();
  }

  public updateAdditionalInfo(newInfo: string): void {
    this.ensureCanEdit();
    this._additionalInfo = newInfo?.trim() || '';
    this._updatedAt = new Date();
  }

  public addCategory(category: ProjectCategory): void {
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
    
    if (this._tags.length >= 10) {
      throw new Error('Maximum 10 tags allowed');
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

  public approve(approvedBy: UserId): void {
    if (this._status !== 'pending') {
      throw new Error('Only pending projects can be approved');
    }

    this._status = 'approved';
    this._reviewedAt = new Date();
    this._reviewedBy = approvedBy;
    this._rejectionReason = null;
    this._updatedAt = new Date();

    this.addDomainEvent(new ProjectApprovedEvent(
      this._id,
      this._name.value,
      approvedBy
    ));
  }

  public reject(rejectedBy: UserId, reason: string): void {
    if (this._status !== 'pending') {
      throw new Error('Only pending projects can be rejected');
    }

    if (!reason || reason.trim().length === 0) {
      throw new Error('Rejection reason is required');
    }

    this._status = 'rejected';
    this._reviewedAt = new Date();
    this._reviewedBy = rejectedBy;
    this._rejectionReason = reason.trim();
    this._updatedAt = new Date();

    this.addDomainEvent(new ProjectRejectedEvent(
      this._id,
      this._name.value,
      rejectedBy,
      reason
    ));
  }

  public resubmit(): void {
    if (this._status !== 'rejected') {
      throw new Error('Only rejected projects can be resubmitted');
    }

    this._status = 'pending';
    this._reviewedAt = null;
    this._reviewedBy = null;
    this._rejectionReason = null;
    this._updatedAt = new Date();
  }

  public heart(userId: UserId): void {
    if (this._status !== 'approved') {
      throw new Error('Only approved projects can be hearted');
    }

    this._heartCount++;
    this._updatedAt = new Date();

    this.addDomainEvent(new ProjectHeartedEvent(
      this._id,
      userId,
      this._heartCount
    ));
  }

  public unheart(): void {
    if (this._heartCount > 0) {
      this._heartCount--;
      this._updatedAt = new Date();
    }
  }

  public incrementViewCount(): void {
    this._viewCount++;
    this._updatedAt = new Date();
  }

  // Business rules
  public canBeEditedBy(userId: UserId): boolean {
    return this._submitterId.equals(userId) && this._status === 'pending';
  }

  public canBeReviewed(): boolean {
    return this._status === 'pending';
  }

  public canBeResubmitted(): boolean {
    return this._status === 'rejected';
  }

  public canBeHearted(): boolean {
    return this._status === 'approved';
  }

  public isPending(): boolean {
    return this._status === 'pending';
  }

  public isApproved(): boolean {
    return this._status === 'approved';
  }

  public isRejected(): boolean {
    return this._status === 'rejected';
  }

  public hasWebsite(): boolean {
    return !this._websiteUrl.isEmpty();
  }

  public hasLogo(): boolean {
    return this._logo !== null;
  }

  public clearDomainEvents(): void {
    this._domainEvents = [];
  }

  // Validation
  public validateForSubmission(): ValidationResult {
    const errors: string[] = [];

    if (!this._name.value.trim()) {
      errors.push('Project name is required');
    }

    if (!this._description.value.trim()) {
      errors.push('Project description is required');
    }

    if (!this._contactEmail.value.trim()) {
      errors.push('Contact email is required');
    }

    if (this._categories.length === 0) {
      errors.push('At least one category is required');
    }

    return errors.length === 0 
      ? ValidationResult.valid() 
      : ValidationResult.invalid(errors);
  }

  // Equality
  public equals(other: Project): boolean {
    return this._id === other._id;
  }

  // Serialization for persistence
  public toPersistence(): {
    id: string;
    name: string;
    description: string;
    submitterId: string;
    contactEmail: string;
    websiteUrl: string;
    socialLinks: SocialLinks;
    logo: ProjectLogo | null;
    categories: ProjectCategory[];
    tags: string[];
    status: ProjectStatus;
    heartCount: number;
    viewCount: number;
    additionalInfo: string;
    createdAt: Date;
    updatedAt: Date;
    reviewedAt: Date | null;
    reviewedBy: string | null;
    rejectionReason: string | null;
  } {
    return {
      id: this._id,
      name: this._name.value,
      description: this._description.value,
      submitterId: this._submitterId.value,
      contactEmail: this._contactEmail.value,
      websiteUrl: this._websiteUrl.value,
      socialLinks: this._socialLinks,
      logo: this._logo,
      categories: this._categories,
      tags: this._tags,
      status: this._status,
      heartCount: this._heartCount,
      viewCount: this._viewCount,
      additionalInfo: this._additionalInfo,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
      reviewedAt: this._reviewedAt,
      reviewedBy: this._reviewedBy?.value || null,
      rejectionReason: this._rejectionReason
    };
  }

  // Legacy compatibility - convert to old format
  public toLegacyFormat(): {
    project_id: number;
    name: string;
    description: string;
    website?: string;
    github?: string;
    twitter?: string;
    logo?: {
      url: string;
      width: number;
      height: number;
    };
    categories: ProjectCategory[];
    tags: string[];
    hearts: number;
    submitter: SubmitterInfo;
    status: ProjectStatus;
    created_at: number;
    updated_at: number;
  } {
    const legacyId = parseInt(this._id.split('_')[1]) || Date.now();
    
    return {
      project_id: legacyId,
      name: this._name.value,
      description: this._description.value,
      website: this._websiteUrl.isEmpty() ? undefined : this._websiteUrl.value,
      github: this._socialLinks.github,
      twitter: this._socialLinks.twitter,
      logo: this._logo ? {
        url: this._logo.url,
        width: this._logo.width || 0,
        height: this._logo.height || 0
      } : undefined,
      categories: this._categories,
      tags: this._tags,
      hearts: this._heartCount,
      submitter: {
        id: parseInt(this._submitterId.value),
        username: 'unknown', // Would need to be populated from context
        email: this._contactEmail.value
      },
      status: this._status,
      created_at: this._createdAt.getTime(),
      updated_at: this._updatedAt.getTime()
    };
  }

  private validate(): void {
    if (!this._id) {
      throw new Error('Project ID is required');
    }
    if (!this._submitterId) {
      throw new Error('Submitter ID is required');
    }
  }

  private ensureCanEdit(): void {
    if (this._status !== 'pending') {
      throw new Error('Only pending projects can be edited');
    }
  }

  private addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }
}