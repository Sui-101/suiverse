/**
 * User Preferences Domain Entity
 * 
 * Represents user preferences with business rules and validation
 */

import { ValueObject } from '../value-objects/ValueObject';
import { UserId } from '../value-objects/UserId';
import { DomainEvent } from '../events/DomainEvent';
import { ValidationResult } from '../value-objects/ValidationResult';

export type Theme = 'light' | 'dark' | 'auto';
export type ViewMode = 'list' | 'grid';
export type Language = string;

export class PreferencesValue extends ValueObject<{
  theme: Theme;
  language: Language;
  emailNotifications: boolean;
  itemsPerPage: number;
  defaultView: ViewMode;
}> {
  protected validate(): void {
    const value = this._value;
    
    if (!['light', 'dark', 'auto'].includes(value.theme)) {
      throw new Error('Invalid theme value');
    }
    
    if (!['list', 'grid'].includes(value.defaultView)) {
      throw new Error('Invalid view mode');
    }
    
    if (value.itemsPerPage < 5 || value.itemsPerPage > 100) {
      throw new Error('Items per page must be between 5 and 100');
    }
    
    if (value.language.length < 2 || value.language.length > 5) {
      throw new Error('Language code must be between 2 and 5 characters');
    }
  }

  public get theme(): Theme {
    return this._value.theme;
  }

  public get language(): Language {
    return this._value.language;
  }

  public get emailNotifications(): boolean {
    return this._value.emailNotifications;
  }

  public get itemsPerPage(): number {
    return this._value.itemsPerPage;
  }

  public get defaultView(): ViewMode {
    return this._value.defaultView;
  }

  public static create(preferences: {
    theme: Theme;
    language: Language;
    emailNotifications: boolean;
    itemsPerPage: number;
    defaultView: ViewMode;
  }): PreferencesValue {
    return new PreferencesValue(preferences);
  }

  public static createDefault(): PreferencesValue {
    return new PreferencesValue({
      theme: 'auto',
      language: 'en',
      emailNotifications: true,
      itemsPerPage: 10,
      defaultView: 'list'
    });
  }

  public withTheme(theme: Theme): PreferencesValue {
    return new PreferencesValue({
      ...this._value,
      theme
    });
  }

  public withLanguage(language: Language): PreferencesValue {
    return new PreferencesValue({
      ...this._value,
      language
    });
  }

  public withEmailNotifications(emailNotifications: boolean): PreferencesValue {
    return new PreferencesValue({
      ...this._value,
      emailNotifications
    });
  }

  public withItemsPerPage(itemsPerPage: number): PreferencesValue {
    return new PreferencesValue({
      ...this._value,
      itemsPerPage
    });
  }

  public withDefaultView(defaultView: ViewMode): PreferencesValue {
    return new PreferencesValue({
      ...this._value,
      defaultView
    });
  }
}

export class UserPreferencesEvent extends DomainEvent {
  constructor(
    public readonly userId: UserId,
    public readonly preferences: PreferencesValue,
    public readonly changeType: 'UPDATED' | 'RESET',
    eventId?: string,
    occurredOn?: Date
  ) {
    super('USER_PREFERENCES_CHANGED', eventId, occurredOn);
  }
}

export class UserPreferences {
  private _domainEvents: DomainEvent[] = [];

  private constructor(
    private readonly _userId: UserId,
    private _preferences: PreferencesValue,
    private readonly _createdAt: Date = new Date(),
    private _updatedAt: Date = new Date()
  ) {
    this.validate();
  }

  public static create(
    userId: UserId,
    preferences?: PreferencesValue
  ): UserPreferences {
    const prefs = preferences || PreferencesValue.createDefault();
    const entity = new UserPreferences(userId, prefs);
    
    entity.addDomainEvent(new UserPreferencesEvent(
      userId,
      prefs,
      'UPDATED'
    ));
    
    return entity;
  }

  public static fromPersistence(data: {
    userId: string;
    theme: Theme;
    language: Language;
    emailNotifications: boolean;
    pushNotifications?: boolean; // Optional for backward compatibility
    itemsPerPage: number;
    defaultView: ViewMode;
    createdAt: Date;
    updatedAt: Date;
  }): UserPreferences {
    const userId = UserId.fromString(data.userId);
    const preferences = PreferencesValue.create({
      theme: data.theme,
      language: data.language,
      emailNotifications: data.emailNotifications,
      itemsPerPage: data.itemsPerPage,
      defaultView: data.defaultView
    });

    return new UserPreferences(
      userId,
      preferences,
      data.createdAt,
      data.updatedAt
    );
  }

  // Getters
  public get userId(): UserId {
    return this._userId;
  }

  public get preferences(): PreferencesValue {
    return this._preferences;
  }

  public get createdAt(): Date {
    return this._createdAt;
  }

  public get updatedAt(): Date {
    return this._updatedAt;
  }

  public get domainEvents(): readonly DomainEvent[] {
    return [...this._domainEvents];
  }

  // Business methods
  public updateTheme(theme: Theme): void {
    this.validateUpdate();
    
    const newPreferences = this._preferences.withTheme(theme);
    this._preferences = newPreferences;
    this._updatedAt = new Date();
    
    this.addDomainEvent(new UserPreferencesEvent(
      this._userId,
      newPreferences,
      'UPDATED'
    ));
  }

  public updateLanguage(language: Language): void {
    this.validateUpdate();
    
    const newPreferences = this._preferences.withLanguage(language);
    this._preferences = newPreferences;
    this._updatedAt = new Date();
    
    this.addDomainEvent(new UserPreferencesEvent(
      this._userId,
      newPreferences,
      'UPDATED'
    ));
  }

  public updateEmailNotifications(enabled: boolean): void {
    this.validateUpdate();
    
    const newPreferences = this._preferences.withEmailNotifications(enabled);
    this._preferences = newPreferences;
    this._updatedAt = new Date();
    
    this.addDomainEvent(new UserPreferencesEvent(
      this._userId,
      newPreferences,
      'UPDATED'
    ));
  }

  public updateItemsPerPage(itemsPerPage: number): void {
    this.validateUpdate();
    
    const newPreferences = this._preferences.withItemsPerPage(itemsPerPage);
    this._preferences = newPreferences;
    this._updatedAt = new Date();
    
    this.addDomainEvent(new UserPreferencesEvent(
      this._userId,
      newPreferences,
      'UPDATED'
    ));
  }

  public updateDefaultView(defaultView: ViewMode): void {
    this.validateUpdate();
    
    const newPreferences = this._preferences.withDefaultView(defaultView);
    this._preferences = newPreferences;
    this._updatedAt = new Date();
    
    this.addDomainEvent(new UserPreferencesEvent(
      this._userId,
      newPreferences,
      'UPDATED'
    ));
  }

  public updateMultiple(updates: {
    theme?: Theme;
    language?: Language;
    emailNotifications?: boolean;
    itemsPerPage?: number;
    defaultView?: ViewMode;
  }): void {
    this.validateUpdate();
    
    let newPreferences = this._preferences;
    
    if (updates.theme !== undefined) {
      newPreferences = newPreferences.withTheme(updates.theme);
    }
    if (updates.language !== undefined) {
      newPreferences = newPreferences.withLanguage(updates.language);
    }
    if (updates.emailNotifications !== undefined) {
      newPreferences = newPreferences.withEmailNotifications(updates.emailNotifications);
    }
    if (updates.itemsPerPage !== undefined) {
      newPreferences = newPreferences.withItemsPerPage(updates.itemsPerPage);
    }
    if (updates.defaultView !== undefined) {
      newPreferences = newPreferences.withDefaultView(updates.defaultView);
    }
    
    this._preferences = newPreferences;
    this._updatedAt = new Date();
    
    this.addDomainEvent(new UserPreferencesEvent(
      this._userId,
      newPreferences,
      'UPDATED'
    ));
  }

  public resetToDefaults(): void {
    this.validateUpdate();
    
    const defaultPreferences = PreferencesValue.createDefault();
    this._preferences = defaultPreferences;
    this._updatedAt = new Date();
    
    this.addDomainEvent(new UserPreferencesEvent(
      this._userId,
      defaultPreferences,
      'RESET'
    ));
  }

  public clearDomainEvents(): void {
    this._domainEvents = [];
  }

  // Validation methods
  public validatePreferencesUpdate(updates: {
    theme?: Theme;
    language?: Language;
    emailNotifications?: boolean;
    itemsPerPage?: number;
    defaultView?: ViewMode;
  }): ValidationResult {
    const errors: string[] = [];

    if (updates.theme && !['light', 'dark', 'auto'].includes(updates.theme)) {
      errors.push('Invalid theme value');
    }

    if (updates.defaultView && !['list', 'grid'].includes(updates.defaultView)) {
      errors.push('Invalid view mode');
    }

    if (updates.itemsPerPage !== undefined && (updates.itemsPerPage < 5 || updates.itemsPerPage > 100)) {
      errors.push('Items per page must be between 5 and 100');
    }

    if (updates.language && (updates.language.length < 2 || updates.language.length > 5)) {
      errors.push('Language code must be between 2 and 5 characters');
    }

    return errors.length === 0 
      ? ValidationResult.valid() 
      : ValidationResult.invalid(errors);
  }

  // Equality
  public equals(other: UserPreferences): boolean {
    return this._userId.equals(other._userId);
  }

  // Serialization for persistence
  public toPersistence(): {
    userId: string;
    theme: Theme;
    language: Language;
    emailNotifications: boolean;
    itemsPerPage: number;
    defaultView: ViewMode;
    createdAt: Date;
    updatedAt: Date;
  } {
    return {
      userId: this._userId.value,
      theme: this._preferences.theme,
      language: this._preferences.language,
      emailNotifications: this._preferences.emailNotifications,
      itemsPerPage: this._preferences.itemsPerPage,
      defaultView: this._preferences.defaultView,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt
    };
  }

  // Legacy compatibility - convert to old format
  public toLegacyFormat(): {
    user_id: number;
    theme: Theme;
    language: Language;
    email_notifications: boolean;
    items_per_page: number;
    default_view: ViewMode;
  } {
    return {
      user_id: parseInt(this._userId.value),
      theme: this._preferences.theme,
      language: this._preferences.language,
      email_notifications: this._preferences.emailNotifications,
      items_per_page: this._preferences.itemsPerPage,
      default_view: this._preferences.defaultView
    };
  }

  private validate(): void {
    if (!this._userId) {
      throw new Error('User ID is required');
    }
    if (!this._preferences) {
      throw new Error('Preferences are required');
    }
  }

  private validateUpdate(): void {
    // Add any business rules for updates here
    // For now, all updates are allowed
  }

  private addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }
}