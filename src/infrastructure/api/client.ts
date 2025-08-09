/**
 * API Client Entry Point
 * Provides centralized access to all API instances
 * Uses Factory Pattern to create appropriate clients based on environment
 */

import { ApiClientFactory } from './factory/ApiClientFactory';
import { IApiClient } from './interfaces/IApiClient';

// Create API client using factory
const factory = ApiClientFactory.getInstance();
const apiClient: IApiClient = factory.createClient();

// Export individual API instances for backward compatibility
export const articlesApi = apiClient.articles;
export const authApi = apiClient.auth;
export const categoriesApi = apiClient.categories;
export const certificationsApi = apiClient.certifications;
export const collectionsApi = apiClient.collections;
export const contributorsApi = apiClient.contributors;
export const examsApi = apiClient.exams;
export const healthApi = apiClient.health;
export const imagesApi = apiClient.images;
export const organizationsApi = apiClient.organizations;
export const pointsApi = apiClient.points;
export const projectsApi = apiClient.projects;
export const quizzesApi = apiClient.quizzes;
export const topicGraphApi = apiClient.topicGraph;
export const twitterUsersApi = apiClient.twitterUsers;
export const userPreferencesApi = apiClient.userPreferences;
export const usersApi = apiClient.users;
export const walletsApi = apiClient.wallets;

// Export the entire client for new code
export { apiClient };

// Export factory for advanced usage
export { ApiClientFactory };

// Re-export types for convenience
export * from './generated/models';
export * from './generated/api';