/**
 * Base Use Case
 * 
 * Abstract base class for all use cases in the application layer
 * Defines the contract for executing business operations
 */

export abstract class UseCase<TRequest, TResponse> {
  public abstract execute(request: TRequest): Promise<TResponse>;
}

export abstract class UseCaseWithoutRequest<TResponse> {
  public abstract execute(): Promise<TResponse>;
}

export abstract class UseCaseWithoutResponse<TRequest> {
  public abstract execute(request: TRequest): Promise<void>;
}