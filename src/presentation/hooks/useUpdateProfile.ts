/**
 * Update Profile Hook
 * 
 * React hook for updating user profile
 * Demonstrates clean separation of concerns
 */

import { useState, useCallback } from 'react';
import { UpdateUserProfileUseCase } from '@/src/domain/usecases/user/UpdateUserProfileUseCase';
import { UpdateProfileData } from '@/src/domain/repositories/IUserRepository';
import { getGlobalContainer } from '@/src/infrastructure/di/ContainerConfig';
import { ServiceTokens } from '@/src/infrastructure/di/Container';
import { useAuth } from '@/src/presentation/hooks/auth/useAuth';
import { User } from '@/src/domain/entities/User';

export interface UseUpdateProfileResult {
  updateProfile: (data: UpdateProfileData) => Promise<User | null>;
  isUpdating: boolean;
  error: string | null;
  validationErrors: Record<string, string> | null;
  clearErrors: () => void;
}

export function useUpdateProfile(): UseUpdateProfileResult {
  const { auth } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string> | null>(null);

  const updateProfile = useCallback(async (data: UpdateProfileData): Promise<User | null> => {
    if (!auth?.user) {
      setError('User not authenticated');
      return null;
    }

    setIsUpdating(true);
    setError(null);
    setValidationErrors(null);

    try {
      const container = getGlobalContainer();
      const updateProfileUseCase = container.resolve<UpdateUserProfileUseCase>(
        ServiceTokens.UpdateUserProfileUseCase
      );

      const result = await updateProfileUseCase.execute({
        userId: auth.user.id,
        data
      });

      if (!result.success) {
        if (result.error?.code === 'VALIDATION_ERROR' && result.error.details) {
          setValidationErrors(result.error.details);
        } else {
          setError(result.error?.message || 'Failed to update profile');
        }
        return null;
      }

      return result.user || null;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      return null;
    } finally {
      setIsUpdating(false);
    }
  }, [auth?.user]);

  const clearErrors = useCallback(() => {
    setError(null);
    setValidationErrors(null);
  }, []);

  return {
    updateProfile,
    isUpdating,
    error,
    validationErrors,
    clearErrors
  };
}