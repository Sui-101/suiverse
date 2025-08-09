/**
 * Mock implementation of PointsApi
 */

import { AxiosPromise, AxiosRequestConfig } from 'axios';
import {
  PointsApi,
  PointsApiInterface,
  PointsApiV1PointsActivityDailyGetRequest,
  PointsApiV1PointsAddPostRequest,
  PointsApiV1PointsBalancesGetRequest,
  PointsApiV1PointsByTypeGetRequest,
  PointsApiV1PointsFeedGetRequest,
  PointsApiV1PointsHistoryGetRequest,
  PointsApiV1PointsLeaderboardGetRequest,
  PointsApiV1PointsRankGetRequest,
  PointsApiV1PointsRecordsGetRequest,
  PointsApiV1PointsRecordsPostRequest,
  PointsApiV1PointsSubtractPostRequest,
  PointsApiV1PointsTransferPostRequest,
} from '../../generated';
import {
  DtoDailyActivityResponseWrapped,
  DtoPointsResponseWrapped,
  DtoSystemPointStatsResponseWrapped,
  DtoPointBalanceResponseWrapped,
  DtoBalanceListResponseWrapped,
  DtoPointsByTypeResponseWrapped,
  DtoPointFeedResponseWrapped,
  DtoPointHistoryPagedResponse,
  DtoLeaderboardResponseWrapped,
  DtoUserRankResponseWrapped,
  DtoRecordListResponseWrapped,
  DtoSuccessMessageResponse,
  DtoUserPointStatsResponseWrapped,
  DtoBalanceResponseWrapped,
} from '../../generated/models';
import { MockApiBase } from '../base/MockApiBase';

export class MockPointsApi extends MockApiBase implements PointsApiInterface {
  public async v1PointsActivityDailyGet(
    days?: number,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoDailyActivityResponseWrapped> {
    return this.createResponse({
      data: {
        activities: [
          {
            date: '2024-01-15',
            points_earned: 50,
            activities_count: 5,
          },
          {
            date: '2024-01-14',
            points_earned: 30,
            activities_count: 3,
          },
        ],
      },
      success: true,
    });
  }

  public async v1PointsAddPost(
    request: any,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoPointsResponseWrapped> {
    return this.createResponse({
      data: {
        user_id: request.user_id,
        points: request.points,
        message: 'Points added successfully',
      },
      success: true,
    });
  }

  public async v1PointsAdminStatsGet(
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoSystemPointStatsResponseWrapped> {
    return this.createResponse({
      data: {
        total_points: 10000,
        total_users: 100,
        average_points_per_user: 100,
        top_point_types: [
          { type: 'article_read', total: 5000 },
          { type: 'quiz_completed', total: 3000 },
          { type: 'project_submitted', total: 2000 },
        ],
      },
      success: true,
    });
  }

  public async v1PointsBalanceGet(
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoPointBalanceResponseWrapped> {
    return this.createResponse({
      data: {
        balance: 150,
        rank: 25,
        percentile: 75,
      },
      success: true,
    });
  }

  public async v1PointsBalancesGet(
    page?: number,
    size?: number,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoBalanceListResponseWrapped> {
    return this.createResponse({
      data: [
        {
          user_id: 'user-1',
          username: 'john_doe',
          balance: 500,
          rank: 1,
        },
        {
          user_id: 'user-2',
          username: 'jane_smith',
          balance: 450,
          rank: 2,
        },
      ],
      success: true,
    });
  }

  public async v1PointsByTypeGet(
    type?: string,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoPointsByTypeResponseWrapped> {
    return this.createResponse({
      data: {
        points_by_type: [
          { type: 'article_read', points: 50 },
          { type: 'quiz_completed', points: 75 },
          { type: 'project_submitted', points: 25 },
        ],
        total: 150,
      },
      success: true,
    });
  }

  public async v1PointsFeedGet(
    limit?: number,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoPointFeedResponseWrapped> {
    return this.createResponse({
      data: {
        users: [
          {
            user_id: 'user-1',
            username: 'john_doe',
            avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john',
            total_points: 500,
            rank: 1,
          },
          {
            user_id: 'user-2',
            username: 'jane_smith',
            avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jane',
            total_points: 450,
            rank: 2,
          },
        ],
      },
      success: true,
    });
  }

  public async v1PointsHistoryGet(
    page?: number,
    perPage?: number,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoPointHistoryPagedResponse> {
    const mockHistory = [
      {
        id: 1,
        user_id: 299,
        points: 10,
        type: 'article_read',
        description: 'Read article: Introduction to Sui',
        created_at: '2024-01-15T10:30:00Z',
      },
      {
        id: 2,
        user_id: 299,
        points: 25,
        type: 'quiz_completed',
        description: 'Completed quiz: Sui Basics',
        created_at: '2024-01-14T15:45:00Z',
      },
      {
        id: 3,
        user_id: 299,
        points: 5,
        type: 'daily_login',
        description: 'Daily login bonus',
        created_at: '2024-01-14T09:00:00Z',
      },
    ];

    return this.createResponse({
      data: mockHistory,
      meta: {
        page: page || 1,
        per_page: perPage || 10,
        total: 3,
        total_pages: 1,
      },
      success: true,
    });
  }

  public async v1PointsLeaderboardGet(
    period?: string,
    limit?: number,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoLeaderboardResponseWrapped> {
    return this.createResponse({
      data: {
        period: period || 'all',
        leaderboard: [
          {
            rank: 1,
            user_id: 'user-1',
            username: 'john_doe',
            avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john',
            points: 500,
            change: 2,
          },
          {
            rank: 2,
            user_id: 'user-2',
            username: 'jane_smith',
            avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jane',
            points: 450,
            change: -1,
          },
        ],
      },
      success: true,
    });
  }

  public async v1PointsRankGet(
    period?: string,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoUserRankResponseWrapped> {
    return this.createResponse({
      data: {
        rank: 25,
        total_users: 100,
        percentile: 75,
        points: 150,
        period: period || 'all',
      },
      success: true,
    });
  }

  public async v1PointsRecordsGet(
    page?: number,
    size?: number,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoRecordListResponseWrapped> {
    return this.createResponse({
      data: {
        records: [
          {
            id: 'record-1',
            user_id: 'user-1',
            points: 10,
            type: 'article_read',
            created_at: '2024-01-15T10:30:00Z',
          },
        ],
        total: 1,
      },
      success: true,
    });
  }

  public async v1PointsRecordsPost(
    request: any,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoSuccessMessageResponse> {
    return this.createResponse({
      data: {
        message: 'Point record created successfully',
      },
      success: true,
    });
  }

  public async v1PointsStatsGet(
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoUserPointStatsResponseWrapped> {
    return this.createResponse({
      data: {
        total_points: 150,
        points_this_month: 75,
        points_this_week: 35,
        rank: 25,
        percentile: 75,
        points_by_type: [
          { type: 'article_read', points: 50 },
          { type: 'quiz_completed', points: 75 },
          { type: 'project_submitted', points: 25 },
        ],
      },
      success: true,
    });
  }

  public async v1PointsSubtractPost(
    request: any,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoPointsResponseWrapped> {
    return this.createResponse({
      data: {
        user_id: request.user_id,
        points: -request.points,
        message: 'Points subtracted successfully',
      },
      success: true,
    });
  }

  public async v1PointsTransferPost(
    request: any,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoSuccessMessageResponse> {
    return this.createResponse({
      data: {
        message: 'Points transferred successfully',
      },
      success: true,
    });
  }

  public async v1PointsUserBalanceGet(
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoBalanceResponseWrapped> {
    return this.createResponse({
      data: {
        balance: 150,
      },
      success: true,
    });
  }
}