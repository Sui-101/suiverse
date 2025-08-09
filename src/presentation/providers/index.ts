/**
 * Providers Index
 * 
 * Central export point for all clean architecture providers
 */

// Core providers
export { DependencyProvider, useDependencyContainer, useService } from './DependencyProvider';

// Domain-specific providers from lib migration
export { DependencyProvider as DependencyProviderLib, useDependencyContainer as useDependencyContainerLib } from './DependencyProviderLib';

// Domain-specific providers
export { ArticleProvider, useArticleContext, useArticleList, useArticleActions, useArticles } from './ArticleProvider';
export { 
  ProjectProvider, 
  useProjectContext, 
  useProjectList, 
  useProjectActions,
  useProjectAdminActions,
  useUserProjectActions 
} from './ProjectProvider';

// Authentication provider
export { 
  CleanAuthProvider, 
  useCleanAuth, 
  useCurrentUser, 
  useAuthActions, 
  useAuthSession 
} from './CleanAuthProvider';