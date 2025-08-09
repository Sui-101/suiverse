'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Star, Code, Filter, ChevronLeft, ChevronRight, 
  Sparkles, Coins, Gamepad2, Wallet, Database, Brain, 
  ShoppingBag, Layers, ArrowRight, Activity, TrendingUp,
  Globe, Loader2, RefreshCw, AlertCircle, CheckCircle, type LucideIcon
} from 'lucide-react';
import { DtoProjectResponse, ModelsProjectStatus } from '@/src/infrastructure/api/generated/models';
import ProjectCardWithPreview from '@/components/projects/ProjectCardWithPreview';
import { useOGMetadata } from '@/hooks/useOGMetadata';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';

// Remove static mock data - will fetch from API
/*
const mockProjects: DtoProjectResponse[] = [
  {
    id: 1,
    name: 'SuiPlay',
    description: 'The SuiPlay0X1 is a first-of-its-kind handheld gaming console. It supports a wide range of PC games, as well as new AAA titles developed using Sui technology.',
    summary: 'Revolutionary handheld gaming console powered by Sui',
    website_url: 'https://www.suiplay0x1.com',
    tags: 'Gaming,Hardware,Console',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: true,
    is_public: true,
    like_count: 2450,
    view_count: 15000,
    created_at: '2024-01-15T10:00:00Z',
  },
  {
    id: 2,
    name: 'XOCIETY',
    description: 'XOCIETY is a POP Shooter with RPG progression, set in a deep sci-fi world where every player\'s decision shapes the game\'s environment.',
    summary: 'Revolutionary Web3 shooter game',
    website_url: 'https://xociety.io',
    tags: 'Gaming,Shooter,RPG',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: true,
    is_public: true,
    like_count: 1850,
    view_count: 12000,
    created_at: '2024-02-01T09:00:00Z',
  },
  {
    id: 3,
    name: 'Overtake',
    description: 'OVERTAKE brings digital assets onchain, enabling secure, fast, and cost-efficient transactions for gamers',
    summary: 'Digital asset marketplace for gamers',
    website_url: 'https://overtake.world',
    tags: 'Marketplace,Gaming',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: true,
    is_public: true,
    like_count: 1620,
    view_count: 9800,
    created_at: '2024-01-20T11:00:00Z',
  },
  {
    id: 4,
    name: 'Walrus',
    description: 'Walrus is an application development platform that allows builders to store, read, manage, and program large data and media files.',
    summary: 'Decentralized storage platform for Sui',
    website_url: 'https://www.walrus.xyz',
    github_url: 'https://github.com/MystenLabs/walrus',
    tags: 'Storage,Infrastructure,Developer Tools',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: true,
    is_public: true,
    is_opensource: true,
    like_count: 3200,
    view_count: 25000,
    created_at: '2023-12-10T08:00:00Z',
  },
  {
    id: 5,
    name: 'Opengraph',
    description: 'The first ML validation stack for Physical AI, running fully on-chain in Sui runtime',
    summary: 'On-chain ML validation for Physical AI',
    website_url: 'https://github.com/OpenGraphLabs',
    github_url: 'https://github.com/OpenGraphLabs',
    tags: 'AI,Machine Learning,Infrastructure',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: true,
    is_public: true,
    is_opensource: true,
    like_count: 2100,
    view_count: 14000,
    created_at: '2024-01-05T07:30:00Z',
  },
  {
    id: 6,
    name: 'Tusky',
    description: 'Decentralized storage platform built on Sui\'s Walrus protocol that lets users rescue files from traditional cloud services.',
    summary: 'Decentralized file storage with E2E encryption',
    website_url: 'https://tusky.io',
    tags: 'Storage,Privacy,Encryption',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: false,
    is_public: true,
    like_count: 890,
    view_count: 6500,
    created_at: '2024-02-15T13:00:00Z',
  },
  {
    id: 7,
    name: 'Slush',
    description: 'Official self-custodial wallet for the Sui network with zkLogin social authentication.',
    summary: 'Official Sui wallet with zkLogin',
    website_url: 'https://slush.app',
    tags: 'Wallet,zkLogin,DeFi',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: true,
    is_public: true,
    like_count: 4500,
    view_count: 35000,
    created_at: '2023-11-01T06:00:00Z',
  },
  {
    id: 8,
    name: 'Talus',
    description: 'Layer 1 blockchain built with MoveVM for Smart Agents, enabling autonomous AI agents with onchain identities.',
    summary: 'L1 blockchain for Smart AI Agents',
    website_url: 'https://talus.network',
    tags: 'AI,Layer 1,Smart Agents',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: true,
    is_public: true,
    like_count: 2800,
    view_count: 19000,
    created_at: '2024-01-10T10:30:00Z',
  },
  {
    id: 9,
    name: 'Atoma',
    description: 'Decentralized AI inference network built on Sui providing verifiable, privacy-preserving AI computing through TEEs.',
    summary: 'Decentralized AI inference network',
    website_url: 'https://atoma.network',
    tags: 'AI,Privacy,TEE,Infrastructure',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: true,
    is_public: true,
    like_count: 2300,
    view_count: 16000,
    created_at: '2024-01-08T09:15:00Z',
  },
  {
    id: 10,
    name: 'Studio Mirai',
    description: 'Community-owned creative brand building innovative NFT experiences and Web3 products on Sui.',
    summary: 'Community-owned creative brand & NFT studio',
    website_url: 'https://blog.sm.xyz',
    tags: 'NFT,Creative,Music,Community',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: false,
    is_public: true,
    like_count: 1450,
    view_count: 10000,
    created_at: '2023-12-20T14:00:00Z',
  },
  {
    id: 11,
    name: 'TradePort',
    description: 'Leading multichain NFT marketplace operating on Sui and other chains with comprehensive trading analytics.',
    summary: 'Multichain NFT marketplace & developer platform',
    website_url: 'https://www.tradeport.xyz',
    tags: 'NFT,Marketplace,Multichain',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: true,
    is_public: true,
    like_count: 3100,
    view_count: 22000,
    created_at: '2023-10-15T05:00:00Z',
  },
  {
    id: 12,
    name: 'Super-B',
    description: 'Blockchain-powered social gaming platform with fast-paced mini-games and user-generated content creation.',
    summary: 'Social gaming platform with UGC',
    website_url: 'https://super-b.io',
    tags: 'Gaming,Social,UGC',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: false,
    is_public: true,
    like_count: 1680,
    view_count: 11000,
    created_at: '2024-01-25T12:30:00Z',
  },
  {
    id: 13,
    name: 'LumiWave',
    description: 'Blockchain-based IP platform revolutionizing the IP industry through transparent, efficient transactions.',
    summary: 'Blockchain IP management platform',
    website_url: 'https://lumiwavelab.com',
    tags: 'IP,Gaming,Platform',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: false,
    is_public: true,
    like_count: 920,
    view_count: 7000,
    created_at: '2024-02-05T11:45:00Z',
  },
  {
    id: 14,
    name: 'DoubleUp',
    description: 'Decentralized GambleFi casino platform combining traditional games with DeFi elements.',
    summary: 'Decentralized GambleFi casino',
    website_url: 'https://www.doubleup.fun',
    tags: 'GambleFi,DeFi,Gaming',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: false,
    is_public: true,
    like_count: 1340,
    view_count: 9500,
    created_at: '2024-01-30T10:00:00Z',
  },
  {
    id: 15,
    name: 'Pawtato Finance',
    description: 'Comprehensive onchain tracking and monitoring platform for Sui with advanced DeFi analytics.',
    summary: 'Onchain tracking platform',
    website_url: 'https://pawtato.finance',
    tags: 'Analytics,DeFi,Tracking',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: false,
    is_public: true,
    like_count: 780,
    view_count: 5500,
    created_at: '2024-02-10T13:20:00Z',
  },
  {
    id: 16,
    name: 'Rootlets',
    description: 'Companion NFT collection to Suilend featuring cute space pig characters.',
    summary: 'Companion NFT collection',
    website_url: 'https://rootlets.io',
    tags: 'NFT,Art,Community',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: false,
    is_public: true,
    like_count: 1120,
    view_count: 8000,
    created_at: '2024-01-18T07:45:00Z',
  },
  {
    id: 17,
    name: 'Suilend',
    description: 'Largest decentralized lending and borrowing protocol on Sui with over $1 billion TVL.',
    summary: 'Leading lending protocol with $1B+ TVL',
    website_url: 'https://suilend.fi',
    tags: 'DeFi,Lending,Staking,AMM',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: true,
    is_public: true,
    like_count: 5200,
    view_count: 40000,
    created_at: '2023-09-01T04:00:00Z',
  },
  {
    id: 18,
    name: 'DeepBook',
    description: 'Sui\'s native decentralized central limit order book serving as the foundational liquidity layer.',
    summary: 'Native CLOB & liquidity infrastructure',
    website_url: 'https://deepbook.tech',
    tags: 'DeFi,CLOB,Infrastructure,Trading',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: true,
    is_public: true,
    like_count: 4800,
    view_count: 32000,
    created_at: '2023-08-15T03:00:00Z',
  },
  {
    id: 19,
    name: 'SuiNS',
    description: 'Sui\'s decentralized naming service for human-readable .sui domain names.',
    summary: 'Decentralized naming service',
    website_url: 'https://suins.io',
    tags: 'Infrastructure,Identity,Naming',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: true,
    is_public: true,
    like_count: 3600,
    view_count: 28000,
    created_at: '2023-07-01T02:00:00Z',
  },
  {
    id: 20,
    name: 'Ika',
    description: 'World\'s fastest parallel MPC network built on Sui with unprecedented scalability.',
    summary: 'Fastest parallel MPC network',
    website_url: 'https://ika.xyz',
    tags: 'Infrastructure,MPC,Interoperability',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: true,
    is_public: true,
    like_count: 2650,
    view_count: 18000,
    created_at: '2024-01-12T08:30:00Z',
  },
  {
    id: 21,
    name: 'Noodles Finance',
    description: 'All-in-one DeFi platform built natively on Sui with token analysis and portfolio management.',
    summary: 'All-in-one DeFi platform',
    website_url: 'https://noodles.fi',
    tags: 'DeFi,Analytics,Trading',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: false,
    is_public: true,
    like_count: 1560,
    view_count: 11500,
    created_at: '2024-01-22T09:00:00Z',
  },
  {
    id: 22,
    name: 'Nightly',
    description: 'Multichain non-custodial wallet supporting Sui and other chains with Auto-Confirm feature.',
    summary: 'Multichain wallet with Auto-Confirm',
    website_url: 'https://nightly.app',
    tags: 'Wallet,Multichain,zkLogin',
    status: ModelsProjectStatus.ProjectStatusApproved,
    is_featured: false,
    is_public: true,
    like_count: 2100,
    view_count: 15500,
    created_at: '2023-12-05T06:30:00Z',
  }
];
*/

// Category icons
const categoryIcons: Record<string, LucideIcon> = {
  'Gaming': Gamepad2,
  'DeFi': Coins,
  'Infrastructure': Layers,
  'AI': Brain,
  'Storage': Database,
  'Wallet': Wallet,
  'NFT': Sparkles,
  'Marketplace': ShoppingBag,
};

// Categories will be fetched from API

// Featured Project Card Component with OG Preview
function FeaturedProjectCard({ project }: { project: DtoProjectResponse }) {
  const { metadata, loading } = useOGMetadata(project.website_url || null);
  
  const getCategoryIcon = (category: string): LucideIcon => {
    for (const [key, Icon] of Object.entries(categoryIcons)) {
      if (category.includes(key)) return Icon;
    }
    return Code;
  };

  return (
    <div className="bg-gradient-to-br from-purple-900/20 to-blue-900/20 backdrop-blur-xl rounded-3xl border border-purple-500/20 p-8 md:p-12">
      <div className="grid md:grid-cols-2 gap-8 items-center">
        <div>
          <h2 className="text-4xl font-bold text-white mb-4">
            {project.name}
          </h2>
          
          <p className="text-lg text-gray-300 mb-6">
            {metadata?.description || project.description}
          </p>
          
          <div className="flex flex-wrap gap-2 mb-6">
            {project.tags?.split(',').map((tag, i) => (
              <span key={i} className="px-3 py-1 bg-gray-800/50 rounded-full text-sm text-gray-300">
                {tag.trim()}
              </span>
            ))}
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              <span className="text-white font-semibold">
                {(project.like_count || 0).toLocaleString()} likes
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-400" />
              <span className="text-white font-semibold">
                {((project.view_count || 0) / 1000).toFixed(1)}K views
              </span>
            </div>
          </div>
          
          {project.website_url && (
            <a
              href={project.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold rounded-xl transition-all"
            >
              Visit Project
              <ArrowRight className="w-4 h-4" />
            </a>
          )}
        </div>
        
        <div className="relative h-64 md:h-80 bg-gradient-to-br from-purple-900/40 to-blue-900/40 rounded-2xl overflow-hidden">
          {metadata?.image ? (
            <div className="relative w-full h-full">
              <img 
                src={metadata.image} 
                alt={project.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent" />
              
              {/* Site info overlay */}
              {metadata.siteName && (
                <div className="absolute bottom-4 left-4 flex items-center gap-2">
                  {metadata.favicon && (
                    <img 
                      src={metadata.favicon}
                      alt=""
                      className="w-6 h-6 rounded"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  )}
                  <span className="text-white text-sm font-medium bg-black/50 px-2 py-1 rounded">
                    {metadata.siteName}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              {loading ? (
                <Loader2 className="w-16 h-16 text-purple-400 animate-spin" />
              ) : metadata?.favicon ? (
                <div className="flex flex-col items-center gap-4">
                  <img 
                    src={metadata.favicon}
                    alt=""
                    className="w-24 h-24 rounded-xl"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  {metadata.siteName && (
                    <span className="text-sm text-gray-400 font-medium">
                      {metadata.siteName}
                    </span>
                  )}
                </div>
              ) : (
                (() => {
                  const Icon = getCategoryIcon(project.tags?.split(',')[0] || '');
                  return <Icon className="w-32 h-32 text-purple-400" />;
                })()
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentFeaturedIndex, setCurrentFeaturedIndex] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(true);
  const [projects, setProjects] = useState<DtoProjectResponse[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);

  // Fetch projects from API
  const fetchProjects = useCallback(async (pageNum: number, append: boolean = false) => {
    try {
      if (!append) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);
      
      const params = new URLSearchParams({
        search: searchTerm,
        category: selectedCategory,
        page: pageNum.toString(),
        perPage: '12',
      });
      
      const response = await fetch(`/api/projects/mock?${params}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch projects');
      }
      
      const data = await response.json();
      
      if (data.success && data.data) {
        if (append) {
          setProjects(prev => [...prev, ...data.data.projects]);
        } else {
          setProjects(data.data.projects);
        }
        setCategories(['All', ...data.data.categories]);
        setHasMore(data.data.pagination.hasNext);
      }
    } catch (err) {
      console.error('Failed to fetch projects:', err);
      if (!append) {
        setError('Unable to load projects. Please try again.');
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [searchTerm, selectedCategory]);

  // Initial fetch and search/filter changes
  useEffect(() => {
    setPage(1);
    setProjects([]);
    fetchProjects(1, false);
  }, [searchTerm, selectedCategory]);

  // Load more function for infinite scroll
  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchProjects(nextPage, true);
    }
  }, [page, loadingMore, hasMore, fetchProjects]);

  // Use infinite scroll hook
  const lastProjectRef = useInfiniteScroll({
    loading: loadingMore,
    hasMore,
    onLoadMore: loadMore,
    threshold: 200
  });
  
  const featuredProjects = projects.filter(p => p.is_featured);
  const regularProjects = projects;

  // Reset index when featured projects change
  useEffect(() => {
    if (currentFeaturedIndex >= featuredProjects.length) {
      setCurrentFeaturedIndex(0);
    }
  }, [featuredProjects.length, currentFeaturedIndex]);

  // Auto-play carousel
  useEffect(() => {
    if (!isAutoPlaying || featuredProjects.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentFeaturedIndex((prev) => (prev + 1) % featuredProjects.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, featuredProjects.length]);

  const handlePrevious = (): void => {
    setIsAutoPlaying(false);
    setCurrentFeaturedIndex((prev) => 
      prev === 0 ? featuredProjects.length - 1 : prev - 1
    );
  };

  const handleNext = (): void => {
    setIsAutoPlaying(false);
    setCurrentFeaturedIndex((prev) => (prev + 1) % featuredProjects.length);
  };

  // Get icon for category (moved to top-level for reusability)
  const getCategoryIcon = (category: string): LucideIcon => {
    for (const [key, Icon] of Object.entries(categoryIcons)) {
      if (category.includes(key)) return Icon;
    }
    return Code;
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-purple-600/30 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600/30 to-blue-600/30 backdrop-blur-md border border-purple-500/30 rounded-full mb-6">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <span className="text-sm font-medium text-purple-300">Discover the Sui Ecosystem</span>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-bold mb-4">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">
                Sui Projects Gallery
              </span>
            </h1>
            
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Explore cutting-edge applications building the future on Sui blockchain
            </p>
          </motion.div>

          {/* Loading State for Featured Projects */}
          {loading && (
            <div className="mb-16">
              <div className="bg-gradient-to-br from-purple-900/20 to-blue-900/20 backdrop-blur-xl rounded-3xl border border-purple-500/20 p-8 md:p-12 animate-pulse">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div>
                    <div className="h-10 bg-gray-700 rounded mb-4 w-3/4" />
                    <div className="h-6 bg-gray-700 rounded mb-2" />
                    <div className="h-6 bg-gray-700 rounded mb-6 w-5/6" />
                    <div className="flex gap-2 mb-6">
                      <div className="h-8 w-20 bg-gray-700 rounded-full" />
                      <div className="h-8 w-20 bg-gray-700 rounded-full" />
                      <div className="h-8 w-20 bg-gray-700 rounded-full" />
                    </div>
                  </div>
                  <div className="h-64 md:h-80 bg-gray-700 rounded-2xl" />
                </div>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="mb-16">
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 text-center">
                <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                <p className="text-red-400 text-lg mb-4">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {/* Featured Project Carousel */}
          {!loading && !error && featuredProjects.length > 0 && featuredProjects[currentFeaturedIndex] && (
            <div className="mb-16">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentFeaturedIndex}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                  className="relative"
                >
                  <FeaturedProjectCard project={featuredProjects[currentFeaturedIndex]} />
                </motion.div>
              </AnimatePresence>

              {/* Carousel Controls */}
              <div className="flex items-center justify-center gap-4 mt-6">
                <button
                  onClick={handlePrevious}
                  className="p-2 bg-gray-800/50 hover:bg-gray-700/50 rounded-lg transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-white" />
                </button>
                
                <div className="flex items-center gap-2">
                  {featuredProjects.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setIsAutoPlaying(false);
                        setCurrentFeaturedIndex(idx);
                      }}
                      className={`transition-all ${
                        idx === currentFeaturedIndex
                          ? 'w-8 h-2 bg-purple-500'
                          : 'w-2 h-2 bg-gray-600 hover:bg-gray-500'
                      } rounded-full`}
                    />
                  ))}
                </div>
                
                <button
                  onClick={handleNext}
                  className="p-2 bg-gray-800/50 hover:bg-gray-700/50 rounded-lg transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>
          )}

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative max-w-2xl mx-auto mb-8"
          >
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-6 py-4 pl-14 bg-gray-900/50 backdrop-blur-md border border-gray-800 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
            />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          </motion.div>

          {/* Category Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap justify-center gap-3 mb-12"
          >
            {categories.slice(0, 9).map((category) => {
              const Icon = category === 'All' ? Layers : getCategoryIcon(category);
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all ${
                    selectedCategory === category
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                      : 'bg-gray-900/50 text-gray-400 hover:bg-gray-800/50 border border-gray-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {category}
                </button>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="relative z-10 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          {/* Loading Grid */}
          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, index) => (
                <div key={index} className="bg-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-800 p-6 animate-pulse">
                  <div className="h-40 bg-gray-700 rounded-xl mb-4" />
                  <div className="h-6 bg-gray-700 rounded mb-2" />
                  <div className="h-4 bg-gray-700 rounded w-3/4 mb-4" />
                  <div className="flex gap-2">
                    <div className="h-6 w-16 bg-gray-700 rounded-full" />
                    <div className="h-6 w-16 bg-gray-700 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Projects Grid */}
          {!loading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {regularProjects.map((project, index) => (
                <div
                  key={project.id}
                  ref={index === regularProjects.length - 1 ? lastProjectRef : null}
                >
                  <ProjectCardWithPreview
                    project={project}
                    index={index}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && projects.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <div className="w-24 h-24 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-12 h-12 text-gray-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-400 mb-2">No projects found</h3>
              <p className="text-gray-500">Try adjusting your search or filters</p>
            </motion.div>
          )}

          {/* Loading More Indicator */}
          {loadingMore && (
            <div className="flex justify-center items-center py-12">
              <div className="flex items-center gap-3">
                <Loader2 className="w-6 h-6 text-purple-400 animate-spin" />
                <span className="text-gray-400">Loading more projects...</span>
              </div>
            </div>
          )}

          {/* Load More Button (Fallback) */}
          {!loading && !loadingMore && hasMore && projects.length > 0 && (
            <div className="flex justify-center py-8">
              <button
                onClick={loadMore}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold rounded-xl transition-all flex items-center gap-2"
              >
                Load More Projects
                <Loader2 className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* End of List */}
          {!loading && !loadingMore && !hasMore && projects.length > 0 && (
            <div className="text-center py-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800/50 rounded-full">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <p className="text-gray-400">You've reached the end of the list</p>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}