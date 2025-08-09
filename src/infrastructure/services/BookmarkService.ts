/**
 * Bookmark Service Implementation
 * 
 * Handles bookmark operations with the backend API
 */

import { IBookmarkService, BookmarkDto, CreateBookmarkDto, BookmarkToggleResponseDto, BookmarkStatusResponseDto, BookmarkListParamsDto } from '../../application/ports/output/IBookmarkService';
import { BookmarkContentType } from '../../domain/entities/Bookmark';
import { apiClient } from '../api/axios-instance';

export class BookmarkService implements IBookmarkService {
  constructor() {}

  public async getUserBookmarks(userId: string, params?: BookmarkListParamsDto): Promise<BookmarkDto[]> {
    try {
      // TODO: Implement when bookmark API is available in OpenAPI spec
      const response = await apiClient.get<{
        success: boolean;
        data: BookmarkDto[];
      }>('/bookmark/list', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.success) {
        throw new Error('Failed to fetch user bookmarks');
      }

      return response.data || [];
    } catch (error) {
      console.error('Error fetching user bookmarks:', error);
      // Return empty array as fallback
      return [];
    }
  }

  public async createBookmark(userId: string, request: CreateBookmarkDto): Promise<BookmarkDto> {
    try {
      // Validate before sending
      const validation = this.validateBookmarkData(request);
      if (!validation.isValid) {
        throw new Error(`Invalid bookmark data: ${validation.errors.join(', ')}`);
      }

      // TODO: Implement when bookmark API is available in OpenAPI spec
      const response = await apiClient.post<{
        success: boolean;
        data: BookmarkDto;
      }>('/bookmark', request);

      if (!response.success) {
        throw new Error('Failed to create bookmark');
      }

      return response.data;
    } catch (error) {
      throw new Error(`Bookmark creation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async toggleBookmark(userId: string, request: CreateBookmarkDto): Promise<BookmarkToggleResponseDto> {
    try {
      // Validate before sending
      const validation = this.validateBookmarkData(request);
      if (!validation.isValid) {
        throw new Error(`Invalid bookmark data: ${validation.errors.join(', ')}`);
      }

      // TODO: Implement when bookmark API is available in OpenAPI spec
      const response = await apiClient.post<{
        success: boolean;
        data: BookmarkToggleResponseDto;
      }>('/bookmark/toggle', request);

      if (!response.success) {
        throw new Error('Failed to toggle bookmark');
      }

      return response.data;
    } catch (error) {
      throw new Error(`Bookmark toggle failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async removeBookmark(userId: string, contentType: BookmarkContentType, contentId: number): Promise<void> {
    try {
      // TODO: Implement when bookmark API is available in OpenAPI spec
      const response = await apiClient.delete<{
        success: boolean;
      }>(`/bookmark/${contentType}/${contentId}`);

      if (!response.success) {
        throw new Error('Failed to remove bookmark');
      }
    } catch (error) {
      throw new Error(`Bookmark removal failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async checkBookmarkStatus(userId: string, contentType: BookmarkContentType, contentId: number): Promise<BookmarkStatusResponseDto> {
    try {
      // TODO: Implement when bookmark API is available in OpenAPI spec
      const response = await apiClient.get<{
        success: boolean;
        data: BookmarkStatusResponseDto;
      }>(`/bookmark/check/${contentType}/${contentId}`);

      if (!response.success) {
        // Return false as default if check fails
        return { bookmarked: false };
      }

      return response.data;
    } catch (error) {
      console.error('Error checking bookmark status:', error);
      // Return false as fallback
      return { bookmarked: false };
    }
  }

  public validateBookmarkData(data: CreateBookmarkDto): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.content_type) {
      errors.push('Content type is required');
    } else if (!['article', 'project', 'user'].includes(data.content_type)) {
      errors.push('Content type must be article, project, or user');
    }

    if (!data.content_id) {
      errors.push('Content ID is required');
    } else if (!Number.isInteger(data.content_id) || data.content_id <= 0) {
      errors.push('Content ID must be a positive integer');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}