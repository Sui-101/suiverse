/**
 * Create User Hook
 * 
 * React hook for creating users using clean architecture
 */

import { useState, useCallback } from 'react';
import { useService } from '../providers/DependencyProvider';
import { SERVICE_IDENTIFIERS } from '../../infrastructure/di/Container';
import { CreateUserUseCase, CreateUserRequest, CreateUserResponse } from '../../application/use-cases/user/CreateUserUseCase';
import { ApplicationError } from '../../application/errors/ApplicationError';

export interface UseCreateUserState {
  loading: boolean;
  error: ApplicationError | null;
  data: CreateUserResponse | null;
}

export interface UseCreateUserResult extends UseCreateUserState {
  createUser: (request: CreateUserRequest) => Promise<void>;
  reset: () => void;
}

export function useCreateUser(): UseCreateUserResult {
  const createUserUseCase = useService<CreateUserUseCase>(SERVICE_IDENTIFIERS.CREATE_USER_USE_CASE);
  
  const [state, setState] = useState<UseCreateUserState>({
    loading: false,
    error: null,
    data: null
  });

  const createUser = useCallback(async (request: CreateUserRequest) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const result = await createUserUseCase.execute(request);
      setState({
        loading: false,
        error: null,
        data: result
      });
    } catch (error) {
      const appError = error instanceof ApplicationError 
        ? error 
        : new ApplicationError('UNKNOWN_ERROR', 'An unexpected error occurred');
        
      setState({
        loading: false,
        error: appError,
        data: null
      });
    }
  }, [createUserUseCase]);

  const reset = useCallback(() => {
    setState({
      loading: false,
      error: null,
      data: null
    });
  }, []);

  return {
    ...state,
    createUser,
    reset
  };
}