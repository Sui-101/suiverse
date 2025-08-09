/**
 * Mock implementation of CategoriesApi
 */

import { AxiosPromise, AxiosRequestConfig } from 'axios';
import {
  CategoriesApi,
  CategoriesApiInterface,
  CategoriesApiV1CategoriesGetRequest,
  CategoriesApiV1CategoriesIdDeleteRequest,
  CategoriesApiV1CategoriesIdGetRequest,
  CategoriesApiV1CategoriesIdPatchRequest,
  CategoriesApiV1CategoriesPostRequest,
  CategoriesApiV1CategoriesSlugGetRequest,
} from '../../generated';
import {
  DtoCategoryListPagedResponse,
  DtoCategoryResponseWrapped,
  DtoStandardResponse,
} from '../../generated/models';
import { MockApiBase } from '../base/MockApiBase';
import { MockDataStore } from '../store/MockDataStore';

export class MockCategoriesApi extends MockApiBase implements CategoriesApiInterface {
  private store: MockDataStore;

  constructor() {
    super();
    this.store = MockDataStore.getInstance();
  }

  public async v1CategoriesGet(
    request?: CategoriesApiV1CategoriesGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoCategoryListPagedResponse> {
    const page = request?.page || 1;
    const limit = request?.limit || 10;
    const categories = this.store.getCategories();
    
    // Apply filters
    let filteredCategories = categories;
    
    if (request?.search) {
      const searchLower = request.search.toLowerCase();
      filteredCategories = filteredCategories.filter(category =>
        category.name?.toLowerCase().includes(searchLower) ||
        category.description?.toLowerCase().includes(searchLower)
      );
    }

    // Apply sorting
    if (request?.sortBy === 'name') {
      filteredCategories.sort((a, b) => 
        (a.name || '').localeCompare(b.name || '')
      );
    } else if (request?.sortBy === 'articles') {
      filteredCategories.sort((a, b) => 
        (b.articleCount || 0) - (a.articleCount || 0)
      );
    } else if (request?.sortBy === 'projects') {
      filteredCategories.sort((a, b) => 
        (b.projectCount || 0) - (a.projectCount || 0)
      );
    } else {
      // Default: sort by total content
      filteredCategories.sort((a, b) => {
        const totalA = (a.articleCount || 0) + (a.projectCount || 0);
        const totalB = (b.articleCount || 0) + (b.projectCount || 0);
        return totalB - totalA;
      });
    }

    // Pagination
    const start = (page - 1) * limit;
    const paginatedCategories = filteredCategories.slice(start, start + limit);

    const response: DtoCategoryListPagedResponse = {
      data: paginatedCategories,
      meta: {
        total: filteredCategories.length,
        page,
        limit,
        totalPages: Math.ceil(filteredCategories.length / limit),
      },
    };

    return this.createMockResponse(response);
  }

  public async v1CategoriesPost(
    request: CategoriesApiV1CategoriesPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoCategoryResponseWrapped> {
    const categories = this.store.getCategories();
    const newId = Math.max(...categories.map(c => c.id || 0)) + 1;
    
    const newCategory = {
      id: newId,
      ...request.request,
      slug: request.request.name?.toLowerCase().replace(/\s+/g, '-'),
      articleCount: 0,
      projectCount: 0,
      createdAt: this.getCurrentTimestamp(),
      updatedAt: this.getCurrentTimestamp(),
    };

    // Add to store (in real implementation, would persist)
    this.store.getCategories().push(newCategory);

    const response: DtoCategoryResponseWrapped = {
      data: newCategory,
      meta: {
        message: 'Category created successfully',
      },
    };

    return this.createMockResponse(response, 201);
  }

  public async v1CategoriesIdGet(
    requestParameters: CategoriesApiV1CategoriesIdGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoCategoryResponseWrapped> {
    const category = this.store.getCategory(requestParameters.id);

    if (!category) {
      return this.createMockError('Category not found', 404);
    }

    const response: DtoCategoryResponseWrapped = {
      data: category,
    };

    return this.createMockResponse(response);
  }

  public async v1CategoriesSlugGet(
    requestParameters: CategoriesApiV1CategoriesSlugGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoCategoryResponseWrapped> {
    const categories = this.store.getCategories();
    const category = categories.find(c => c.slug === requestParameters.slug);

    if (!category) {
      return this.createMockError('Category not found', 404);
    }

    const response: DtoCategoryResponseWrapped = {
      data: category,
    };

    return this.createMockResponse(response);
  }

  public async v1CategoriesIdPatch(
    requestParameters: CategoriesApiV1CategoriesIdPatchRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoCategoryResponseWrapped> {
    const category = this.store.getCategory(requestParameters.id);

    if (!category) {
      return this.createMockError('Category not found', 404);
    }

    const updatedCategory = {
      ...category,
      ...requestParameters.request,
      updatedAt: this.getCurrentTimestamp(),
    };

    // Update in store (in real implementation, would persist)
    const categories = this.store.getCategories();
    const index = categories.findIndex(c => c.id === requestParameters.id);
    if (index !== -1) {
      categories[index] = updatedCategory;
    }

    const response: DtoCategoryResponseWrapped = {
      data: updatedCategory,
      meta: {
        message: 'Category updated successfully',
      },
    };

    return this.createMockResponse(response);
  }

  public async v1CategoriesIdDelete(
    requestParameters: CategoriesApiV1CategoriesIdDeleteRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    const category = this.store.getCategory(requestParameters.id);

    if (!category) {
      return this.createMockError('Category not found', 404);
    }

    // Check if category has content
    if ((category.articleCount || 0) > 0 || (category.projectCount || 0) > 0) {
      return this.createMockError('Cannot delete category with existing content', 400);
    }

    // Remove from store (in real implementation, would persist)
    const categories = this.store.getCategories();
    const index = categories.findIndex(c => c.id === requestParameters.id);
    if (index !== -1) {
      categories.splice(index, 1);
    }

    const response: DtoStandardResponse = {
      message: 'Category deleted successfully',
      status: 200,
    };

    return this.createMockResponse(response);
  }
}