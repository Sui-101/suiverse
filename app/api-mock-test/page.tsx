'use client';

import { useState, useEffect } from 'react';
import { articlesApi, projectsApi, categoriesApi, healthApi, topicGraphApi } from '@/src/infrastructure/api';
import { EnvironmentConfig } from '@/src/infrastructure/config/EnvironmentConfig';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function ApiMockTestPage() {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const envConfig = EnvironmentConfig.getInstance();

  const addResult = (name: string, data: any, error?: any) => {
    setResults(prev => [...prev, {
      name,
      timestamp: new Date().toISOString(),
      success: !error,
      data: error ? error.message : data,
      fullData: error ? error : data,
    }]);
  };

  const testHealthApi = async () => {
    setLoading(true);
    try {
      const result = await healthApi.healthReadyGet();
      addResult('Health Check', result.data);
    } catch (error) {
      addResult('Health Check', null, error);
    }
    setLoading(false);
  };

  const testArticlesApi = async () => {
    setLoading(true);
    try {
      const result = await articlesApi.v1ArticlesGet({ idx: 1, size: 5 });
      addResult('Articles List', {
        total: result.data.meta?.total,
        articles: result.data.data?.length,
        firstArticle: result.data.data?.[0]?.title,
      });
    } catch (error) {
      addResult('Articles List', null, error);
    }
    setLoading(false);
  };

  const testProjectsApi = async () => {
    setLoading(true);
    try {
      const result = await projectsApi.v1ProjectsGet({ idx: 1, size: 5 });
      addResult('Projects List', {
        total: result.data.meta?.total,
        projects: result.data.data?.length,
        firstProject: result.data.data?.[0]?.name,
      });
    } catch (error) {
      addResult('Projects List', null, error);
    }
    setLoading(false);
  };

  const testCategoriesApi = async () => {
    setLoading(true);
    try {
      const result = await categoriesApi.v1CategoriesGet({ idx: 1, size: 10 });
      addResult('Categories List', {
        total: result.data.meta?.total,
        categories: result.data.data?.length,
        firstCategory: result.data.data?.[0]?.name,
      });
    } catch (error) {
      addResult('Categories List', null, error);
    }
    setLoading(false);
  };

  const testTopicGraphApi = async () => {
    setLoading(true);
    try {
      const result = await topicGraphApi.v1TopicGraphGet({});
      addResult('Topic Graph', {
        nodes: result.data.data?.nodes?.length,
        edges: result.data.data?.edges?.length,
      });
    } catch (error) {
      addResult('Topic Graph', null, error);
    }
    setLoading(false);
  };

  const clearResults = () => {
    setResults([]);
  };

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">API Mock Test</h1>
      
      <Card className="p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Environment Information</h2>
        <div className="space-y-2">
          <p><strong>Environment:</strong> {envConfig.getEnvironment()}</p>
          <p><strong>Is Development:</strong> {envConfig.isDevelopment() ? 'Yes' : 'No'}</p>
          <p><strong>Using Mock Data:</strong> {envConfig.shouldUseMockData() ? 'Yes' : 'No'}</p>
          <p><strong>API URL:</strong> {envConfig.getApiUrl()}</p>
        </div>
      </Card>

      <div className="space-y-4 mb-8">
        <div className="flex flex-wrap gap-4">
          <Button onClick={testHealthApi} disabled={loading}>
            Test Health API
          </Button>
          <Button onClick={testArticlesApi} disabled={loading}>
            Test Articles API
          </Button>
          <Button onClick={testProjectsApi} disabled={loading}>
            Test Projects API
          </Button>
          <Button onClick={testCategoriesApi} disabled={loading}>
            Test Categories API
          </Button>
          <Button onClick={testTopicGraphApi} disabled={loading}>
            Test Topic Graph API
          </Button>
          <Button onClick={clearResults} variant="outline">
            Clear Results
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">Test Results</h2>
        {results.length === 0 ? (
          <Card className="p-6">
            <p className="text-gray-500">No test results yet. Click a button above to test an API.</p>
          </Card>
        ) : (
          results.map((result, index) => (
            <Card key={index} className={`p-6 ${result.success ? 'border-green-500' : 'border-red-500'}`}>
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold">{result.name}</h3>
                <span className={`px-2 py-1 rounded text-sm ${result.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {result.success ? 'Success' : 'Error'}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-2">{result.timestamp}</p>
              <pre className="bg-gray-100 p-4 rounded overflow-auto">
                {JSON.stringify(result.data, null, 2)}
              </pre>
              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-gray-600">View Full Response</summary>
                <pre className="bg-gray-100 p-4 rounded overflow-auto mt-2 text-xs">
                  {JSON.stringify(result.fullData, null, 2)}
                </pre>
              </details>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}