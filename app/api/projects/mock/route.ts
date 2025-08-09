import { NextResponse } from 'next/server';
import { DtoProjectResponse, ModelsProjectStatus } from '@/src/infrastructure/api/generated/models';

// Mock projects data for demo site - all projects with realistic demo numbers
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
    like_count: 24,
    view_count: 150,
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
    like_count: 18,
    view_count: 120,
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
    like_count: 16,
    view_count: 98,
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
    like_count: 32,
    view_count: 250,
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
    like_count: 21,
    view_count: 140,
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
    like_count: 8,
    view_count: 65,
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
    like_count: 45,
    view_count: 350,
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
    like_count: 28,
    view_count: 190,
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
    like_count: 23,
    view_count: 160,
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
    like_count: 14,
    view_count: 100,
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
    like_count: 31,
    view_count: 220,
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
    like_count: 16,
    view_count: 110,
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
    like_count: 9,
    view_count: 70,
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
    like_count: 13,
    view_count: 95,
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
    like_count: 7,
    view_count: 55,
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
    like_count: 11,
    view_count: 80,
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
    like_count: 52,
    view_count: 400,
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
    like_count: 48,
    view_count: 320,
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
    like_count: 36,
    view_count: 280,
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
    like_count: 26,
    view_count: 180,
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
    like_count: 15,
    view_count: 115,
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
    like_count: 21,
    view_count: 155,
    created_at: '2023-12-05T06:30:00Z',
  },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  
  // Parse query parameters
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'All';
  const page = parseInt(searchParams.get('page') || '1');
  const perPage = parseInt(searchParams.get('perPage') || '12');
  const featured = searchParams.get('featured') === 'true';
  
  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 200));
  
  // Filter projects
  let filteredProjects = [...mockProjects];
  
  // Search filter
  if (search) {
    filteredProjects = filteredProjects.filter(project => 
      project.name?.toLowerCase().includes(search.toLowerCase()) ||
      project.description?.toLowerCase().includes(search.toLowerCase()) ||
      project.summary?.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  // Category filter
  if (category && category !== 'All') {
    filteredProjects = filteredProjects.filter(project =>
      project.tags?.includes(category)
    );
  }
  
  // Featured filter
  if (featured) {
    filteredProjects = filteredProjects.filter(project => project.is_featured);
  }
  
  // Add some random variation to view counts
  filteredProjects = filteredProjects.map(project => ({
    ...project,
    view_count: (project.view_count || 0) + Math.floor(Math.random() * 10),
    like_count: (project.like_count || 0) + Math.floor(Math.random() * 3),
  }));
  
  // Pagination
  const totalItems = filteredProjects.length;
  const totalPages = Math.ceil(totalItems / perPage);
  const startIndex = (page - 1) * perPage;
  const endIndex = startIndex + perPage;
  const paginatedProjects = filteredProjects.slice(startIndex, endIndex);
  
  // Extract categories for filters
  const allCategories = new Set<string>();
  mockProjects.forEach(project => {
    project.tags?.split(',').forEach(tag => {
      allCategories.add(tag.trim());
    });
  });
  
  return NextResponse.json({
    success: true,
    data: {
      projects: paginatedProjects,
      categories: Array.from(allCategories),
      pagination: {
        page,
        perPage,
        totalItems,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
      stats: {
        total: mockProjects.length,
        featured: mockProjects.filter(p => p.is_featured).length,
        opensource: mockProjects.filter(p => p.is_opensource).length,
      },
    },
    timestamp: new Date().toISOString(),
  });
}