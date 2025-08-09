/**
 * Mock implementation of UsersApi
 */

import { AxiosPromise, AxiosRequestConfig } from 'axios';
import {
  UsersApi,
  UsersApiInterface,
  UsersApiV1UsersGetRequest,
  UsersApiV1UsersIdGetRequest,
  UsersApiV1UsersMeGetRequest,
  UsersApiV1UsersMePatchRequest,
  UsersApiV1UsersUsernameGetRequest,
} from '../../generated';
import {
  DtoUserProfileResponseWrapped,
  DtoStandardResponse,
} from '../../generated/models';
import { MockApiBase } from '../base/MockApiBase';
import { MockDataStore } from '../store/MockDataStore';

export class MockUsersApi extends MockApiBase implements UsersApiInterface {
  private store: MockDataStore;
  private currentUserId = 'user-1'; // Mock current user

  constructor() {
    super();
    this.store = MockDataStore.getInstance();
  }

  public async v1UsersGet(
    request?: UsersApiV1UsersGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<any> {
    const users = this.store.getUsers();
    
    // Apply filters
    let filteredUsers = users;
    
    if (request?.search) {
      const searchLower = request.search.toLowerCase();
      filteredUsers = filteredUsers.filter(user =>
        user.username?.toLowerCase().includes(searchLower) ||
        user.name?.toLowerCase().includes(searchLower) ||
        user.bio?.toLowerCase().includes(searchLower)
      );
    }

    // Apply sorting
    if (request?.sortBy === 'points') {
      filteredUsers.sort((a, b) => (b.points || 0) - (a.points || 0));
    } else if (request?.sortBy === 'articles') {
      filteredUsers.sort((a, b) => (b.articleCount || 0) - (a.articleCount || 0));
    } else if (request?.sortBy === 'followers') {
      filteredUsers.sort((a, b) => (b.followerCount || 0) - (a.followerCount || 0));
    }

    // Pagination
    const page = request?.page || 1;
    const limit = request?.limit || 10;
    const start = (page - 1) * limit;
    const paginatedUsers = filteredUsers.slice(start, start + limit);

    const response = {
      data: paginatedUsers,
      meta: {
        total: filteredUsers.length,
        page,
        limit,
        totalPages: Math.ceil(filteredUsers.length / limit),
      },
    };

    return this.createMockResponse(response);
  }

  public async v1UsersIdGet(
    requestParameters: UsersApiV1UsersIdGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoUserProfileResponseWrapped> {
    const user = this.store.getUser(requestParameters.id);

    if (!user) {
      return this.createMockError('User not found', 404);
    }

    const response: DtoUserProfileResponseWrapped = {
      data: user,
    };

    return this.createMockResponse(response);
  }

  public async v1UsersUsernameGet(
    requestParameters: UsersApiV1UsersUsernameGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoUserProfileResponseWrapped> {
    const users = this.store.getUsers();
    const user = users.find(u => u.username === requestParameters.username);

    if (!user) {
      return this.createMockError('User not found', 404);
    }

    const response: DtoUserProfileResponseWrapped = {
      data: user,
    };

    return this.createMockResponse(response);
  }

  public async v1UsersMeGet(
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoUserProfileResponseWrapped> {
    const currentUser = this.store.getUser(this.currentUserId);

    if (!currentUser) {
      return this.createMockError('Not authenticated', 401);
    }

    const response: DtoUserProfileResponseWrapped = {
      data: currentUser,
    };

    return this.createMockResponse(response);
  }

  public async v1UsersMePatch(
    requestParameters: UsersApiV1UsersMePatchRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoUserProfileResponseWrapped> {
    const currentUser = this.store.getUser(this.currentUserId);

    if (!currentUser) {
      return this.createMockError('Not authenticated', 401);
    }

    // Update user data
    const updatedUser = {
      ...currentUser,
      ...requestParameters.request,
      updatedAt: this.getCurrentTimestamp(),
    };

    // Update in store (in real implementation, would persist)
    const users = this.store.getUsers();
    const index = users.findIndex(u => u.id === this.currentUserId);
    if (index !== -1) {
      users[index] = updatedUser;
    }

    const response: DtoUserProfileResponseWrapped = {
      data: updatedUser,
      meta: {
        message: 'Profile updated successfully',
      },
    };

    return this.createMockResponse(response);
  }

  public async v1UsersMeDelete(
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    const currentUser = this.store.getUser(this.currentUserId);

    if (!currentUser) {
      return this.createMockError('Not authenticated', 401);
    }

    // In real implementation, would mark user as deleted
    const response: DtoStandardResponse = {
      message: 'Account deletion request submitted successfully',
      status: 200,
    };

    return this.createMockResponse(response);
  }

  public async v1UsersIdFollowPost(
    requestParameters: UsersApiV1UsersIdFollowPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    const targetUser = this.store.getUser(requestParameters.id);

    if (!targetUser) {
      return this.createMockError('User not found', 404);
    }

    if (requestParameters.id === this.currentUserId) {
      return this.createMockError('Cannot follow yourself', 400);
    }

    // Update follower count
    const users = this.store.getUsers();
    const index = users.findIndex(u => u.id === requestParameters.id);
    if (index !== -1) {
      users[index] = {
        ...users[index],
        followerCount: (users[index].followerCount || 0) + 1,
      };
    }

    const response: DtoStandardResponse = {
      message: 'Successfully followed user',
      status: 200,
    };

    return this.createMockResponse(response);
  }

  public async v1UsersIdUnfollowPost(
    requestParameters: UsersApiV1UsersIdUnfollowPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    const targetUser = this.store.getUser(requestParameters.id);

    if (!targetUser) {
      return this.createMockError('User not found', 404);
    }

    // Update follower count
    const users = this.store.getUsers();
    const index = users.findIndex(u => u.id === requestParameters.id);
    if (index !== -1 && users[index].followerCount && users[index].followerCount! > 0) {
      users[index] = {
        ...users[index],
        followerCount: users[index].followerCount! - 1,
      };
    }

    const response: DtoStandardResponse = {
      message: 'Successfully unfollowed user',
      status: 200,
    };

    return this.createMockResponse(response);
  }
}