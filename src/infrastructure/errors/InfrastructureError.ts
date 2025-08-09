/**
 * Infrastructure Error
 * 
 * Base error class for infrastructure layer errors
 */

export class InfrastructureError extends Error {
  constructor(
    public readonly code: string,
    public readonly message: string,
    public readonly statusCode: number = 500,
    public readonly details?: Record<string, any>
  ) {
    super(message);
    this.name = 'InfrastructureError';
    
    // Maintains proper stack trace for where error was thrown
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, InfrastructureError);
    }
  }

  public toJSON(): {
    code: string;
    message: string;
    statusCode: number;
    details?: Record<string, any>;
  } {
    return {
      code: this.code,
      message: this.message,
      statusCode: this.statusCode,
      details: this.details
    };
  }
}

// Specific infrastructure error types
export class NetworkError extends InfrastructureError {
  constructor(message: string, details?: Record<string, any>) {
    super('NETWORK_ERROR', message, 0, details);
    this.name = 'NetworkError';
  }
}

export class TimeoutError extends InfrastructureError {
  constructor(message: string) {
    super('TIMEOUT_ERROR', message, 408);
    this.name = 'TimeoutError';
  }
}

export class DatabaseError extends InfrastructureError {
  constructor(message: string, details?: Record<string, any>) {
    super('DATABASE_ERROR', message, 500, details);
    this.name = 'DatabaseError';
  }
}

export class ExternalServiceError extends InfrastructureError {
  constructor(service: string, message: string, statusCode?: number) {
    super('EXTERNAL_SERVICE_ERROR', `${service}: ${message}`, statusCode || 500);
    this.name = 'ExternalServiceError';
  }
}