/**
 * Mock implementation of HealthApi
 */

import { AxiosPromise, AxiosRequestConfig } from 'axios';
import {
  HealthApi,
  HealthApiInterface,
} from '../../generated';
import {
  HandlerHealthResponse,
  HealthLiveGet200Response,
  HealthReadyGet200Response,
} from '../../generated/models';
import { MockApiBase } from '../base/MockApiBase';

export class MockHealthApi extends MockApiBase implements HealthApiInterface {
  constructor() {
    super();
  }

  public async healthGet(
    options?: AxiosRequestConfig
  ): AxiosPromise<HandlerHealthResponse> {
    const response: HandlerHealthResponse = {
      status: 'healthy',
      timestamp: this.getCurrentTimestamp(),
      services: {
        database: {
          status: 'healthy',
          latency: 5,
        },
        redis: {
          status: 'healthy',
          latency: 2,
        },
        api: {
          status: 'healthy',
          version: '1.0.0',
        },
      },
      system: {
        uptime: 86400, // 1 day in seconds
        memory: {
          total: 8192,
          used: 4096,
          free: 4096,
        },
        cpu: {
          cores: 4,
          usage: 25,
        },
      },
    };

    return this.createMockResponse(response, 200, 100); // Faster response for health check
  }

  public async healthLiveGet(
    options?: AxiosRequestConfig
  ): AxiosPromise<HealthLiveGet200Response> {
    const response: HealthLiveGet200Response = {
      status: 'ok',
      timestamp: this.getCurrentTimestamp(),
    };

    return this.createMockResponse(response, 200, 50); // Very fast response for liveness
  }

  public async healthReadyGet(
    options?: AxiosRequestConfig
  ): AxiosPromise<HealthReadyGet200Response> {
    const response: HealthReadyGet200Response = {
      status: 'ready',
      timestamp: this.getCurrentTimestamp(),
      checks: {
        database: true,
        redis: true,
        migrations: true,
      },
    };

    return this.createMockResponse(response, 200, 100); // Fast response for readiness
  }
}