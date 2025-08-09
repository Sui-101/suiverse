'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layers, Search, Filter, TrendingUp, Star, Eye, Users, User,
  Calendar, Hash, Lock, Globe, ChevronRight, Plus,
  Grid, List, BarChart, Clock, Bookmark, Share2,
  FolderOpen, Check, X, Info, AlertCircle, Sparkles,
  Award, Zap, Target, ArrowUp, ArrowDown, RefreshCw,
  ExternalLink, Copy, MoreHorizontal, Edit, Trash2,
  Heart, MessageCircle, Send, Download, Upload
} from 'lucide-react';
import { useToast } from '@/src/presentation/contexts/ToastContext';
import { collectionsApi } from '@/src/infrastructure/api/client';
import type {
  DtoCollectionResponse,
  DtoPopularCollectionResponse,
  DtoCollectionStatsResponse,
  DtoCollectionItemResponse
} from '@/src/infrastructure/api/generated/models';

// View modes
type ViewMode = 'grid' | 'list';
type TabType = 'all' | 'popular' | 'my' | 'subscribed';

// Collection card component
const CollectionCard = ({ 
  collection, 
  onView, 
  onSubscribe,
  viewMode = 'grid' 
}: { 
  collection: DtoCollectionResponse | DtoPopularCollectionResponse;
  onView: (collection: DtoCollectionResponse | DtoPopularCollectionResponse) => void;
  onSubscribe?: (id: number) => void;
  viewMode?: ViewMode;
}) => {
  const isPopular = 'popularity_score' in collection;
  
  if (viewMode === 'list') {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="bg-gray-800 rounded-xl p-4 border border-gray-700 hover:border-pink-500/50 transition-all cursor-pointer group"
        onClick={() => onView(collection)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            {/* Icon or Cover */}
            <div className={`w-16 h-16 rounded-lg bg-gradient-to-br ${collection.color || 'from-pink-500 to-purple-600'} flex items-center justify-center flex-shrink-0`}>
              {collection.cover_image?.url ? (
                <img 
                  src={collection.cover_image.url} 
                  alt={collection.name}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <span className="text-2xl">{collection.icon || '📚'}</span>
              )}
            </div>
            
            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-white font-medium truncate">
                  {collection.name || 'Untitled Collection'}
                </h3>
                {collection.is_featured && (
                  <Star className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                )}
                {collection.is_default && (
                  <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded text-xs">Default</span>
                )}
                {collection.is_complete && (
                  <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                )}
              </div>
              
              <p className="text-sm text-gray-400 line-clamp-1">
                {collection.description || 'No description'}
              </p>
              
              <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <FolderOpen className="w-3 h-3" />
                  {collection.item_count || 0} items
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {collection.subscriber_count || 0}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {collection.view_count || 0}
                </span>
                {isPopular && (
                  <span className="flex items-center gap-1 text-pink-400">
                    <TrendingUp className="w-3 h-3" />
                    {(collection as DtoPopularCollectionResponse).popularity_score?.toFixed(1)}
                  </span>
                )}
              </div>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex items-center gap-2">
            {collection.is_public ? (
              <Globe className="w-4 h-4 text-green-400" />
            ) : (
              <Lock className="w-4 h-4 text-gray-400" />
            )}
            {onSubscribe && !collection.is_subscribed && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  collection.id && onSubscribe(collection.id);
                }}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
              >
                <Bookmark className="w-4 h-4 text-gray-400" />
              </button>
            )}
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-pink-400 transition-colors" />
          </div>
        </div>
      </motion.div>
    );
  }
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -4 }}
      className="bg-gray-800 rounded-xl border border-gray-700 hover:border-pink-500/50 transition-all cursor-pointer group overflow-hidden"
      onClick={() => onView(collection)}
    >
      {/* Cover Image */}
      <div className={`h-32 bg-gradient-to-br ${collection.color || 'from-pink-500 to-purple-600'} relative`}>
        {collection.cover_image?.url ? (
          <img 
            src={collection.cover_image.url} 
            alt={collection.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-4xl opacity-50">{collection.icon || '📚'}</span>
          </div>
        )}
        
        {/* Badges */}
        <div className="absolute top-2 right-2 flex items-center gap-1">
          {collection.is_featured && (
            <span className="p-1 bg-yellow-500/20 backdrop-blur-sm rounded">
              <Star className="w-3 h-3 text-yellow-400" />
            </span>
          )}
          {collection.is_complete && (
            <span className="p-1 bg-green-500/20 backdrop-blur-sm rounded">
              <Check className="w-3 h-3 text-green-400" />
            </span>
          )}
        </div>
        
        {/* Popularity Score */}
        {isPopular && (
          <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 backdrop-blur-sm rounded flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-pink-400" />
            <span className="text-xs text-white font-medium">
              {(collection as DtoPopularCollectionResponse).popularity_score?.toFixed(1)}
            </span>
          </div>
        )}
      </div>
      
      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-white font-medium line-clamp-1 flex-1">
            {collection.name || 'Untitled Collection'}
          </h3>
          {collection.is_public ? (
            <Globe className="w-4 h-4 text-green-400 flex-shrink-0" />
          ) : (
            <Lock className="w-4 h-4 text-gray-400 flex-shrink-0" />
          )}
        </div>
        
        <p className="text-sm text-gray-400 line-clamp-2 mb-3 min-h-[2.5rem]">
          {collection.description || 'No description available'}
        </p>
        
        {/* Stats */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <FolderOpen className="w-3 h-3" />
              {collection.item_count || 0}
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              {collection.subscriber_count || 0}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {collection.view_count || 0}
            </span>
          </div>
          {onSubscribe && !collection.is_subscribed && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                collection.id && onSubscribe(collection.id);
              }}
              className="p-1 hover:bg-gray-700 rounded transition-colors"
            >
              <Bookmark className="w-3 h-3 text-gray-400 hover:text-pink-400" />
            </button>
          )}
        </div>
        
        {/* User Info */}
        {collection.user && (
          <div className="mt-3 pt-3 border-t border-gray-700 flex items-center gap-2">
            {collection.user.avatar_url && (
              <img 
                src={collection.user.avatar_url}
                alt={collection.user.name}
                className="w-6 h-6 rounded-full"
              />
            )}
            <span className="text-xs text-gray-400">
              by {collection.user.name || collection.user.username}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// Auto-scrolling carousel for collection items
const CollectionItemsCarousel = ({ items }: { items: DtoCollectionItemResponse[] }) => {
  const [isPaused, setIsPaused] = useState(false);
  
  // Duplicate items for infinite scroll effect
  const duplicatedItems = useMemo(() => {
    if (!items || items.length === 0) return [];
    // Duplicate items to create seamless loop
    return [...items, ...items, ...items];
  }, [items]);
  
  if (!items || items.length === 0) {
    return (
      <div className="text-center py-8">
        <FolderOpen className="w-12 h-12 text-gray-600 mx-auto mb-2" />
        <p className="text-gray-400">No items in this collection</p>
      </div>
    );
  }
  
  return (
    <div 
      className="relative overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <motion.div
        className="flex gap-4"
        animate={{
          x: isPaused ? 0 : [0, -100 * items.length + '%'],
        }}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: "loop",
            duration: items.length * 5,
            ease: "linear",
          },
        }}
      >
        {duplicatedItems.map((item, index) => (
          <div
            key={`${item.id}-${index}`}
            className="flex-shrink-0 w-64 bg-gray-700 rounded-lg p-4 border border-gray-600 hover:border-pink-500/50 transition-all"
          >
            {/* Item Thumbnail */}
            {item.thumbnail_url ? (
              <img 
                src={item.thumbnail_url}
                alt={item.content_title || 'Item'}
                className="w-full h-32 object-cover rounded mb-3"
              />
            ) : (
              <div className="w-full h-32 bg-gradient-to-br from-gray-600 to-gray-700 rounded mb-3 flex items-center justify-center">
                <FolderOpen className="w-8 h-8 text-gray-500" />
              </div>
            )}
            
            {/* Item Content */}
            <h4 className="text-white font-medium line-clamp-1 mb-1">
              {item.content_title || 'Untitled'}
            </h4>
            <p className="text-sm text-gray-400 line-clamp-2 mb-2">
              {item.description || 'No description'}
            </p>
            
            {/* Item Type Badge */}
            <div className="flex items-center justify-between">
              <span className="px-2 py-1 bg-gray-600 rounded text-xs text-gray-300">
                {item.content_type || 'Unknown'}
              </span>
              <span className="text-xs text-gray-500">
                Order: {item.sort_order || 0}
              </span>
            </div>
          </div>
        ))}
      </motion.div>
      
      {/* Gradient overlays for smooth edges */}
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-gray-800 to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-gray-800 to-transparent pointer-events-none" />
    </div>
  );
};

// Stats card component
const StatsCard = ({ 
  icon: Icon, 
  label, 
  value, 
  change, 
  color = 'pink' 
}: { 
  icon: any;
  label: string;
  value: number | string;
  change?: number;
  color?: string;
}) => {
  const colorClasses = {
    pink: 'from-pink-500 to-purple-600 text-pink-400',
    blue: 'from-blue-500 to-cyan-600 text-blue-400',
    green: 'from-green-500 to-emerald-600 text-green-400',
    yellow: 'from-yellow-500 to-orange-600 text-yellow-400'
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-800 rounded-xl p-4 border border-gray-700"
    >
      <div className="flex items-center justify-between mb-2">
        <div className={`p-2 bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]} bg-opacity-20 rounded-lg`}>
          <Icon className="w-5 h-5" />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-xs ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {change >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <p className="text-gray-400 text-sm">{label}</p>
      <p className="text-2xl font-bold text-white">{value}</p>
    </motion.div>
  );
};

export default function CollectionsPage() {
  // State management
  const [collections, setCollections] = useState<DtoCollectionResponse[]>([]);
  const [popularCollections, setPopularCollections] = useState<DtoPopularCollectionResponse[]>([]);
  const [stats, setStats] = useState<DtoCollectionStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<DtoCollectionResponse[]>([]);
  const [searching, setSearching] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [activeTab, setActiveTab] = useState<TabType>('popular');
  const [selectedCollection, setSelectedCollection] = useState<DtoCollectionResponse | null>(null);
  const [selectedCollectionItems, setSelectedCollectionItems] = useState<DtoCollectionItemResponse[]>([]);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [contentTypeFilter, setContentTypeFilter] = useState<string>('');
  
  const { showSuccess, showError, showInfo } = useToast();
  const ITEMS_PER_PAGE = 12;
  
  // Fetch all collections
  const fetchCollections = useCallback(async () => {
    setLoading(true);
    try {
      const response = await collectionsApi.v1CollectionsGet({
        page: currentPage,
        perPage: ITEMS_PER_PAGE,
        contentType: contentTypeFilter || undefined
      });
      
      if (response.data?.data?.items) {
        setCollections(response.data.data.items);
        setTotalPages(response.data.data.meta?.total_pages || 1);
      }
    } catch (error) {
      console.error('Failed to fetch collections:', error);
      showError('Failed to load collections');
    } finally {
      setLoading(false);
    }
  }, [currentPage, contentTypeFilter, showError]);
  
  // Fetch popular collections
  const fetchPopularCollections = useCallback(async () => {
    try {
      const response = await collectionsApi.v1CollectionsPopularGet({ limit: 10 });
      if (response.data?.data?.collections) {
        setPopularCollections(response.data.data.collections);
      }
    } catch (error) {
      console.error('Failed to fetch popular collections:', error);
    }
  }, []);
  
  // Fetch collection stats
  const fetchStats = useCallback(async () => {
    try {
      const response = await collectionsApi.v1CollectionsStatsGet();
      if (response.data?.data) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  }, []);
  
  // Search collections
  const searchCollections = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    
    setSearching(true);
    try {
      const response = await collectionsApi.v1CollectionsSearchGet({ q: query });
      if (response.data?.data?.collections) {
        setSearchResults(response.data.data.collections);
      }
    } catch (error) {
      console.error('Search failed:', error);
      showError('Search failed');
    } finally {
      setSearching(false);
    }
  }, [showError]);
  
  // Handle search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery) {
        void searchCollections(searchQuery);
      } else {
        setSearchResults([]);
      }
    }, 500);
    
    return () => clearTimeout(timer);
  }, [searchQuery, searchCollections]);
  
  // Fetch collection items
  const fetchCollectionItems = useCallback(async (collectionId: number) => {
    try {
      const response = await collectionsApi.v1CollectionsIdItemsGet({ 
        id: collectionId,
        page: 1,
        perPage: 20
      });
      if (response.data?.data?.items) {
        setSelectedCollectionItems(response.data.data.items);
      }
    } catch (error) {
      console.error('Failed to fetch collection items:', error);
      setSelectedCollectionItems([]);
    }
  }, []);
  
  // Fetch collection by slug
  const fetchCollectionBySlug = useCallback(async (slug: string) => {
    try {
      const response = await collectionsApi.v1CollectionsSlugSlugGet({ slug });
      if (response.data?.data) {
        setSelectedCollection(response.data.data);
        setShowDetailsModal(true);
        // Fetch items for this collection
        if (response.data.data.id) {
          void fetchCollectionItems(response.data.data.id);
        }
      }
    } catch (error) {
      console.error('Failed to fetch collection details:', error);
      showError('Failed to load collection details');
    }
  }, [showError, fetchCollectionItems]);
  
  // Handle view collection
  const handleViewCollection = useCallback((collection: DtoCollectionResponse | DtoPopularCollectionResponse) => {
    if (collection.slug) {
      void fetchCollectionBySlug(collection.slug);
    } else {
      setSelectedCollection(collection as DtoCollectionResponse);
      setShowDetailsModal(true);
      // Fetch items for this collection
      if (collection.id) {
        void fetchCollectionItems(collection.id);
      }
    }
  }, [fetchCollectionBySlug, fetchCollectionItems]);
  
  // Handle subscribe
  const handleSubscribe = useCallback(async (collectionId: number) => {
    try {
      await collectionsApi.v1CollectionsIdSubscribePost({ id: collectionId });
      showSuccess('Subscribed to collection');
      void fetchCollections();
      void fetchStats();
    } catch (error) {
      console.error('Failed to subscribe:', error);
      showError('Failed to subscribe');
    }
  }, [showSuccess, showError, fetchCollections, fetchStats]);
  
  // Initial data fetch
  useEffect(() => {
    void fetchPopularCollections();
    void fetchStats();
  }, [fetchPopularCollections, fetchStats]);
  
  useEffect(() => {
    if (activeTab === 'all') {
      void fetchCollections();
    }
  }, [activeTab, fetchCollections]);
  
  // Get displayed collections based on active tab and search
  const displayedCollections = useMemo(() => {
    if (searchQuery && searchResults.length > 0) {
      return searchResults;
    }
    
    switch (activeTab) {
      case 'popular':
        return popularCollections as any[];
      case 'my':
        return collections.filter(c => c.user_id === stats?.user_id);
      case 'subscribed':
        return collections.filter(c => c.is_subscribed);
      default:
        return collections;
    }
  }, [activeTab, collections, popularCollections, searchQuery, searchResults, stats]);
  
  // Format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  return (
    <div className="min-h-screen bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-4xl font-bold text-white flex items-center gap-3">
              <Layers className="w-10 h-10 text-pink-400" />
              Collections
            </h1>
            <button
              className="px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Collection
            </button>
          </div>
          <p className="text-gray-400">
            Explore and organize content with curated collections
          </p>
        </motion.div>
        
        {/* Stats Overview */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <StatsCard
              icon={Layers}
              label="Total Collections"
              value={stats.total_collections || 0}
              color="pink"
            />
            <StatsCard
              icon={FolderOpen}
              label="Total Items"
              value={stats.total_items || 0}
              color="blue"
            />
            <StatsCard
              icon={Users}
              label="Total Subscribers"
              value={stats.total_subscribers || 0}
              color="green"
            />
            <StatsCard
              icon={Eye}
              label="Total Views"
              value={stats.total_views?.toLocaleString() || '0'}
              color="yellow"
            />
          </div>
        )}
        
        {/* Search and Filters */}
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search collections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
              />
              {searching && (
                <RefreshCw className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-pink-400 animate-spin" />
              )}
            </div>
            
            {/* Filters */}
            <div className="flex items-center gap-2">
              <select
                value={contentTypeFilter}
                onChange={(e) => setContentTypeFilter(e.target.value)}
                className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              >
                <option value="">All Types</option>
                <option value="article">Articles</option>
                <option value="project">Projects</option>
                <option value="mixed">Mixed</option>
              </select>
              
              {/* View Mode Toggle */}
              <div className="flex items-center bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-pink-500 text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-pink-500 text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          
          {/* Tabs */}
          <div className="flex items-center gap-2 mt-4 border-t border-gray-700 pt-4">
            {[
              { id: 'popular', label: 'Popular', icon: TrendingUp },
              { id: 'all', label: 'All Collections', icon: Layers },
              { id: 'my', label: 'My Collections', icon: User },
              { id: 'subscribed', label: 'Subscribed', icon: Bookmark }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-pink-500 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        
        {/* Collections Grid/List */}
        <AnimatePresence mode="wait">
          {loading && activeTab === 'all' ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center py-20"
            >
              <RefreshCw className="w-8 h-8 text-pink-400 animate-spin" />
            </motion.div>
          ) : displayedCollections.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-20"
            >
              <Layers className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">
                {searchQuery ? 'No collections found' : 'No collections available'}
              </p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={viewMode === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
                : 'space-y-3'
              }
            >
              {displayedCollections.map((collection) => (
                <CollectionCard
                  key={collection.id}
                  collection={collection}
                  onView={handleViewCollection}
                  onSubscribe={handleSubscribe}
                  viewMode={viewMode}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Pagination */}
        {activeTab === 'all' && totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-white">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
            >
              Next
            </button>
          </div>
        )}
        
        {/* Collection Details Modal */}
        <AnimatePresence>
          {showDetailsModal && selectedCollection && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
              onClick={() => {
                setShowDetailsModal(false);
                setSelectedCollectionItems([]);
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-gray-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden border border-gray-700"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className={`h-48 bg-gradient-to-br ${selectedCollection.color || 'from-pink-500 to-purple-600'} relative`}>
                  {selectedCollection.cover_image?.url ? (
                    <img 
                      src={selectedCollection.cover_image.url}
                      alt={selectedCollection.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-6xl opacity-50">{selectedCollection.icon || '📚'}</span>
                    </div>
                  )}
                  
                  <button
                    onClick={() => {
                      setShowDetailsModal(false);
                      setSelectedCollectionItems([]);
                    }}
                    className="absolute top-4 right-4 p-2 bg-black/20 backdrop-blur-sm hover:bg-black/30 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-white" />
                  </button>
                  
                  {/* Badges */}
                  <div className="absolute bottom-4 left-4 flex items-center gap-2">
                    {selectedCollection.is_featured && (
                      <span className="px-3 py-1 bg-yellow-500/20 backdrop-blur-sm text-yellow-400 rounded-lg text-sm flex items-center gap-1">
                        <Star className="w-4 h-4" />
                        Featured
                      </span>
                    )}
                    {selectedCollection.is_complete && (
                      <span className="px-3 py-1 bg-green-500/20 backdrop-blur-sm text-green-400 rounded-lg text-sm flex items-center gap-1">
                        <Check className="w-4 h-4" />
                        Complete
                      </span>
                    )}
                    {selectedCollection.is_default && (
                      <span className="px-3 py-1 bg-blue-500/20 backdrop-blur-sm text-blue-400 rounded-lg text-sm">
                        Default
                      </span>
                    )}
                  </div>
                </div>
                
                {/* Modal Content */}
                <div className="p-6 max-h-[calc(90vh-12rem)] overflow-y-auto">
                  {/* Title and Description */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <h2 className="text-2xl font-bold text-white">
                        {selectedCollection.name || 'Untitled Collection'}
                      </h2>
                      <div className="flex items-center gap-2">
                        {selectedCollection.is_public ? (
                          <span className="flex items-center gap-1 text-green-400 text-sm">
                            <Globe className="w-4 h-4" />
                            Public
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-gray-400 text-sm">
                            <Lock className="w-4 h-4" />
                            Private
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-gray-400">
                      {selectedCollection.description || 'No description available'}
                    </p>
                  </div>
                  
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gray-900/50 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-gray-400 mb-1">
                        <FolderOpen className="w-4 h-4" />
                        <span className="text-sm">Items</span>
                      </div>
                      <p className="text-xl font-bold text-white">
                        {selectedCollection.item_count || 0}
                      </p>
                    </div>
                    
                    <div className="bg-gray-900/50 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-gray-400 mb-1">
                        <Users className="w-4 h-4" />
                        <span className="text-sm">Subscribers</span>
                      </div>
                      <p className="text-xl font-bold text-white">
                        {selectedCollection.subscriber_count || 0}
                      </p>
                    </div>
                    
                    <div className="bg-gray-900/50 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-gray-400 mb-1">
                        <Eye className="w-4 h-4" />
                        <span className="text-sm">Views</span>
                      </div>
                      <p className="text-xl font-bold text-white">
                        {selectedCollection.view_count?.toLocaleString() || 0}
                      </p>
                    </div>
                    
                    <div className="bg-gray-900/50 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-gray-400 mb-1">
                        <Hash className="w-4 h-4" />
                        <span className="text-sm">Type</span>
                      </div>
                      <p className="text-xl font-bold text-white">
                        {selectedCollection.content_type || 'Mixed'}
                      </p>
                    </div>
                  </div>
                  
                  {/* Collection Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold text-white mb-3">Information</h3>
                      
                      <div>
                        <span className="text-gray-400 text-sm">Slug</span>
                        <p className="text-white font-mono">{selectedCollection.slug || 'N/A'}</p>
                      </div>
                      
                      <div>
                        <span className="text-gray-400 text-sm">Type</span>
                        <p className="text-white">{selectedCollection.type || 'Standard'}</p>
                      </div>
                      
                      <div>
                        <span className="text-gray-400 text-sm">Visibility</span>
                        <p className="text-white">{selectedCollection.visibility || 'Public'}</p>
                      </div>
                      
                      <div>
                        <span className="text-gray-400 text-sm">Sort Order</span>
                        <p className="text-white">{selectedCollection.sort_order || 0}</p>
                      </div>
                      
                      {selectedCollection.parent_id && (
                        <div>
                          <span className="text-gray-400 text-sm">Parent Collection</span>
                          <p className="text-white">ID: {selectedCollection.parent_id}</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold text-white mb-3">Timestamps</h3>
                      
                      <div>
                        <span className="text-gray-400 text-sm">Created</span>
                        <p className="text-white">{formatDate(selectedCollection.created_at)}</p>
                      </div>
                      
                      <div>
                        <span className="text-gray-400 text-sm">Updated</span>
                        <p className="text-white">{formatDate(selectedCollection.updated_at)}</p>
                      </div>
                      
                      <div>
                        <span className="text-gray-400 text-sm">Published</span>
                        <p className="text-white">{formatDate(selectedCollection.published_at)}</p>
                      </div>
                      
                      {selectedCollection.share_token && (
                        <div>
                          <span className="text-gray-400 text-sm">Share Token</span>
                          <div className="flex items-center gap-2">
                            <p className="text-white font-mono text-sm truncate">
                              {selectedCollection.share_token}
                            </p>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(selectedCollection.share_token!);
                                showInfo('Share token copied');
                              }}
                              className="p-1 hover:bg-gray-700 rounded transition-colors"
                            >
                              <Copy className="w-4 h-4 text-gray-400" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* User Info */}
                  {selectedCollection.user && (
                    <div className="border-t border-gray-700 pt-6">
                      <h3 className="text-lg font-semibold text-white mb-3">Created By</h3>
                      <div className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-lg">
                        {selectedCollection.user.avatar_url && (
                          <img 
                            src={selectedCollection.user.avatar_url}
                            alt={selectedCollection.user.name}
                            className="w-12 h-12 rounded-full"
                          />
                        )}
                        <div>
                          <p className="text-white font-medium">
                            {selectedCollection.user.name || 'Unknown User'}
                          </p>
                          <p className="text-sm text-gray-400">
                            @{selectedCollection.user.username || 'unknown'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Collection Items Carousel */}
                  <div className="border-t border-gray-700 pt-6">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <FolderOpen className="w-5 h-5 text-pink-400" />
                      Collection Items
                    </h3>
                    <CollectionItemsCarousel items={selectedCollectionItems} />
                  </div>
                  
                  {/* Actions */}
                  <div className="flex items-center gap-3 mt-6 pt-6 border-t border-gray-700">
                    {!selectedCollection.is_subscribed && (
                      <button
                        onClick={() => {
                          selectedCollection.id && handleSubscribe(selectedCollection.id);
                          setShowDetailsModal(false);
                          setSelectedCollectionItems([]);
                        }}
                        className="px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors flex items-center gap-2"
                      >
                        <Bookmark className="w-5 h-5" />
                        Subscribe
                      </button>
                    )}
                    
                    <button
                      className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors flex items-center gap-2"
                    >
                      <Share2 className="w-5 h-5" />
                      Share
                    </button>
                    
                    <button
                      className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors flex items-center gap-2"
                    >
                      <ExternalLink className="w-5 h-5" />
                      View Items
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}