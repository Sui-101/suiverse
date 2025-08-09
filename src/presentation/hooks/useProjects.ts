/**
 * Projects Hook
 * 
 * Hook for managing projects with real API integration
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import { projectsApi } from '@/src/infrastructure/api';
import { DtoProjectResponse } from '@/src/infrastructure/api/generated/models';
import { useDebounce } from './core/useDebounce';

export interface ProjectStats {
  totalProjects: number;
  totalContributors: number;
  totalStars: number;
  categories: string[];
}

export function useProjects() {
  const [projects, setProjects] = useState<DtoProjectResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 12;

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Fetch projects from API
  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Use search API if there's a search term, otherwise use regular API
      const response = debouncedSearchTerm 
        ? await projectsApi.v1ProjectsSearchGet({
            q: debouncedSearchTerm,
            page: currentPage,
            perPage: itemsPerPage,
          })
        : await projectsApi.v1ProjectsGet({
            page: currentPage,
            perPage: itemsPerPage,
            categoryId: selectedCategory !== 'All' ? parseInt(selectedCategory) : undefined,
            sort: 'updated_at', // Use available sort options
          });

      if (response.data?.data) {
        setProjects(response.data.data);
        const totalCount = response.data.meta?.total || 0;
        setTotalPages(Math.ceil(totalCount / itemsPerPage));
      }
    } catch (err: any) {
      console.error('Failed to fetch projects:', err);
      setError(err?.response?.data?.message || 'Failed to load projects');
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, debouncedSearchTerm, selectedCategory]);

  // Fetch projects when dependencies change
  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // Get featured projects (top 8 by stars)
  const featuredProjects = useMemo(() => {
    return [...projects]
      .sort((a, b) => (b.starCount || 0) - (a.starCount || 0))
      .slice(0, 8);
  }, [projects]);

  // Get other projects (remaining after featured)
  const otherProjects = useMemo(() => {
    const featuredIds = new Set(featuredProjects.map(p => p.id));
    return projects.filter(p => !featuredIds.has(p.id));
  }, [projects, featuredProjects]);

  // Extract unique categories
  const categories = useMemo(() => {
    const categorySet = new Set<string>();
    projects.forEach(project => {
      project.categories?.forEach(cat => {
        if (cat.name) categorySet.add(cat.name);
      });
    });
    return ['All', ...Array.from(categorySet)];
  }, [projects]);

  // Calculate stats
  const stats = useMemo((): ProjectStats => {
    const allProjects = [...projects];
    return {
      totalProjects: allProjects.length,
      totalContributors: allProjects.reduce((sum, p) => sum + (p.contributorCount || 0), 0),
      totalStars: allProjects.reduce((sum, p) => sum + (p.starCount || 0), 0),
      categories: categories.filter(c => c !== 'All'),
    };
  }, [projects, categories]);

  // Pagination functions
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Refresh function
  const refresh = useCallback(() => {
    fetchProjects();
  }, [fetchProjects]);

  return {
    featuredProjects,
    otherProjects,
    stats,
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    categories,
    currentPage,
    totalPages,
    goToPage,
    refresh,
    loading,
    error,
  };
}