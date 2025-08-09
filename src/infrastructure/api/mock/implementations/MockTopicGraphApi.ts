/**
 * Mock implementation of TopicGraphApi
 */

import { AxiosPromise, AxiosRequestConfig } from 'axios';
import {
  TopicGraphApi,
  TopicGraphApiInterface,
  TopicGraphApiV1TopicGraphGetRequest,
  TopicGraphApiV1TopicGraphCategoryIdConnectionsGetRequest,
  TopicGraphApiV1TopicGraphCategoryIdSubgraphGetRequest,
  TopicGraphApiV1TopicGraphSearchGetRequest,
} from '../../generated';
import {
  DtoTopicGraphResponseWrapped,
  DtoTopicGraphStatsResponseWrapped,
  DtoCategoryConnectionsResponseWrapped,
  DtoTopicSearchResponseWrapped,
} from '../../generated/models';
import { MockApiBase } from '../base/MockApiBase';
import { MockDataStore } from '../store/MockDataStore';

export class MockTopicGraphApi extends MockApiBase implements TopicGraphApiInterface {
  private store: MockDataStore;

  constructor() {
    super();
    this.store = MockDataStore.getInstance();
  }

  public async v1TopicGraphGet(
    request?: TopicGraphApiV1TopicGraphGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoTopicGraphResponseWrapped> {
    const graphData = this.store.getTopicGraphData();
    
    // Apply filters if provided
    let filteredData = graphData;
    
    if (request?.minWeight) {
      filteredData = {
        ...graphData,
        edges: graphData.edges?.filter(edge => 
          (edge.value || 0) >= request.minWeight!
        ),
      };
    }
    
    if (request?.maxNodes && graphData.nodes) {
      filteredData = {
        ...filteredData,
        nodes: graphData.nodes.slice(0, request.maxNodes),
      };
    }

    const response: DtoTopicGraphResponseWrapped = {
      data: filteredData,
      meta: {
        message: 'Topic graph retrieved successfully',
      },
    };

    return this.createMockResponse(response);
  }

  public async v1TopicGraphStatsGet(
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoTopicGraphStatsResponseWrapped> {
    const stats = this.store.getTopicGraphStats();

    const response: DtoTopicGraphStatsResponseWrapped = {
      data: stats,
      meta: {
        message: 'Topic graph stats retrieved successfully',
      },
    };

    return this.createMockResponse(response);
  }

  public async v1TopicGraphCategoryIdConnectionsGet(
    requestParameters: TopicGraphApiV1TopicGraphCategoryIdConnectionsGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoCategoryConnectionsResponseWrapped> {
    const category = this.store.getCategory(requestParameters.id);
    
    if (!category) {
      return this.createMockError('Category not found', 404);
    }

    // Mock connections for the category
    const connections = [
      {
        targetCategoryId: requestParameters.id === 1 ? 3 : 1,
        weight: 0.8,
        sharedArticles: 5,
        sharedProjects: 2,
      },
      {
        targetCategoryId: requestParameters.id === 1 ? 4 : 2,
        weight: 0.6,
        sharedArticles: 3,
        sharedProjects: 1,
      },
    ];

    const response: DtoCategoryConnectionsResponseWrapped = {
      data: {
        categoryId: requestParameters.id,
        connections,
        totalConnections: connections.length,
      },
    };

    return this.createMockResponse(response);
  }

  public async v1TopicGraphCategoryIdSubgraphGet(
    requestParameters: TopicGraphApiV1TopicGraphCategoryIdSubgraphGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoTopicGraphResponseWrapped> {
    const category = this.store.getCategory(requestParameters.id);
    
    if (!category) {
      return this.createMockError('Category not found', 404);
    }

    const depth = requestParameters.depth || 1;
    const graphData = this.store.getTopicGraphData();
    
    // Filter nodes and edges based on the category and depth
    // For mock, we'll just return a subset
    const relevantNodeIds = new Set([requestParameters.id.toString()]);
    
    if (depth >= 1) {
      // Add directly connected nodes
      graphData.edges?.forEach(edge => {
        if (edge.source === requestParameters.id.toString()) {
          relevantNodeIds.add(edge.target!);
        } else if (edge.target === requestParameters.id.toString()) {
          relevantNodeIds.add(edge.source!);
        }
      });
    }

    const filteredNodes = graphData.nodes?.filter(node => 
      relevantNodeIds.has(node.id!)
    );
    
    const filteredEdges = graphData.edges?.filter(edge =>
      relevantNodeIds.has(edge.source!) && relevantNodeIds.has(edge.target!)
    );

    const response: DtoTopicGraphResponseWrapped = {
      data: {
        nodes: filteredNodes,
        edges: filteredEdges,
        metadata: {
          totalNodes: filteredNodes?.length || 0,
          totalEdges: filteredEdges?.length || 0,
          centerNodeId: requestParameters.id.toString(),
          depth,
        },
      },
    };

    return this.createMockResponse(response);
  }

  public async v1TopicGraphSearchGet(
    requestParameters: TopicGraphApiV1TopicGraphSearchGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoTopicSearchResponseWrapped> {
    const categories = this.store.getCategories();
    const searchLower = requestParameters.q.toLowerCase();
    
    const results = categories
      .filter(cat =>
        cat.name?.toLowerCase().includes(searchLower) ||
        cat.description?.toLowerCase().includes(searchLower)
      )
      .slice(0, requestParameters.limit || 10)
      .map(cat => ({
        id: cat.id!,
        name: cat.name!,
        description: cat.description,
        articleCount: cat.articleCount,
        projectCount: cat.projectCount,
        relevanceScore: 1.0, // Mock relevance score
      }));

    const response: DtoTopicSearchResponseWrapped = {
      data: {
        results,
        total: results.length,
        query: requestParameters.q,
      },
    };

    return this.createMockResponse(response);
  }
}