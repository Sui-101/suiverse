/**
 * API Client Interface
 * Defines the contract for all API implementations (real and mock)
 * Following Interface Segregation Principle (ISP)
 */

import type { AxiosRequestConfig } from 'axios';
import type {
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

export interface IApiClient {
  // API instances
  articles: ArticlesApi;
  auth: AuthApi;
  categories: CategoriesApi;
  certifications: CertificationsApi;
  collections: CollectionsApi;
  contributors: ContributorsApi;
  exams: ExamsApi;
  health: HealthApi;
  images: ImagesApi;
  organizations: OrganizationsApi;
  points: PointsApi;
  projects: ProjectsApi;
  quizzes: QuizzesApi;
  topicGraph: TopicGraphApi;
  twitterUsers: TwitterUsersApi;
  userPreferences: UserPreferencesApi;
  users: UsersApi;
  wallets: WalletsApi;
}

export interface IApiClientFactory {
  createClient(): IApiClient;
}