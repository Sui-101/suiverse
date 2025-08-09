import { Configuration } from './generated';
import { apiClient } from './axios-instance';

// API 설정 생성 함수
export const createApiConfiguration = (): Configuration => {
  return new Configuration({
    basePath: '', // axios-instance에서 이미 baseURL 설정
  });
};

// 기본 API 설정
export const apiConfig = createApiConfiguration();