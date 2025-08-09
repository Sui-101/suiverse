/**
 * Mock implementation of AuthApi
 */

import { AxiosPromise, AxiosRequestConfig } from 'axios';
import {
  AuthApi,
  AuthApiInterface,
  AuthApiV1AuthLoginPostRequest,
  AuthApiV1AuthLogoutPostRequest,
  AuthApiV1AuthRefreshPostRequest,
  AuthApiV1AuthSignupPostRequest,
  AuthApiV1AuthTwitterSyncPostRequest,
  AuthApiV1AuthVerifyPostRequest,
} from '../../generated';
import {
  DtoAuthResponseWrapped,
  DtoStandardResponse,
  DtoTokenResponseWrapped,
  DtoSuccessMessageResponse,
} from '../../generated/models';
import { MockApiBase } from '../base/MockApiBase';
import { MockDataStore } from '../store/MockDataStore';

export class MockAuthApi extends MockApiBase implements AuthApiInterface {
  private store: MockDataStore;
  private mockTokens = {
    accessToken: 'mock-access-token-' + Date.now(),
    refreshToken: 'mock-refresh-token-' + Date.now(),
  };

  constructor() {
    super();
    this.store = MockDataStore.getInstance();
  }

  public async v1AuthLoginPost(
    request: AuthApiV1AuthLoginPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoAuthResponseWrapped> {
    // Mock validation
    if (!request.request.email || !request.request.password) {
      return this.createMockError('Email and password are required', 400);
    }

    // Mock successful login
    const mockUser = {
      id: 'user-1',
      email: request.request.email,
      username: 'mockuser',
      name: 'Mock User',
      role: 'user',
      isVerified: true,
      createdAt: this.getCurrentTimestamp(),
    };

    const response: DtoAuthResponseWrapped = {
      data: {
        user: mockUser,
        accessToken: this.mockTokens.accessToken,
        refreshToken: this.mockTokens.refreshToken,
        expiresIn: 3600, // 1 hour
      },
      meta: {
        message: 'Login successful',
      },
    };

    return this.createMockResponse(response);
  }

  public async v1AuthSignupPost(
    request: AuthApiV1AuthSignupPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoAuthResponseWrapped> {
    // Mock validation
    if (!request.request.email || !request.request.password || !request.request.username) {
      return this.createMockError('Email, username, and password are required', 400);
    }

    // Mock email already exists check
    if (request.request.email === 'existing@example.com') {
      return this.createMockError('Email already registered', 409);
    }

    // Mock successful signup
    const mockUser = {
      id: 'user-' + this.generateId(),
      email: request.request.email,
      username: request.request.username,
      name: request.request.name || request.request.username,
      role: 'user',
      isVerified: false,
      createdAt: this.getCurrentTimestamp(),
    };

    const response: DtoAuthResponseWrapped = {
      data: {
        user: mockUser,
        accessToken: this.mockTokens.accessToken,
        refreshToken: this.mockTokens.refreshToken,
        expiresIn: 3600,
      },
      meta: {
        message: 'Signup successful. Please verify your email.',
      },
    };

    return this.createMockResponse(response, 201);
  }

  public async v1AuthRefreshPost(
    request: AuthApiV1AuthRefreshPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoTokenResponseWrapped> {
    // Mock validation
    if (!request.request.refreshToken) {
      return this.createMockError('Refresh token is required', 400);
    }

    // Mock invalid token check
    if (request.request.refreshToken === 'invalid-token') {
      return this.createMockError('Invalid refresh token', 401);
    }

    // Generate new tokens
    const newTokens = {
      accessToken: 'mock-access-token-refreshed-' + Date.now(),
      refreshToken: 'mock-refresh-token-refreshed-' + Date.now(),
      expiresIn: 3600,
    };

    const response: DtoTokenResponseWrapped = {
      data: newTokens,
      meta: {
        message: 'Token refreshed successfully',
      },
    };

    return this.createMockResponse(response);
  }

  public async v1AuthLogoutPost(
    request?: AuthApiV1AuthLogoutPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    const response: DtoStandardResponse = {
      message: 'Logout successful',
      status: 200,
    };

    return this.createMockResponse(response);
  }

  public async v1AuthVerifyPost(
    request: AuthApiV1AuthVerifyPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoSuccessMessageResponse> {
    // Mock validation
    if (!request.token) {
      return this.createMockError('Verification token is required', 400);
    }

    // Mock invalid token
    if (request.token === 'invalid-token') {
      return this.createMockError('Invalid or expired verification token', 400);
    }

    const response: DtoSuccessMessageResponse = {
      message: 'Email verified successfully',
      success: true,
    };

    return this.createMockResponse(response);
  }

  public async v1AuthResendVerificationPost(
    request: AuthApiV1AuthResendVerificationPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    // Mock validation
    if (!request.request.email) {
      return this.createMockError('Email is required', 400);
    }

    const response: DtoStandardResponse = {
      message: 'Verification email sent successfully',
      status: 200,
    };

    return this.createMockResponse(response);
  }

  public async v1AuthTwitterSyncPost(
    request: AuthApiV1AuthTwitterSyncPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    // Mock validation
    if (!request.request.twitterId || !request.request.username) {
      return this.createMockError('Twitter ID and username are required', 400);
    }

    const response: DtoStandardResponse = {
      message: 'Twitter account synced successfully',
      status: 200,
    };

    return this.createMockResponse(response);
  }

  public async v1AuthValidatePost(
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoAuthResponseWrapped> {
    // Mock current user data
    const mockUser = {
      id: 'user-1',
      email: 'user@example.com',
      username: 'mockuser',
      name: 'Mock User',
      role: 'user',
      isVerified: true,
      createdAt: '2024-01-01T00:00:00Z',
    };

    const response: DtoAuthResponseWrapped = {
      data: {
        user: mockUser,
        accessToken: this.mockTokens.accessToken,
        refreshToken: this.mockTokens.refreshToken,
        expiresIn: 3600,
      },
      meta: {
        message: 'Token is valid',
      },
    };

    return this.createMockResponse(response);
  }
}