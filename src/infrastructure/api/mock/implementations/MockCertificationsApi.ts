/**
 * Mock implementation of CertificationsApi
 */

import { AxiosPromise, AxiosRequestConfig } from 'axios';
import {
  CertificationsApi,
  CertificationsApiInterface,
  CertificationsApiV1CertificationsGetRequest,
  CertificationsApiV1CertificationsIdDeleteRequest,
  CertificationsApiV1CertificationsIdGetRequest,
  CertificationsApiV1CertificationsIdPatchRequest,
  CertificationsApiV1CertificationsPostRequest,
} from '../../generated';
import {
  DtoCertificationListPagedResponse,
  DtoCertificationResponseWrapped,
  DtoStandardResponse,
} from '../../generated/models';
import { MockApiBase } from '../base/MockApiBase';
import { MockDataStore } from '../store/MockDataStore';

export class MockCertificationsApi extends MockApiBase implements CertificationsApiInterface {
  private store: MockDataStore;

  constructor() {
    super();
    this.store = MockDataStore.getInstance();
  }

  public async v1CertificationsGet(
    request?: CertificationsApiV1CertificationsGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoCertificationListPagedResponse> {
    const page = request?.page || 1;
    const limit = request?.limit || 10;
    const certifications = this.store.getCertifications();
    
    // Apply filters
    let filteredCertifications = certifications;
    
    if (request?.level) {
      filteredCertifications = filteredCertifications.filter(cert => 
        cert.level === request.level
      );
    }
    
    if (request?.categoryId) {
      // Filter by category if category association exists
      // For now, we'll skip this filter
    }

    // Apply sorting
    if (request?.sortBy === 'name') {
      filteredCertifications.sort((a, b) => 
        (a.name || '').localeCompare(b.name || '')
      );
    } else if (request?.sortBy === 'level') {
      const levelOrder = { 'beginner': 1, 'intermediate': 2, 'advanced': 3, 'expert': 4 };
      filteredCertifications.sort((a, b) => 
        (levelOrder[a.level as keyof typeof levelOrder] || 0) - 
        (levelOrder[b.level as keyof typeof levelOrder] || 0)
      );
    } else {
      // Default: sort by creation date
      filteredCertifications.sort((a, b) => 
        new Date(b.createdAt || '').getTime() - 
        new Date(a.createdAt || '').getTime()
      );
    }

    // Pagination
    const start = (page - 1) * limit;
    const paginatedCertifications = filteredCertifications.slice(start, start + limit);

    const response: DtoCertificationListPagedResponse = {
      data: paginatedCertifications,
      meta: {
        total: filteredCertifications.length,
        page,
        limit,
        totalPages: Math.ceil(filteredCertifications.length / limit),
      },
    };

    return this.createMockResponse(response);
  }

  public async v1CertificationsPost(
    request: CertificationsApiV1CertificationsPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoCertificationResponseWrapped> {
    const certifications = this.store.getCertifications();
    const newId = Math.max(...certifications.map(c => c.id || 0)) + 1;
    
    const newCertification = {
      id: newId,
      ...request.request,
      createdAt: this.getCurrentTimestamp(),
      updatedAt: this.getCurrentTimestamp(),
    };

    // Add to store (in real implementation, would persist)
    this.store.getCertifications().push(newCertification);

    const response: DtoCertificationResponseWrapped = {
      data: newCertification,
      meta: {
        message: 'Certification created successfully',
      },
    };

    return this.createMockResponse(response, 201);
  }

  public async v1CertificationsIdGet(
    requestParameters: CertificationsApiV1CertificationsIdGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoCertificationResponseWrapped> {
    const certification = this.store.getCertification(requestParameters.id);

    if (!certification) {
      return this.createMockError('Certification not found', 404);
    }

    const response: DtoCertificationResponseWrapped = {
      data: certification,
    };

    return this.createMockResponse(response);
  }

  public async v1CertificationsIdPatch(
    requestParameters: CertificationsApiV1CertificationsIdPatchRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoCertificationResponseWrapped> {
    const certification = this.store.getCertification(requestParameters.id);

    if (!certification) {
      return this.createMockError('Certification not found', 404);
    }

    const updatedCertification = {
      ...certification,
      ...requestParameters.request,
      updatedAt: this.getCurrentTimestamp(),
    };

    // Update in store (in real implementation, would persist)
    const certifications = this.store.getCertifications();
    const index = certifications.findIndex(c => c.id === requestParameters.id);
    if (index !== -1) {
      certifications[index] = updatedCertification;
    }

    const response: DtoCertificationResponseWrapped = {
      data: updatedCertification,
      meta: {
        message: 'Certification updated successfully',
      },
    };

    return this.createMockResponse(response);
  }

  public async v1CertificationsIdDelete(
    requestParameters: CertificationsApiV1CertificationsIdDeleteRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    const certification = this.store.getCertification(requestParameters.id);

    if (!certification) {
      return this.createMockError('Certification not found', 404);
    }

    // Remove from store (in real implementation, would persist)
    const certifications = this.store.getCertifications();
    const index = certifications.findIndex(c => c.id === requestParameters.id);
    if (index !== -1) {
      certifications.splice(index, 1);
    }

    const response: DtoStandardResponse = {
      message: 'Certification deleted successfully',
      status: 200,
    };

    return this.createMockResponse(response);
  }
}