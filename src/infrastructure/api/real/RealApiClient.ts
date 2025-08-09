/**
 * Real API Client
 * Aggregates all real API implementations
 */

import { IApiClient } from '../interfaces/IApiClient';
import { apiClient } from '../axios-instance';
import { apiConfig } from '../config';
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

export class RealApiClient implements IApiClient {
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
    // Initialize real API implementations with shared axios instance
    this.articles = new ArticlesApi(apiConfig, undefined, apiClient);
    this.auth = new AuthApi(apiConfig, undefined, apiClient);
    this.categories = new CategoriesApi(apiConfig, undefined, apiClient);
    this.certifications = new CertificationsApi(apiConfig, undefined, apiClient);
    this.collections = new CollectionsApi(apiConfig, undefined, apiClient);
    this.contributors = new ContributorsApi(apiConfig, undefined, apiClient);
    this.exams = new ExamsApi(apiConfig, undefined, apiClient);
    this.health = new HealthApi(apiConfig, undefined, apiClient);
    this.images = new ImagesApi(apiConfig, undefined, apiClient);
    this.organizations = new OrganizationsApi(apiConfig, undefined, apiClient);
    this.points = new PointsApi(apiConfig, undefined, apiClient);
    this.projects = new ProjectsApi(apiConfig, undefined, apiClient);
    this.quizzes = new QuizzesApi(apiConfig, undefined, apiClient);
    this.topicGraph = new TopicGraphApi(apiConfig, undefined, apiClient);
    this.twitterUsers = new TwitterUsersApi(apiConfig, undefined, apiClient);
    this.userPreferences = new UserPreferencesApi(apiConfig, undefined, apiClient);
    this.users = new UsersApi(apiConfig, undefined, apiClient);
    this.wallets = new WalletsApi(apiConfig, undefined, apiClient);
  }
}