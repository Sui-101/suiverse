import axios from 'axios';
import { Configuration } from './generated/configuration';
import { 
  CertificationsApi,
  ExamsApi,
  QuizzesApi
} from './generated/api';

// Use environment variable to determine if we should use mock APIs
const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';

// Mock API base URL (NextJS API routes)
const MOCK_BASE_URL = '/api/mock';

// Create axios instance for mock APIs
const mockAxiosInstance = axios.create({
  baseURL: MOCK_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for debugging
mockAxiosInstance.interceptors.request.use(
  (config) => {
    console.log('Mock API Request:', config.method?.toUpperCase(), config.url, config.data);
    return config;
  },
  (error) => {
    console.error('Mock API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging
mockAxiosInstance.interceptors.response.use(
  (response) => {
    console.log('Mock API Response:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('Mock API Response Error:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

// Mock configuration
const mockConfig = new Configuration({
  basePath: MOCK_BASE_URL,
});

// Create mock API instances
export const mockCertificationsApi = new CertificationsApi(mockConfig, MOCK_BASE_URL, mockAxiosInstance);
export const mockExamsApi = new ExamsApi(mockConfig, MOCK_BASE_URL, mockAxiosInstance);
export const mockQuizzesApi = new QuizzesApi(mockConfig, MOCK_BASE_URL, mockAxiosInstance);

// Export the appropriate API based on environment
export const getCertificationsApi = () => {
  if (USE_MOCK_API) {
    // Return a wrapper that maps the real API methods to mock endpoints
    return {
      v1CertificationsGet: async (params?: any) => {
        const response = await mockAxiosInstance.get('/certifications', { params });
        return { data: response.data };
      },
      v1CertificationsIdGet: async (params: { id: number }) => {
        const response = await mockAxiosInstance.get(`/certifications/${params.id}`);
        return { data: response.data };
      }
    };
  }
  // Return the real API
  const { certificationsApi } = require('./client');
  return certificationsApi;
};

export const getExamsApi = () => {
  if (USE_MOCK_API) {
    // Return a wrapper that maps the real API methods to mock endpoints
    return {
      v1ExamsGet: async (params?: any) => {
        const response = await mockAxiosInstance.get('/exams', { params });
        return { data: response.data };
      },
      v1ExamsIdGet: async (params: { id: number }) => {
        const response = await mockAxiosInstance.get(`/exams/${params.id}`);
        return { data: response.data };
      },
      v1ExamsIdQuestionsGet: async (params: { id: number }) => {
        const response = await mockAxiosInstance.get(`/exams/${params.id}/questions`);
        return { data: response.data };
      },
      v1ExamsIdStartPost: async (params: { id: number }) => {
        const response = await mockAxiosInstance.post(`/exams/${params.id}/start`);
        return { data: response.data };
      },
      v1ExamsIdSubmitPost: async (params: { id: number; request: any }) => {
        const response = await mockAxiosInstance.post(`/exams/${params.id}/submit`, params.request);
        return { data: response.data };
      }
    };
  }
  // Return the real API
  const { examsApi } = require('./client');
  return examsApi;
};

export const getQuizzesApi = () => {
  if (USE_MOCK_API) {
    // Return a wrapper that maps the real API methods to mock endpoints
    return {
      v1QuizzesGet: async (params?: any) => {
        const response = await mockAxiosInstance.get('/quizzes', { params });
        return { data: response.data };
      },
      v1QuizzesPost: async (params: { request: any }) => {
        const response = await mockAxiosInstance.post('/quizzes', params.request);
        return { data: response.data };
      },
      v1QuizzesAdminIdPatch: async (params: { id: number; request: any }) => {
        const response = await mockAxiosInstance.patch(`/quizzes/${params.id}`, params.request);
        return { data: response.data };
      },
      v1QuizzesAdminIdDelete: async (params: { id: number }) => {
        const response = await mockAxiosInstance.delete(`/quizzes/${params.id}`);
        return { data: response.data };
      },
      v1QuizzesAdminIdApprovePut: async (params: { id: number }) => {
        const response = await mockAxiosInstance.put(`/quizzes/${params.id}/approve`);
        return { data: response.data };
      },
      v1QuizzesAdminPendingGet: async () => {
        const response = await mockAxiosInstance.get('/quizzes/admin/pending');
        return { data: response.data };
      }
    };
  }
  // Return the real API
  const { quizzesApi } = require('./client');
  return quizzesApi;
};