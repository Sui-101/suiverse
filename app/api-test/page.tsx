/**
 * API Test Page
 * 
 * Simple test page to verify the new API client integration
 * This page should be removed in production
 */

'use client';

import { useState } from 'react';
import { healthApi, articlesApi, projectsApi, usersApi } from '@/src/infrastructure/api';
import { Button } from '@/components/ui/button';

export default function APITestPage() {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const addResult = (name: string, result: any) => {
    setResults(prev => [...prev, {
      name,
      timestamp: new Date().toISOString(),
      success: result.success,
      data: result.success ? result.data : result.error,
    }]);
  };

  const testHealthCheck = async () => {
    setLoading(true);
    try {
      const result = await healthApi.healthReadyGet();
      addResult('Health Check', result);
    } catch (error) {
      addResult('Health Check', { success: false, error: error instanceof Error ? error.message : 'Unknown error' });
    } finally {
      setLoading(false);
    }
  };

  const testArticlesList = async () => {
    setLoading(true);
    try {
      const result = await articlesApi.v1ArticlesGet({ page: 1, perPage: 5 });
      addResult('Articles List', result);
    } catch (error) {
      addResult('Articles List', { success: false, error: error instanceof Error ? error.message : 'Unknown error' });
    } finally {
      setLoading(false);
    }
  };

  const testProjectsList = async () => {
    setLoading(true);
    try {
      const result = await projectsApi.v1ProjectsGet({ page: 1, perPage: 5 });
      addResult('Projects List', result);
    } catch (error) {
      addResult('Projects List', { success: false, error: error instanceof Error ? error.message : 'Unknown error' });
    } finally {
      setLoading(false);
    }
  };

  const testUsersList = async () => {
    setLoading(true);
    try {
      const result = await usersApi.v1UsersMeGet();
      addResult('Current User', result);
    } catch (error) {
      addResult('Current User', { success: false, error: error instanceof Error ? error.message : 'Unknown error' });
    } finally {
      setLoading(false);
    }
  };

  const testLeaderboard = async () => {
    setLoading(true);
    try {
      // TODO: Leaderboard API not available in generated client
      const result = { data: { message: 'Leaderboard API not implemented' } };
      addResult('Leaderboard', result);
    } catch (error) {
      addResult('Leaderboard', { success: false, error: error instanceof Error ? error.message : 'Unknown error' });
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setResults([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-cyan-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20">
          <h1 className="text-3xl font-bold text-white mb-2">API Client Test Page</h1>
          <p className="text-gray-300 mb-8">Test the new SuiVerse API client integration</p>

          {/* Test Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <Button
              onClick={testHealthCheck}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              🏥 Test Health Check
            </Button>
            
            <Button
              onClick={testArticlesList}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              📄 Test Articles List
            </Button>
            
            <Button
              onClick={testProjectsList}
              disabled={loading}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              🚀 Test Projects List
            </Button>
            
            <Button
              onClick={testUsersList}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              👥 Test Users List
            </Button>
            
            <Button
              onClick={testLeaderboard}
              disabled={loading}
              className="bg-yellow-600 hover:bg-yellow-700 text-white"
            >
              🏆 Test Leaderboard
            </Button>
            
            <Button
              onClick={clearResults}
              disabled={loading}
              variant="outline"
              className="border-white/30 text-white hover:bg-white/10"
            >
              🗑️ Clear Results
            </Button>
          </div>

          {/* Loading Indicator */}
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
              <span className="ml-3 text-white">Testing API...</span>
            </div>
          )}

          {/* Results */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white">Test Results</h2>
            
            {results.length === 0 ? (
              <p className="text-gray-400">No tests run yet. Click a test button above to start.</p>
            ) : (
              <div className="space-y-3">
                {results.map((result, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${
                      result.success 
                        ? 'bg-green-900/30 border-green-500/50' 
                        : 'bg-red-900/30 border-red-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-white">{result.name}</h3>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm ${
                          result.success ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {result.success ? '✅ Success' : '❌ Failed'}
                        </span>
                        <span className="text-xs text-gray-400">
                          {new Date(result.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="bg-black/30 rounded-md p-3 overflow-auto max-h-64">
                      <pre className="text-sm text-gray-300 whitespace-pre-wrap">
                        {JSON.stringify(result.data, null, 2)}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Health Status Display */}
          {results.find(r => r.name === 'Health Check' && r.success) && (
            <div className="mt-8 p-4 bg-green-900/30 border border-green-500/50 rounded-lg">
              <h3 className="font-semibold text-white mb-2">🟢 Backend Server Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-gray-400">Version:</span>
                  <span className="text-white ml-2">{results.find(r => r.name === 'Health Check')?.data?.version}</span>
                </div>
                <div>
                  <span className="text-gray-400">Database:</span>
                  <span className="text-green-400 ml-2">
                    {results.find(r => r.name === 'Health Check')?.data?.services?.database?.status}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Redis:</span>
                  <span className="text-green-400 ml-2">
                    {results.find(r => r.name === 'Health Check')?.data?.services?.redis?.status}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* API Client Status */}
          <div className="mt-8 p-4 bg-blue-900/30 border border-blue-500/50 rounded-lg">
            <h3 className="font-semibold text-white mb-2">API Client Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-400">Base URL:</span>
                <span className="text-white ml-2">{process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}</span>
              </div>
              <div>
                <span className="text-gray-400">Auth Token:</span>
                <span className="text-white ml-2">
                  {typeof window !== 'undefined' && localStorage.getItem('access_token') ? '🔒 Set' : '🔓 Not Set'}
                </span>
              </div>
            </div>
            
            <div className="mt-3 text-xs text-gray-400">
              <p>💡 Tip: The health check endpoint should work without authentication.</p>
              <p>🔐 For protected endpoints, you&apos;ll need to log in first.</p>
            </div>
          </div>

          {/* Documentation Links */}
          <div className="mt-8 p-4 bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold text-white mb-2">Documentation</h3>
            <div className="text-sm text-gray-300 space-y-1">
              <p>📋 API Documentation: Check the backend server docs for complete API reference</p>
              <p>🔧 API Client: <code className="bg-black/30 px-1 rounded">lib/api-client.ts</code></p>
              <p>🎣 Hooks: <code className="bg-black/30 px-1 rounded">hooks/useUserPreferences.ts</code>, <code className="bg-black/30 px-1 rounded">hooks/useBookmarks.ts</code></p>
              <p>🧩 Components: <code className="bg-black/30 px-1 rounded">components/bookmarks/</code>, <code className="bg-black/30 px-1 rounded">components/preferences/</code></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}