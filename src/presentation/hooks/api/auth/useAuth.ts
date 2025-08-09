import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/src/infrastructure/api';
import type {
  DtoLoginRequest,
  DtoSignupRequest,
  DtoRefreshTokenRequest,
  DtoResendVerificationRequest,
  DtoTwitterSyncRequest,
} from '@/src/infrastructure/api';
import { signIn, signOut } from 'next-auth/react';

// Query keys
export const authKeys = {
  all: ['auth'] as const,
  session: () => [...authKeys.all, 'session'] as const,
  user: () => [...authKeys.all, 'user'] as const,
};

// Login
export function useLogin() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: DtoLoginRequest) => {
      const response = await authApi.loginApiV1AuthLoginPost(data);
      return response.data;
    },
    onSuccess: async (data) => {
      // Use NextAuth signIn with the received token
      if (data.data?.token) {
        await signIn('credentials', {
          token: data.data.token,
          redirect: false,
        });
      }
      queryClient.invalidateQueries({ queryKey: authKeys.session() });
    },
  });
}

// Signup
export function useSignup() {
  return useMutation({
    mutationFn: async (data: DtoSignupRequest) => {
      const response = await authApi.signupApiV1AuthSignupPost(data);
      return response.data;
    },
  });
}

// Logout
export function useLogout() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      const response = await authApi.logoutApiV1AuthLogoutPost();
      return response.data;
    },
    onSuccess: async () => {
      await signOut({ redirect: false });
      queryClient.clear();
    },
  });
}

// Refresh token
export function useRefreshToken() {
  return useMutation({
    mutationFn: async (data: DtoRefreshTokenRequest) => {
      const response = await authApi.refreshTokenApiV1AuthRefreshPost(data);
      return response.data;
    },
  });
}

// Resend verification email
export function useResendVerification() {
  return useMutation({
    mutationFn: async (data: DtoResendVerificationRequest) => {
      const response = await authApi.resendVerificationApiV1AuthResendVerificationPost(data);
      return response.data;
    },
  });
}

// Verify email
export function useVerifyEmail() {
  return useMutation({
    mutationFn: async (token: string) => {
      const response = await authApi.verifyEmailApiV1AuthVerifyGet(token);
      return response.data;
    },
  });
}

// Sync Twitter account
export function useSyncTwitter() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: DtoTwitterSyncRequest) => {
      const response = await authApi.syncTwitterApiV1AuthTwitterSyncPost(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.user() });
    },
  });
}