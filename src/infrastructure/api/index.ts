// Setup globals first - this ensures URL is available for generated code
import './setup-globals';

// Re-export everything from the new client module
export * from './client';

// Keep backward compatibility exports
export { apiClient as axiosInstance } from './axios-instance';
export { apiConfig, createApiConfiguration } from './config';