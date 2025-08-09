/**
 * Article Provider
 * 
 * Context provider for article-related state and operations using clean architecture
 */

'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useCleanArticles, UseArticlesParams, UseArticlesResult } from '../hooks/useCleanArticles';

interface ArticleContextValue extends UseArticlesResult {
  // Additional context-specific methods can be added here
}

const ArticleContext = createContext<ArticleContextValue | null>(null);

interface ArticleProviderProps {
  children: ReactNode;
  defaultParams?: UseArticlesParams;
}

export function ArticleProvider({ 
  children, 
  defaultParams = { status: 'published', autoLoad: true }
}: ArticleProviderProps) {
  const articleState = useCleanArticles(defaultParams);

  return (
    <ArticleContext.Provider value={articleState}>
      {children}
    </ArticleContext.Provider>
  );
}

export function useArticleContext(): ArticleContextValue {
  const context = useContext(ArticleContext);
  
  if (!context) {
    throw new Error('useArticleContext must be used within an ArticleProvider');
  }
  
  return context;
}

// Convenience hooks for specific article operations
export function useArticleList() {
  const { articles, totalCount, isLoading, error, refresh, loadMore } = useArticleContext();
  return { articles, totalCount, isLoading, error, refresh, loadMore };
}

export function useArticleActions() {
  const { 
    createArticle, 
    updateArticle, 
    likeArticle, 
    unlikeArticle, 
    publishArticle 
  } = useArticleContext();
  
  return { 
    createArticle, 
    updateArticle, 
    likeArticle, 
    unlikeArticle, 
    publishArticle 
  };
}

// Main hook for article operations  
export function useArticles() {
  // Import the new API
  const { articlesApi } = require('@/src/infrastructure/api');
  
  const getArticleFeed = async (params: { idx: number; size: number }) => {
    try {
      const response = await articlesApi.getArticlesApiV1ArticlesGet(
        params.idx,
        params.size
      );
      return response.data;
    } catch (error) {
      console.error('Failed to fetch article feed:', error);
      throw error;
    }
  };
  
  const getArticleById = async (id: string) => {
    try {
      const response = await articlesApi.v1ArticlesIdGet({ id: Number(id) });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch article:', error);
      throw error;
    }
  };
  
  const searchArticles = async (query: string) => {
    try {
      // Search API not available in generated client, using list with keyword
      const response = await articlesApi.v1ArticlesGet({ 
        page: 1, 
        perPage: 50, 
        search: query 
      });
      return response;
    } catch (error) {
      console.error('Failed to search articles:', error);
      throw error;
    }
  };
  
  return { 
    getArticleFeed, 
    getArticleById, 
    searchArticles 
  };
}