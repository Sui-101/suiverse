/**
 * Mock API Client
 * Aggregates all mock API implementations
 */

import { IApiClient } from '../interfaces/IApiClient';
import { MockArticlesApi } from './implementations/MockArticlesApi';
import { MockProjectsApi } from './implementations/MockProjectsApi';
import { MockTopicGraphApi } from './implementations/MockTopicGraphApi';
import { MockHealthApi } from './implementations/MockHealthApi';
import { MockCategoriesApi } from './implementations/MockCategoriesApi';
import { MockAuthApi } from './implementations/MockAuthApi';
import { MockUsersApi } from './implementations/MockUsersApi';
import { MockUserPreferencesApi } from './implementations/MockUserPreferencesApi';
import { MockCertificationsApi } from './implementations/MockCertificationsApi';
import { MockExamsApi } from './implementations/MockExamsApi';
import { MockPointsApi } from './implementations/MockPointsApi';
import { MockWalletsApi } from './implementations/MockWalletsApi';
// Import other mock implementations as they are created
import {
  ArticlesApi,
  AuthApi,
  CategoriesApi,
  CertificationsApi,
  CollectionsApi,
  ContributorsApi,
  ExamsApi,
  HealthApi,
  ImagesApi,
  OrganizationsApi,
  PointsApi,
  ProjectsApi,
  QuizzesApi,
  TopicGraphApi,
  TwitterUsersApi,
  UserPreferencesApi,
  UsersApi,
  WalletsApi,
} from '../generated';

export class MockApiClient implements IApiClient {
  public readonly articles: ArticlesApi;
  public readonly auth: AuthApi;
  public readonly categories: CategoriesApi;
  public readonly certifications: CertificationsApi;
  public readonly collections: CollectionsApi;
  public readonly contributors: ContributorsApi;
  public readonly exams: ExamsApi;
  public readonly health: HealthApi;
  public readonly images: ImagesApi;
  public readonly organizations: OrganizationsApi;
  public readonly points: PointsApi;
  public readonly projects: ProjectsApi;
  public readonly quizzes: QuizzesApi;
  public readonly topicGraph: TopicGraphApi;
  public readonly twitterUsers: TwitterUsersApi;
  public readonly userPreferences: UserPreferencesApi;
  public readonly users: UsersApi;
  public readonly wallets: WalletsApi;

  constructor() {
    // Initialize mock implementations
    this.articles = new MockArticlesApi() as any;
    this.projects = new MockProjectsApi() as any;
    this.topicGraph = new MockTopicGraphApi() as any;
    this.health = new MockHealthApi() as any;
    this.categories = new MockCategoriesApi() as any;
    this.auth = new MockAuthApi() as any;
    this.users = new MockUsersApi() as any;
    this.userPreferences = new MockUserPreferencesApi() as any;
    this.certifications = new MockCertificationsApi() as any;
    this.exams = new MockExamsApi() as any;
    this.points = new MockPointsApi() as any;
    this.wallets = new MockWalletsApi() as any;
    
    // TODO: Replace these with mock implementations as they are created
    // For now, we'll use empty implementations that throw errors
    this.collections = this.createNotImplemented('CollectionsApi');
    this.contributors = this.createNotImplemented('ContributorsApi');
    this.images = this.createNotImplemented('ImagesApi');
    this.organizations = this.createNotImplemented('OrganizationsApi');
    this.quizzes = this.createNotImplemented('QuizzesApi');
    this.twitterUsers = this.createNotImplemented('TwitterUsersApi');
  }

  private createNotImplemented(apiName: string): any {
    return new Proxy({}, {
      get: (target, prop) => {
        return () => {
          throw new Error(`Mock implementation for ${apiName}.${String(prop)} is not yet implemented`);
        };
      },
    });
  }
}