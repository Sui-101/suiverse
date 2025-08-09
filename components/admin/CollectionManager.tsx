'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Plus, Edit, Trash2, Eye, Search, Filter,
  ChevronLeft, ChevronRight, RefreshCw, Lock, Globe,
  MoreVertical, Users, Calendar, FileText, Star,
  Hash, Palette, Type, Image as ImageIcon, Tag,
  Activity, TrendingUp, User, Clock, Share2,
  Folder, CheckCircle, X, Pin, ArrowUpDown
} from 'lucide-react';
import { useToast } from '@/src/presentation/contexts/ToastContext';
import { collectionsApi } from '@/src/infrastructure/api/client';
import ImageUpload from '@/components/ImageUpload';
import type { 
  DtoCollectionResponse,
  DtoCreateCollectionRequest,
  DtoUpdateCollectionRequest,
  DtoCreateCollectionRequestContentTypeEnum,
  DtoCreateCollectionRequestTypeEnum,
  DtoAddItemToCollectionRequest,
  DtoAddItemToCollectionRequestContentTypeEnum,
  DtoCollectionItemResponse,
  DtoUpdateCollectionItemRequest,
  DtoReorderCollectionItemsRequest
} from '@/src/infrastructure/api/generated/models';
import { articlesApi, projectsApi } from '@/src/infrastructure/api/client';
import type { DtoArticleResponse, DtoProjectResponse } from '@/src/infrastructure/api/generated/models';

// Type definitions
interface CollectionFormData {
  name: string;
  description: string;
  color: string;
  icon: string;
  content_type: DtoCreateCollectionRequestContentTypeEnum;
  type: DtoCreateCollectionRequestTypeEnum;
  is_public: boolean;
  cover_image_id?: number;
  cover_image_file?: File | null;
  cover_image_preview?: string | null;
  tags?: string;
}

// Constants
const ITEMS_PER_PAGE = 10;
const DEFAULT_FORM_DATA: CollectionFormData = {
  name: '',
  description: '',
  color: '#3B82F6',
  icon: '📚',
  content_type: 'mixed' as DtoCreateCollectionRequestContentTypeEnum,
  type: 'user' as DtoCreateCollectionRequestTypeEnum,
  is_public: true,
  cover_image_id: undefined,
  cover_image_file: null,
  cover_image_preview: null,
  tags: ''
};

const CONTENT_TYPE_OPTIONS = [
  { value: 'article', label: 'Articles Only', icon: FileText },
  { value: 'project', label: 'Projects Only', icon: Folder },
  { value: 'mixed', label: 'Mixed Content', icon: BookOpen }
];

const COLLECTION_TYPE_OPTIONS = [
  { value: 'user', label: 'User Collection', icon: User },
  { value: 'admin', label: 'Admin Collection', icon: Star }
];

const DEFAULT_ICONS = ['📚', '🎯', '🚀', '💡', '🔥', '⭐', '🏆', '🎨', '🔧', '📝'];
const DEFAULT_COLORS = [
  '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6',
  '#EC4899', '#6366F1', '#14B8A6', '#F97316', '#84CC16'
];

export default function CollectionManager() {
  // State management
  const [collections, setCollections] = useState<DtoCollectionResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filters, setFilters] = useState<{
    is_public?: boolean;
    is_featured?: boolean;
    content_type?: string;
  }>({});
  const [selectedCollections, setSelectedCollections] = useState<Set<number>>(new Set());
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [editingCollection, setEditingCollection] = useState<DtoCollectionResponse | null>(null);
  const [formData, setFormData] = useState<CollectionFormData>(DEFAULT_FORM_DATA);
  
  // Item management state
  const [showItemsModal, setShowItemsModal] = useState<boolean>(false);
  const [managingCollection, setManagingCollection] = useState<DtoCollectionResponse | null>(null);
  const [collectionItems, setCollectionItems] = useState<DtoCollectionItemResponse[]>([]);
  const [availableArticles, setAvailableArticles] = useState<DtoArticleResponse[]>([]);
  const [availableProjects, setAvailableProjects] = useState<DtoProjectResponse[]>([]);
  const [itemSearchQuery, setItemSearchQuery] = useState<string>('');
  const [itemContentType, setItemContentType] = useState<DtoAddItemToCollectionRequestContentTypeEnum>('article');
  const [loadingItems, setLoadingItems] = useState<boolean>(false);
  const [draggedItem, setDraggedItem] = useState<DtoCollectionItemResponse | null>(null);
  const [reorderMode, setReorderMode] = useState<boolean>(false);
  
  const { showSuccess, showError } = useToast();

  // Fetch collections with proper error handling
  const fetchCollections = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const response = await collectionsApi.v1CollectionsGet({
        page: currentPage,
        perPage: ITEMS_PER_PAGE
      });

      if (response.data?.data) {
        setCollections(response.data.data);
        setTotalItems(response.data.meta?.total ?? 0);
        setTotalPages(response.data.meta?.total_pages ?? 1);
      }
    } catch (error) {
      console.error('Failed to fetch collections:', error);
      showError('Failed to load collections');
    } finally {
      setLoading(false);
    }
  }, [currentPage, showError]);

  // Effect for fetching collections
  useEffect(() => {
    void fetchCollections();
  }, [fetchCollections]);

  // Create collection with type-safe request
  const handleCreate = useCallback(async (): Promise<void> => {
    const trimmedName = formData.name.trim();
    
    if (!trimmedName) {
      showError('Collection name is required');
      return;
    }

    try {
      const request: DtoCreateCollectionRequest = {
        name: trimmedName,
        description: formData.description || undefined,
        color: formData.color || undefined,
        icon: formData.icon || undefined,
        content_type: formData.content_type,
        type: formData.type,
        is_public: formData.is_public,
        cover_image_id: formData.cover_image_id
      };

      await collectionsApi.v1CollectionsPost({ request });
      
      showSuccess('Collection created successfully');
      resetForm();
      setShowEditModal(false);
      await fetchCollections();
    } catch (error) {
      console.error('Failed to create collection:', error);
      showError('Failed to create collection');
    }
  }, [formData, showSuccess, showError, fetchCollections]);

  // Update collection with type-safe request
  const handleUpdate = useCallback(async (): Promise<void> => {
    if (!editingCollection?.id) return;
    
    const trimmedName = formData.name.trim();
    if (!trimmedName) {
      showError('Collection name is required');
      return;
    }

    try {
      const request: DtoUpdateCollectionRequest = {
        name: trimmedName,
        description: formData.description || undefined,
        color: formData.color || undefined,
        icon: formData.icon || undefined,
        is_public: formData.is_public,
        cover_image_id: formData.cover_image_id,
        tags: formData.tags || undefined
      };

      await collectionsApi.v1CollectionsIdPut({
        id: editingCollection.id,
        request
      });
      
      showSuccess('Collection updated successfully');
      resetForm();
      setShowEditModal(false);
      await fetchCollections();
    } catch (error) {
      console.error('Failed to update collection:', error);
      showError('Failed to update collection');
    }
  }, [editingCollection, formData, showSuccess, showError, fetchCollections]);

  // Delete collection with confirmation
  const handleDelete = useCallback(async (id: number): Promise<void> => {
    const confirmed = window.confirm('Are you sure you want to delete this collection?');
    if (!confirmed) return;
    
    try {
      await collectionsApi.v1CollectionsIdDelete({ id });
      showSuccess('Collection deleted successfully');
      await fetchCollections();
    } catch (error) {
      console.error('Failed to delete collection:', error);
      showError('Failed to delete collection');
    }
  }, [showSuccess, showError, fetchCollections]);

  // Toggle featured status
  const handleToggleFeatured = useCallback(async (id: number, is_featured: boolean): Promise<void> => {
    try {
      // This would require a specific API endpoint for toggling featured status
      showError('Feature toggle not available in current API');
    } catch (error) {
      console.error('Failed to toggle featured status:', error);
      showError('Failed to toggle featured status');
    }
  }, [showError]);

  // Reset form to initial state
  const resetForm = useCallback((): void => {
    setFormData(DEFAULT_FORM_DATA);
    setEditingCollection(null);
  }, []);

  // Toggle collection selection
  const toggleSelection = useCallback((id: number): void => {
    setSelectedCollections(prev => {
      const newSelection = new Set(prev);
      if (newSelection.has(id)) {
        newSelection.delete(id);
      } else {
        newSelection.add(id);
      }
      return newSelection;
    });
  }, []);

  // Select/deselect all collections
  const selectAll = useCallback((): void => {
    setSelectedCollections(prev => 
      prev.size === collections.length 
        ? new Set() 
        : new Set(collections.map(c => c.id).filter((id): id is number => id !== undefined))
    );
  }, [collections]);

  // Filter collections based on search query
  const filteredCollections = useMemo(() => {
    let filtered = collections;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(collection => 
        collection.name?.toLowerCase().includes(query) ||
        collection.description?.toLowerCase().includes(query)
      );
    }
    
    if (filters.is_public !== undefined) {
      filtered = filtered.filter(c => c.is_public === filters.is_public);
    }
    
    if (filters.is_featured !== undefined) {
      filtered = filtered.filter(c => c.is_featured === filters.is_featured);
    }
    
    if (filters.content_type) {
      filtered = filtered.filter(c => c.content_type === filters.content_type);
    }
    
    return filtered;
  }, [collections, searchQuery, filters]);

  // Handle edit button click
  const handleEditClick = useCallback((collection: DtoCollectionResponse): void => {
    setEditingCollection(collection);
    
    // Get cover image URL if available
    let coverImageUrl: string | null = null;
    if (collection.cover_image) {
      if (typeof collection.cover_image === 'object' && 'url' in collection.cover_image) {
        coverImageUrl = collection.cover_image.url || null;
      }
    }
    
    setFormData({
      name: collection.name ?? '',
      description: collection.description ?? '',
      color: collection.color ?? '#3B82F6',
      icon: collection.icon ?? '📚',
      content_type: (collection.content_type as DtoCreateCollectionRequestContentTypeEnum) ?? 'mixed',
      type: (collection.type as DtoCreateCollectionRequestTypeEnum) ?? 'user',
      is_public: collection.is_public ?? true,
      cover_image_id: undefined,
      cover_image_file: null,
      cover_image_preview: coverImageUrl,
      tags: ''
    });
    setShowEditModal(true);
  }, []);

  // Format date safely
  const formatDate = useCallback((dateString?: string): string => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return 'Invalid date';
    }
  }, []);

  // Get visibility icon
  const getVisibilityIcon = (is_public?: boolean) => {
    return is_public ? <Globe className="w-3 h-3 text-green-400" /> : <Lock className="w-3 h-3 text-gray-400" />;
  };

  // Handle cover image change from ImageUpload component
  const handleCoverImageChange = useCallback((file: File | null, preview: string | null, id?: string | null) => {
    setFormData(prev => ({
      ...prev,
      cover_image_file: file,
      cover_image_preview: preview,
      cover_image_id: id ? parseInt(id) : undefined
    }));
  }, []);

  // Fetch collection items
  const fetchCollectionItems = useCallback(async (collectionId: number): Promise<void> => {
    setLoadingItems(true);
    try {
      const response = await collectionsApi.v1CollectionsIdItemsGet({
        id: collectionId,
        page: 1,
        perPage: 100
      });
      
      if (response.data?.data) {
        console.log('Collection items fetched:', response.data.data);
        setCollectionItems(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch collection items:', error);
      showError('Failed to load collection items');
    } finally {
      setLoadingItems(false);
    }
  }, [showError]);

  // Fetch available content to add
  const fetchAvailableContent = useCallback(async (): Promise<void> => {
    try {
      const [articlesRes, projectsRes] = await Promise.all([
        articlesApi.v1ArticlesGet({ page: 1, perPage: 100 }),
        projectsApi.v1ProjectsGet({ page: 1, perPage: 100 })
      ]);
      
      if (articlesRes.data?.data) {
        setAvailableArticles(articlesRes.data.data);
      }
      if (projectsRes.data?.data) {
        setAvailableProjects(projectsRes.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch available content:', error);
    }
  }, []);

  // Add item to collection
  const handleAddItem = useCallback(async (contentId: number, contentType: DtoAddItemToCollectionRequestContentTypeEnum, notes?: string): Promise<void> => {
    if (!managingCollection?.id) return;
    
    try {
      const request: DtoAddItemToCollectionRequest = {
        content_id: contentId,
        content_type: contentType,
        notes: notes,
        priority: 0
      };
      
      await collectionsApi.v1CollectionsIdItemsPost({
        id: managingCollection.id,
        request
      });
      
      showSuccess('Item added to collection successfully');
      await fetchCollectionItems(managingCollection.id);
    } catch (error) {
      console.error('Failed to add item to collection:', error);
      showError('Failed to add item to collection');
    }
  }, [managingCollection, showSuccess, showError, fetchCollectionItems]);

  // Remove item from collection
  const handleRemoveItem = useCallback(async (itemId: number): Promise<void> => {
    if (!managingCollection?.id) return;
    
    const confirmed = window.confirm('Are you sure you want to remove this item from the collection?');
    if (!confirmed) return;
    
    try {
      await collectionsApi.v1CollectionsIdItemsItemIdDelete({
        id: managingCollection.id,
        itemId
      });
      
      showSuccess('Item removed from collection successfully');
      await fetchCollectionItems(managingCollection.id);
    } catch (error) {
      console.error('Failed to remove item from collection:', error);
      showError('Failed to remove item from collection');
    }
  }, [managingCollection, showSuccess, showError, fetchCollectionItems]);

  // Toggle pin status for an item
  const handleTogglePin = useCallback(async (item: DtoCollectionItemResponse): Promise<void> => {
    if (!managingCollection?.id || !item.id) return;
    
    try {
      const request: DtoUpdateCollectionItemRequest = {
        is_pinned: !item.is_pinned,
        is_starred: item.is_starred,
        notes: item.notes
      };
      
      await collectionsApi.v1CollectionsIdItemsItemIdPatch({
        id: managingCollection.id,
        itemId: item.id,
        request
      });
      
      showSuccess(`Item ${item.is_pinned ? 'unpinned' : 'pinned'} successfully`);
      await fetchCollectionItems(managingCollection.id);
    } catch (error) {
      console.error('Failed to toggle pin status:', error);
      showError('Failed to update item');
    }
  }, [managingCollection, showSuccess, showError, fetchCollectionItems]);

  // Toggle star status for an item
  const handleToggleStar = useCallback(async (item: DtoCollectionItemResponse): Promise<void> => {
    if (!managingCollection?.id || !item.id) return;
    
    try {
      const request: DtoUpdateCollectionItemRequest = {
        is_pinned: item.is_pinned,
        is_starred: !item.is_starred,
        notes: item.notes
      };
      
      await collectionsApi.v1CollectionsIdItemsItemIdPatch({
        id: managingCollection.id,
        itemId: item.id,
        request
      });
      
      showSuccess(`Item ${item.is_starred ? 'unstarred' : 'starred'} successfully`);
      await fetchCollectionItems(managingCollection.id);
    } catch (error) {
      console.error('Failed to toggle star status:', error);
      showError('Failed to update item');
    }
  }, [managingCollection, showSuccess, showError, fetchCollectionItems]);

  // Handle drag and drop reordering
  const handleDragStart = useCallback((e: React.DragEvent, item: DtoCollectionItemResponse) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = 'move';
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent, targetItem: DtoCollectionItemResponse) => {
    e.preventDefault();
    
    if (!draggedItem || !managingCollection?.id || draggedItem.id === targetItem.id) {
      setDraggedItem(null);
      return;
    }

    // Calculate new order
    const draggedIndex = collectionItems.findIndex(item => item.id === draggedItem.id);
    const targetIndex = collectionItems.findIndex(item => item.id === targetItem.id);
    
    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedItem(null);
      return;
    }

    // Reorder items locally for immediate feedback
    const newItems = [...collectionItems];
    const [removed] = newItems.splice(draggedIndex, 1);
    newItems.splice(targetIndex, 0, removed);
    setCollectionItems(newItems);

    // Prepare reorder request
    const itemOrders: { [key: string]: number } = {};
    newItems.forEach((item, index) => {
      if (item.id) {
        itemOrders[item.id.toString()] = index;
      }
    });

    try {
      const request: DtoReorderCollectionItemsRequest = {
        item_orders: itemOrders
      };
      
      await collectionsApi.v1CollectionsIdItemsReorderPost({
        id: managingCollection.id,
        request
      });
      
      showSuccess('Items reordered successfully');
      await fetchCollectionItems(managingCollection.id);
    } catch (error) {
      console.error('Failed to reorder items:', error);
      showError('Failed to reorder items');
      // Reload original order on error
      await fetchCollectionItems(managingCollection.id);
    } finally {
      setDraggedItem(null);
    }
  }, [draggedItem, managingCollection, collectionItems, showSuccess, showError, fetchCollectionItems]);

  // Open items management modal
  const handleManageItems = useCallback((collection: DtoCollectionResponse): void => {
    setManagingCollection(collection);
    setShowItemsModal(true);
    if (collection.id) {
      void fetchCollectionItems(collection.id);
      void fetchAvailableContent();
    }
  }, [fetchCollectionItems, fetchAvailableContent]);

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <BookOpen className="w-7 h-7 text-pink-400" />
              Collection Management
            </h2>
            <p className="text-gray-400 mt-1">Manage and organize content collections</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowEditModal(true);
              }}
              className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-600 text-white rounded-lg hover:from-pink-600 hover:to-rose-700 transition-all flex items-center gap-2"
              aria-label="Create new collection"
            >
              <Plus className="w-4 h-4" />
              New Collection
            </button>
            <button
              type="button"
              onClick={() => void fetchCollections()}
              className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              aria-label="Refresh collections"
            >
              <RefreshCw className="w-4 h-4 text-gray-300" />
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-700/50 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Total</span>
              <BookOpen className="w-4 h-4 text-pink-400" />
            </div>
            <p className="text-2xl font-bold text-white mt-1">{totalItems}</p>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Public</span>
              <Globe className="w-4 h-4 text-green-400" />
            </div>
            <p className="text-2xl font-bold text-white mt-1">
              {collections.filter(c => c.is_public).length}
            </p>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Featured</span>
              <Star className="w-4 h-4 text-yellow-400" />
            </div>
            <p className="text-2xl font-bold text-white mt-1">
              {collections.filter(c => c.is_featured).length}
            </p>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Complete</span>
              <CheckCircle className="w-4 h-4 text-blue-400" />
            </div>
            <p className="text-2xl font-bold text-white mt-1">
              {collections.filter(c => c.is_complete).length}
            </p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search collections..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
              aria-label="Search collections"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFilters(prev => !prev)}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
              showFilters ? 'bg-pink-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
            aria-label="Toggle filters"
            aria-expanded={showFilters}
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 p-4 bg-gray-700/50 rounded-lg">
                <select
                  value={filters.is_public === undefined ? '' : filters.is_public.toString()}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    is_public: e.target.value === '' ? undefined : e.target.value === 'true'
                  }))}
                  className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
                  aria-label="Filter by visibility"
                >
                  <option value="">All Visibility</option>
                  <option value="true">Public Only</option>
                  <option value="false">Private Only</option>
                </select>

                <select
                  value={filters.is_featured === undefined ? '' : filters.is_featured.toString()}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    is_featured: e.target.value === '' ? undefined : e.target.value === 'true'
                  }))}
                  className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
                  aria-label="Filter by featured status"
                >
                  <option value="">All Collections</option>
                  <option value="true">Featured Only</option>
                  <option value="false">Not Featured</option>
                </select>

                <select
                  value={filters.content_type ?? ''}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    content_type: e.target.value || undefined
                  }))}
                  className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
                  aria-label="Filter by content type"
                >
                  <option value="">All Content Types</option>
                  <option value="article">Articles</option>
                  <option value="project">Projects</option>
                  <option value="mixed">Mixed</option>
                </select>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bulk Actions */}
      {selectedCollections.size > 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 flex items-center justify-between">
          <span className="text-yellow-400">
            {selectedCollections.size} collection(s) selected
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCollections(new Set())}
              className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm transition-colors"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Collections Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <RefreshCw className="w-6 h-6 text-pink-400 animate-spin" />
          </div>
        ) : filteredCollections.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-400">
            {searchQuery ? 'No collections match your search' : 'No collections found'}
          </div>
        ) : (
          filteredCollections.map((collection) => (
            <motion.div
              key={collection.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 hover:border-pink-500/50 transition-all relative"
            >
              {/* Cover Image or Placeholder - Always same height */}
              <div className="h-32 relative overflow-hidden rounded-t-xl">
                {collection.cover_image && typeof collection.cover_image === 'object' && 'url' in collection.cover_image && collection.cover_image.url ? (
                  <>
                    <img 
                      src={collection.cover_image.url}
                      alt={`Cover for ${collection.name}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent" />
                  </>
                ) : (
                  <div 
                    className="w-full h-full flex items-center justify-center bg-gradient-to-br"
                    style={{ 
                      background: `linear-gradient(135deg, ${collection.color || '#3B82F6'} 0%, ${collection.color || '#3B82F6'}88 100%)`
                    }}
                  >
                    <span className="text-5xl opacity-30">
                      {collection.icon || '📚'}
                    </span>
                  </div>
                )}
              </div>
              
              {/* Collection Content */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl">{collection.icon || '📚'}</span>
                      <h3 className="text-white font-semibold text-lg line-clamp-1">
                        {collection.name}
                      </h3>
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                      {getVisibilityIcon(collection.is_public)}
                      {collection.is_featured && (
                        <span title="Featured">
                          <Star className="w-3 h-3 text-yellow-400" />
                        </span>
                      )}
                      {collection.is_complete && (
                        <span title="Complete">
                          <CheckCircle className="w-3 h-3 text-green-400" />
                        </span>
                      )}
                      {collection.is_default && (
                        <span title="Default">
                          <Tag className="w-3 h-3 text-blue-400" />
                        </span>
                      )}
                      <span className="px-2 py-0.5 bg-gray-700 rounded text-xs text-gray-300">
                        {collection.content_type || 'mixed'}
                      </span>
                      <span className="px-2 py-0.5 bg-gray-700 rounded text-xs text-gray-300">
                        {collection.type || 'user'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleEditClick(collection)}
                      className="p-1 hover:bg-gray-700 rounded transition-colors"
                      aria-label={`Edit ${collection.name}`}
                    >
                      <Edit className="w-4 h-4 text-pink-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => collection.id && void handleDelete(collection.id)}
                      className="p-1 hover:bg-gray-700 rounded transition-colors"
                      aria-label={`Delete ${collection.name}`}
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>
                
                {collection.description && (
                  <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                    {collection.description}
                  </p>
                )}
                
                {/* Statistics Grid */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400 flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      Items
                    </span>
                    <span className="text-white font-medium">{collection.item_count ?? 0}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400 flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      Subscribers
                    </span>
                    <span className="text-white font-medium">{collection.subscriber_count ?? 0}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400 flex items-center gap-1">
                      <Activity className="w-3 h-3" />
                      Views
                    </span>
                    <span className="text-white font-medium">{collection.view_count ?? 0}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400 flex items-center gap-1">
                      <User className="w-3 h-3" />
                      Owner
                    </span>
                    <span className="text-white font-medium">
                      {collection.user?.username || `User #${collection.user_id}`}
                    </span>
                  </div>
                </div>
                
                {/* Metadata */}
                <div className="mt-4 pt-4 border-t border-gray-700 space-y-2">
                  {collection.slug && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Hash className="w-3 h-3" />
                      <span className="font-mono">{collection.slug}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>Created: {formatDate(collection.created_at)}</span>
                    </div>
                    {collection.published_at && (
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>Published: {formatDate(collection.published_at)}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Actions */}
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => collection.id && window.open(`/collections/${collection.id}`, '_blank')}
                      className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
                      title="View collection"
                      aria-label={`View ${collection.name}`}
                    >
                      <Eye className="w-4 h-4 text-gray-300" />
                    </button>
                    {collection.share_token && (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(collection.share_token || '');
                          showSuccess('Share token copied to clipboard');
                        }}
                        className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
                        title="Copy share token"
                        aria-label="Copy share token"
                      >
                        <Share2 className="w-4 h-4 text-gray-300" />
                      </button>
                    )}
                  </div>
                  <div className="relative group">
                    <div 
                      className="p-1 hover:bg-gray-700 rounded transition-colors cursor-pointer"
                      aria-label="More options"
                      tabIndex={0}
                      role="button"
                    >
                      <MoreVertical className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="absolute right-0 top-full w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 pointer-events-none group-hover:pointer-events-auto">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleManageItems(collection);
                        }}
                        className="w-full px-3 py-2 text-left text-sm text-blue-400 hover:bg-gray-700 transition-colors rounded-t-lg flex items-center gap-2"
                      >
                        <FileText className="w-4 h-4" />
                        Manage Items
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          collection.id && void handleToggleFeatured(collection.id, !collection.is_featured);
                        }}
                        className="w-full px-3 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 transition-colors"
                      >
                        {collection.is_featured ? 'Remove from Featured' : 'Mark as Featured'}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditClick(collection);
                        }}
                        className="w-full px-3 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 transition-colors"
                      >
                        Edit Details
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          collection.id && void handleDelete(collection.id);
                        }}
                        className="w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-gray-700 transition-colors rounded-b-lg"
                      >
                        Delete Collection
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/50 flex items-center justify-between">
          <div className="text-sm text-gray-400">
            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to{' '}
            {Math.min(currentPage * ITEMS_PER_PAGE, totalItems)} of {totalItems} collections
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="p-2 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-600 rounded-lg transition-colors disabled:cursor-not-allowed"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 bg-gray-700 rounded-lg text-sm text-white">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="p-2 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-600 rounded-lg transition-colors disabled:cursor-not-allowed"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Edit/Create Modal */}
      <AnimatePresence>
        {showEditModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowEditModal(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-800 rounded-xl max-w-4xl w-full h-[85vh] flex flex-col border border-gray-700 my-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex-shrink-0 px-6 py-4 border-b border-gray-700">
                <h3 id="modal-title" className="text-xl font-bold text-white">
                  {editingCollection ? 'Edit Collection' : 'Create New Collection'}
                </h3>
              </div>
              <form onSubmit={(e) => {
                e.preventDefault();
                void (editingCollection ? handleUpdate() : handleCreate());
              }} className="flex flex-col flex-1 min-h-0">
                <div className="flex-1 overflow-y-auto px-6 py-4 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
                  <div className="space-y-6">
                  
                  {/* Non-updatable Information (for Edit mode) */}
                  {editingCollection && (
                    <div className="bg-gray-700/30 rounded-lg p-4 space-y-3">
                      <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Non-updatable Information</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">ID:</span>
                          <span className="ml-2 text-white font-mono">{editingCollection.id}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Slug:</span>
                          <span className="ml-2 text-white font-mono">{editingCollection.slug || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Owner:</span>
                          <span className="ml-2 text-white">
                            {editingCollection.user?.username || `User #${editingCollection.user_id}`}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">Items:</span>
                          <span className="ml-2 text-white">{editingCollection.item_count || 0}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Subscribers:</span>
                          <span className="ml-2 text-white">{editingCollection.subscriber_count || 0}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Views:</span>
                          <span className="ml-2 text-white">{editingCollection.view_count || 0}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Created:</span>
                          <span className="ml-2 text-white">{formatDate(editingCollection.created_at)}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Updated:</span>
                          <span className="ml-2 text-white">{formatDate(editingCollection.updated_at)}</span>
                        </div>
                        {editingCollection.published_at && (
                          <div>
                            <span className="text-gray-500">Published:</span>
                            <span className="ml-2 text-white">{formatDate(editingCollection.published_at)}</span>
                          </div>
                        )}
                        {editingCollection.share_token && (
                          <div className="col-span-2">
                            <span className="text-gray-500">Share Token:</span>
                            <span className="ml-2 text-white font-mono text-xs">{editingCollection.share_token}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 mt-2">
                        {editingCollection.is_featured && (
                          <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded">Featured</span>
                        )}
                        {editingCollection.is_complete && (
                          <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded">Complete</span>
                        )}
                        {editingCollection.is_default && (
                          <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded">Default</span>
                        )}
                        {editingCollection.is_subscribed && (
                          <span className="px-2 py-1 bg-purple-500/20 text-purple-400 text-xs rounded">Subscribed</span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Basic Information */}
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="collection-name" className="block text-sm font-medium text-gray-300 mb-2">
                        Collection Name *
                      </label>
                      <input
                        id="collection-name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                        placeholder="Enter collection name"
                        required
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="collection-icon" className="block text-sm font-medium text-gray-300 mb-2">
                        Icon
                      </label>
                      <div className="flex flex-col gap-2">
                        <input
                          id="collection-icon"
                          type="text"
                          value={formData.icon}
                          onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                          placeholder="📚"
                        />
                        <div className="flex flex-wrap gap-1 p-2 bg-gray-700/50 rounded-lg">
                          {DEFAULT_ICONS.map(icon => (
                            <button
                              key={icon}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, icon }))}
                              className="w-10 h-10 flex items-center justify-center hover:bg-gray-600 rounded transition-colors"
                              title={`Use ${icon}`}
                            >
                              <span className="text-xl">{icon}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="collection-description" className="block text-sm font-medium text-gray-300 mb-2">
                      Description
                    </label>
                    <textarea
                      id="collection-description"
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500 h-24 resize-none"
                      placeholder="Enter collection description"
                    />
                  </div>
                  
                  {/* Type and Content Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="collection-type" className="block text-sm font-medium text-gray-300 mb-2">
                        Collection Type {editingCollection && <span className="text-gray-500">(non-updatable)</span>}
                      </label>
                      {editingCollection ? (
                        <div className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-gray-400">
                          {COLLECTION_TYPE_OPTIONS.find(opt => opt.value === formData.type)?.label || formData.type}
                        </div>
                      ) : (
                        <select
                          id="collection-type"
                          value={formData.type}
                          onChange={(e) => setFormData(prev => ({ 
                            ...prev, 
                            type: e.target.value as DtoCreateCollectionRequestTypeEnum 
                          }))}
                          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-pink-500"
                        >
                          {COLLECTION_TYPE_OPTIONS.map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                    
                    <div>
                      <label htmlFor="content-type" className="block text-sm font-medium text-gray-300 mb-2">
                        Content Type {editingCollection && <span className="text-gray-500">(non-updatable)</span>}
                      </label>
                      {editingCollection ? (
                        <div className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-gray-400">
                          {CONTENT_TYPE_OPTIONS.find(opt => opt.value === formData.content_type)?.label || formData.content_type}
                        </div>
                      ) : (
                        <select
                          id="content-type"
                          value={formData.content_type}
                          onChange={(e) => setFormData(prev => ({ 
                            ...prev, 
                            content_type: e.target.value as DtoCreateCollectionRequestContentTypeEnum 
                          }))}
                          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-pink-500"
                        >
                          {CONTENT_TYPE_OPTIONS.map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                  
                  {/* Color Theme */}
                  <div>
                    <label htmlFor="collection-color" className="block text-sm font-medium text-gray-300 mb-2">
                      Color Theme
                    </label>
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          id="collection-color"
                          type="color"
                          value={formData.color}
                          onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                          className="h-10 w-20 bg-gray-700 border border-gray-600 rounded-lg cursor-pointer"
                        />
                        <input
                          type="text"
                          value={formData.color}
                          onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                          className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500 font-mono"
                          placeholder="#3B82F6"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2 p-2 bg-gray-700/50 rounded-lg">
                        {DEFAULT_COLORS.map(color => (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, color }))}
                            className="w-10 h-10 rounded border-2 border-gray-600 hover:border-pink-500 transition-colors"
                            style={{ backgroundColor: color }}
                            title={color}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Visibility */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Visibility
                    </label>
                    <div className="flex items-center gap-4 p-3 bg-gray-700/50 rounded-lg">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="visibility"
                          checked={formData.is_public}
                          onChange={() => setFormData(prev => ({ ...prev, is_public: true }))}
                          className="text-pink-500"
                        />
                        <span className="text-white flex items-center gap-1">
                          <Globe className="w-4 h-4 text-green-400" />
                          Public
                        </span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="visibility"
                          checked={!formData.is_public}
                          onChange={() => setFormData(prev => ({ ...prev, is_public: false }))}
                          className="text-pink-500"
                        />
                        <span className="text-white flex items-center gap-1">
                          <Lock className="w-4 h-4 text-gray-400" />
                          Private
                        </span>
                      </label>
                    </div>
                  </div>
                  
                  {/* Tags (only for update) */}
                  {editingCollection && (
                    <div>
                      <label htmlFor="collection-tags" className="block text-sm font-medium text-gray-300 mb-2">
                        Tags (comma-separated)
                      </label>
                      <input
                        id="collection-tags"
                        type="text"
                        value={formData.tags}
                        onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                        placeholder="tag1, tag2, tag3"
                      />
                    </div>
                  )}
                  
                  {/* Cover Image Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Cover Image (optional)
                    </label>
                    <ImageUpload
                      imagePreview={formData.cover_image_preview || null}
                      imageId={formData.cover_image_id?.toString() || null}
                      onFileChange={handleCoverImageChange}
                      maxSize={10}
                      className="w-full"
                    />
                    {formData.cover_image_id && (
                      <p className="mt-2 text-xs text-gray-400">
                        Image ID: {formData.cover_image_id}
                      </p>
                    )}
                  </div>
                  </div>
                </div>
                
                <div className="flex-shrink-0 px-6 py-4 border-t border-gray-700 bg-gray-800/50">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowEditModal(false)}
                      className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-600 text-white rounded-lg hover:from-pink-600 hover:to-rose-700 transition-all"
                    >
                      {editingCollection ? 'Update' : 'Create'}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Items Management Modal */}
      <AnimatePresence>
        {showItemsModal && managingCollection && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowItemsModal(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="items-modal-title"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-800 rounded-xl max-w-6xl w-full h-[85vh] flex flex-col border border-gray-700 my-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex-shrink-0 px-6 py-4 border-b border-gray-700 flex items-center justify-between">
                <div>
                  <h3 id="items-modal-title" className="text-xl font-bold text-white flex items-center gap-2">
                    <BookOpen className="w-6 h-6 text-pink-400" />
                    Manage Items - {managingCollection.name}
                  </h3>
                  <p className="text-sm text-gray-400 mt-1">
                    {managingCollection.item_count || 0} items • {managingCollection.content_type || 'mixed'} content
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowItemsModal(false)}
                  className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-hidden flex">
                {/* Left Panel - Current Items */}
                <div className="flex-1 border-r border-gray-700 flex flex-col">
                  <div className="px-6 py-4 border-b border-gray-700 bg-gray-900/50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-white mb-2">Current Items</h4>
                        <p className="text-sm text-gray-400">Items currently in this collection</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReorderMode(!reorderMode)}
                        className={`px-3 py-1.5 rounded-lg text-sm transition-colors flex items-center gap-1 ${
                          reorderMode 
                            ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                            : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                        }`}
                      >
                        <ArrowUpDown className="w-4 h-4" />
                        {reorderMode ? 'Done Reordering' : 'Reorder'}
                      </button>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6">
                    {loadingItems ? (
                      <div className="flex items-center justify-center py-12">
                        <RefreshCw className="w-6 h-6 text-pink-400 animate-spin" />
                      </div>
                    ) : collectionItems.length === 0 ? (
                      <div className="text-center py-12 text-gray-400">
                        <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No items in this collection yet</p>
                        <p className="text-sm mt-1">Add items from the right panel</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {collectionItems.map((item) => (
                          <div 
                            key={item.id} 
                            className={`bg-gray-700/50 rounded-lg p-4 flex items-center justify-between ${
                              reorderMode ? 'cursor-move hover:bg-gray-700/70' : ''
                            }`}
                            draggable={reorderMode}
                            onDragStart={(e) => reorderMode && handleDragStart(e, item)}
                            onDragOver={handleDragOver}
                            onDrop={(e) => reorderMode && handleDrop(e, item)}
                          >
                            {reorderMode && (
                              <div className="mr-3 text-gray-500">
                                <ArrowUpDown className="w-5 h-5" />
                              </div>
                            )}
                            <div className="flex-1">
                              <h5 className="text-white font-medium">
                                {item.content_type === 'article' && item.article?.title 
                                  ? item.article.title
                                  : item.content_type === 'project' && item.project?.name
                                  ? item.project.name
                                  : item.content_title || 'Untitled'}
                              </h5>
                              <div className="flex items-center gap-3 mt-1">
                                <span className="text-xs text-gray-400">
                                  {item.content_type === 'article' && item.article
                                    ? `By ${item.article.author_name || item.article.authors?.[0]?.name || 'Unknown'}`
                                    : item.content_type === 'project' && item.project
                                    ? `${item.project.development_status || 'In Progress'}`
                                    : `Type: ${item.content_type}`}
                                </span>
                                <span className="text-xs text-gray-400">
                                  ID: {item.content_id}
                                </span>
                                {item.is_pinned && (
                                  <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded">Pinned</span>
                                )}
                                {item.is_starred && (
                                  <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded">Starred</span>
                                )}
                              </div>
                              {item.notes && (
                                <p className="text-sm text-gray-500 mt-2">{item.notes}</p>
                              )}
                            </div>
                            {!reorderMode && (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleTogglePin(item)}
                                  className={`p-2 hover:bg-gray-600 rounded-lg transition-colors ${
                                    item.is_pinned ? 'bg-blue-500/20' : ''
                                  }`}
                                  aria-label={item.is_pinned ? 'Unpin item' : 'Pin item'}
                                >
                                  <Pin className={`w-4 h-4 ${item.is_pinned ? 'text-blue-400' : 'text-gray-400'}`} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleStar(item)}
                                  className={`p-2 hover:bg-gray-600 rounded-lg transition-colors ${
                                    item.is_starred ? 'bg-yellow-500/20' : ''
                                  }`}
                                  aria-label={item.is_starred ? 'Unstar item' : 'Star item'}
                                >
                                  <Star className={`w-4 h-4 ${item.is_starred ? 'text-yellow-400' : 'text-gray-400'}`} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => item.id && handleRemoveItem(item.id)}
                                  className="p-2 hover:bg-gray-600 rounded-lg transition-colors"
                                  aria-label="Remove item"
                                >
                                  <Trash2 className="w-4 h-4 text-red-400" />
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Panel - Available Items */}
                <div className="flex-1 flex flex-col">
                  <div className="px-6 py-4 border-b border-gray-700 bg-gray-900/50">
                    <h4 className="font-semibold text-white mb-2">Available Items</h4>
                    <div className="flex gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() => setItemContentType('article')}
                        className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                          itemContentType === 'article' 
                            ? 'bg-pink-500 text-white' 
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        Articles
                      </button>
                      <button
                        type="button"
                        onClick={() => setItemContentType('project')}
                        className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                          itemContentType === 'project' 
                            ? 'bg-pink-500 text-white' 
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        Projects
                      </button>
                    </div>
                    <div className="relative mt-3">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder={`Search ${itemContentType}s...`}
                        value={itemSearchQuery}
                        onChange={(e) => setItemSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                      />
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6">
                    <div className="space-y-3">
                      {itemContentType === 'article' ? (
                        availableArticles
                          .filter(article => 
                            !collectionItems.some(item => 
                              item.content_type === 'article' && item.content_id === article.id
                            ) &&
                            (itemSearchQuery === '' || 
                             article.title?.toLowerCase().includes(itemSearchQuery.toLowerCase()))
                          )
                          .map((article) => (
                            <div key={article.id} className="bg-gray-700/50 rounded-lg p-4 flex items-center justify-between">
                              <div className="flex-1">
                                <h5 className="text-white font-medium">{article.title || 'Untitled Article'}</h5>
                                <p className="text-sm text-gray-400 mt-1">
                                  By {article.author_name || article.authors?.[0]?.name || 'Unknown'} • {article.status || 'draft'}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleAddItem(article.id, 'article')}
                                className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition-colors flex items-center gap-1"
                              >
                                <Plus className="w-4 h-4" />
                                Add
                              </button>
                            </div>
                          ))
                      ) : (
                        availableProjects
                          .filter(project => 
                            !collectionItems.some(item => 
                              item.content_type === 'project' && item.content_id === project.id
                            ) &&
                            (itemSearchQuery === '' || 
                             project.name?.toLowerCase().includes(itemSearchQuery.toLowerCase()))
                          )
                          .map((project) => (
                            <div key={project.id} className="bg-gray-700/50 rounded-lg p-4 flex items-center justify-between">
                              <div className="flex-1">
                                <h5 className="text-white font-medium">{project.name || 'Untitled Project'}</h5>
                                <p className="text-sm text-gray-400 mt-1">
                                  {project.development_status || 'In Progress'} • Priority: {project.priority || 'normal'}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleAddItem(project.id, 'project')}
                                className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition-colors flex items-center gap-1"
                              >
                                <Plus className="w-4 h-4" />
                                Add
                              </button>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}