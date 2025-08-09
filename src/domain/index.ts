/**
 * Domain Layer
 * 
 * Core business logic following Domain-Driven Design principles
 * Independent of frameworks, databases, and external services
 */

// Entities - Core business objects with identity
export * from './entities';

// Value Objects - Immutable objects without identity
export * from './value-objects';

// Repository Interfaces - Contracts for data persistence
export * from './repositories';

// Domain Events - Capture important business occurrences
export * from './events';

// Use Cases - Application-specific business rules
export * from './usecases';