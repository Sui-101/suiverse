/**
 * Container Configuration
 * 
 * Main configuration for the dependency injection container
 */

import { Container } from './Container';
import { setupContainer } from './containerSetup';
import { ServiceConfiguration } from './ServiceConfiguration';

// Create and configure the application container
export const appContainer = setupContainer();

// Export singleton instance for use throughout the app
export { appContainer as container };

/**
 * Initialize the DI container with all services
 * @param config Optional configuration object
 */
export function initializeContainer(config?: {
  baseUrl?: string;
  getAuthToken?: () => string | null;
  onAuthError?: () => void;
}): Container {
  // Setup container with environment-aware repositories
  const container = setupContainer();
  // Configure additional services
  ServiceConfiguration.configure(container);
  return container;
}