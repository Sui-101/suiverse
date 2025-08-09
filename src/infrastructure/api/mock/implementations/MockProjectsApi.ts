/**
 * Mock implementation of ProjectsApi
 */

import { AxiosPromise, AxiosRequestConfig } from 'axios';
import {
  ProjectsApi,
  ProjectsApiInterface,
  ProjectsApiV1ProjectsGetRequest,
  ProjectsApiV1ProjectsIdDeleteRequest,
  ProjectsApiV1ProjectsIdGetRequest,
  ProjectsApiV1ProjectsIdPatchRequest,
  ProjectsApiV1ProjectsPostRequest,
  ProjectsApiV1ProjectsSlugGetRequest,
} from '../../generated';
import {
  DtoProjectListPagedResponse,
  DtoProjectResponseWrapped,
  DtoStandardResponse,
} from '../../generated/models';
import { MockApiBase } from '../base/MockApiBase';
import { MockDataStore } from '../store/MockDataStore';

export class MockProjectsApi extends MockApiBase implements ProjectsApiInterface {
  private store: MockDataStore;

  constructor() {
    super();
    this.store = MockDataStore.getInstance();
  }

  public async v1ProjectsGet(
    request?: ProjectsApiV1ProjectsGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoProjectListPagedResponse> {
    const page = request?.page || 1;
    const limit = request?.limit || 10;
    const projects = this.store.getProjects();
    
    // Apply filters
    let filteredProjects = projects;
    
    if (request?.categoryId) {
      filteredProjects = filteredProjects.filter(project => 
        project.categories?.some(cat => cat.id === request.categoryId)
      );
    }
    
    if (request?.status) {
      filteredProjects = filteredProjects.filter(project => 
        project.status === request.status
      );
    }
    
    if (request?.search) {
      const searchLower = request.search.toLowerCase();
      filteredProjects = filteredProjects.filter(project =>
        project.name?.toLowerCase().includes(searchLower) ||
        project.description?.toLowerCase().includes(searchLower)
      );
    }

    // Apply sorting
    if (request?.sortBy === 'stars') {
      filteredProjects.sort((a, b) => (b.starCount || 0) - (a.starCount || 0));
    } else if (request?.sortBy === 'views') {
      filteredProjects.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
    } else if (request?.sortBy === 'priority') {
      filteredProjects.sort((a, b) => (a.priority || 999) - (b.priority || 999));
    } else {
      // Default: sort by date
      filteredProjects.sort((a, b) => 
        new Date(b.createdAt || '').getTime() - 
        new Date(a.createdAt || '').getTime()
      );
    }

    // Pagination
    const start = (page - 1) * limit;
    const paginatedProjects = filteredProjects.slice(start, start + limit);

    const response: DtoProjectListPagedResponse = {
      data: paginatedProjects,
      meta: {
        total: filteredProjects.length,
        page,
        limit,
        totalPages: Math.ceil(filteredProjects.length / limit),
      },
    };

    return this.createMockResponse(response);
  }

  public async v1ProjectsPost(
    request: ProjectsApiV1ProjectsPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoProjectResponseWrapped> {
    const newProject = {
      id: parseInt(this.generateId()),
      ...request.request,
      slug: request.request.name?.toLowerCase().replace(/\s+/g, '-'),
      viewCount: 0,
      starCount: 0,
      status: 'pending',
      priority: 999,
      createdAt: this.getCurrentTimestamp(),
      updatedAt: this.getCurrentTimestamp(),
    };

    this.store.addProject(newProject);

    const response: DtoProjectResponseWrapped = {
      data: newProject,
      meta: {
        message: 'Project created successfully',
      },
    };

    return this.createMockResponse(response, 201);
  }

  public async v1ProjectsIdGet(
    requestParameters: ProjectsApiV1ProjectsIdGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoProjectResponseWrapped> {
    const projects = this.store.getProjects();
    const project = projects.find(p => p.id === requestParameters.id);

    if (!project) {
      return this.createMockError('Project not found', 404);
    }

    const response: DtoProjectResponseWrapped = {
      data: project,
    };

    return this.createMockResponse(response);
  }

  public async v1ProjectsSlugGet(
    requestParameters: ProjectsApiV1ProjectsSlugGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoProjectResponseWrapped> {
    const project = this.store.getProject(requestParameters.slug);

    if (!project) {
      return this.createMockError('Project not found', 404);
    }

    // Increment view count
    this.store.updateProject(requestParameters.slug, {
      viewCount: (project.viewCount || 0) + 1,
    });

    const response: DtoProjectResponseWrapped = {
      data: { ...project, viewCount: (project.viewCount || 0) + 1 },
    };

    return this.createMockResponse(response);
  }

  public async v1ProjectsIdPatch(
    requestParameters: ProjectsApiV1ProjectsIdPatchRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoProjectResponseWrapped> {
    const projects = this.store.getProjects();
    const project = projects.find(p => p.id === requestParameters.id);

    if (!project) {
      return this.createMockError('Project not found', 404);
    }

    const updatedProject = {
      ...project,
      ...requestParameters.request,
      updatedAt: this.getCurrentTimestamp(),
    };

    this.store.updateProject(project.slug!, updatedProject);

    const response: DtoProjectResponseWrapped = {
      data: updatedProject,
      meta: {
        message: 'Project updated successfully',
      },
    };

    return this.createMockResponse(response);
  }

  public async v1ProjectsIdDelete(
    requestParameters: ProjectsApiV1ProjectsIdDeleteRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    const projects = this.store.getProjects();
    const project = projects.find(p => p.id === requestParameters.id);

    if (!project) {
      return this.createMockError('Project not found', 404);
    }

    this.store.deleteProject(project.slug!);

    const response: DtoStandardResponse = {
      message: 'Project deleted successfully',
      status: 200,
    };

    return this.createMockResponse(response);
  }
}