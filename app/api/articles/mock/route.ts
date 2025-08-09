import { NextResponse } from 'next/server';

// Mock articles data for demo site
const mockArticles = [
  {
    id: 1,
    title: 'Introduction to Sui Move Programming',
    description: 'Learn the fundamentals of Move programming language and how to build smart contracts on Sui blockchain.',
    content: 'Sui Move is a powerful programming language designed specifically for blockchain development...',
    thumbnail_url: 'https://picsum.photos/600/400?random=101',
    link: '/articles/intro-sui-move',
    published_at: '2024-02-15T10:00:00Z',
    created_at: '2024-02-15T10:00:00Z',
    view_count: 245,
    like_count: 42,
    comment_count: 8,
    categories: [
      { id: 1, name: 'Development', color: '#3B82F6' }
    ],
    authors: [
      { username: 'alice_dev', name: 'Alice Chen' }
    ],
    status: 'published',
    difficulty: 'beginner',
    reading_time: 8,
    tags: ['Move', 'Smart Contracts', 'Sui']
  },
  {
    id: 2,
    title: 'Building DeFi Applications on Sui',
    description: 'A comprehensive guide to creating decentralized finance applications using Sui blockchain features.',
    content: 'DeFi on Sui offers unique advantages with its object-centric model...',
    thumbnail_url: 'https://picsum.photos/600/400?random=102',
    link: '/articles/defi-on-sui',
    published_at: '2024-02-14T09:00:00Z',
    created_at: '2024-02-14T09:00:00Z',
    view_count: 189,
    like_count: 35,
    comment_count: 12,
    categories: [
      { id: 2, name: 'DeFi', color: '#8B5CF6' }
    ],
    authors: [
      { username: 'bob_defi', name: 'Bob Johnson' }
    ],
    status: 'published',
    difficulty: 'intermediate',
    reading_time: 12,
    tags: ['DeFi', 'AMM', 'Lending']
  },
  {
    id: 3,
    title: 'Sui Object Model Explained',
    description: 'Understanding the revolutionary object-centric data model that makes Sui unique.',
    content: 'The Sui object model represents a paradigm shift in blockchain architecture...',
    thumbnail_url: 'https://picsum.photos/600/400?random=103',
    link: '/articles/sui-object-model',
    published_at: '2024-02-13T14:00:00Z',
    created_at: '2024-02-13T14:00:00Z',
    view_count: 312,
    like_count: 58,
    comment_count: 15,
    categories: [
      { id: 3, name: 'Architecture', color: '#10B981' }
    ],
    authors: [
      { username: 'charlie_arch', name: 'Charlie Kim' }
    ],
    status: 'published',
    difficulty: 'advanced',
    reading_time: 15,
    tags: ['Objects', 'Architecture', 'Core Concepts']
  },
  {
    id: 4,
    title: 'NFT Development on Sui',
    description: 'Create and manage NFT collections with Sui\'s unique features for digital assets.',
    content: 'NFTs on Sui benefit from true ownership and parallel processing...',
    thumbnail_url: 'https://picsum.photos/600/400?random=104',
    link: '/articles/nft-development',
    published_at: '2024-02-12T11:30:00Z',
    created_at: '2024-02-12T11:30:00Z',
    view_count: 156,
    like_count: 28,
    comment_count: 6,
    categories: [
      { id: 4, name: 'NFTs', color: '#F59E0B' }
    ],
    authors: [
      { username: 'diana_nft', name: 'Diana Lee' }
    ],
    status: 'published',
    difficulty: 'intermediate',
    reading_time: 10,
    tags: ['NFT', 'Digital Assets', 'Collections']
  },
  {
    id: 5,
    title: 'Gas Optimization Techniques',
    description: 'Best practices for optimizing gas consumption in your Sui smart contracts.',
    content: 'Efficient gas usage is crucial for scalable applications...',
    thumbnail_url: 'https://picsum.photos/600/400?random=105',
    link: '/articles/gas-optimization',
    published_at: '2024-02-11T16:00:00Z',
    created_at: '2024-02-11T16:00:00Z',
    view_count: 198,
    like_count: 44,
    comment_count: 9,
    categories: [
      { id: 1, name: 'Development', color: '#3B82F6' }
    ],
    authors: [
      { username: 'evan_opt', name: 'Evan Park' }
    ],
    status: 'published',
    difficulty: 'advanced',
    reading_time: 14,
    tags: ['Gas', 'Optimization', 'Performance']
  },
  {
    id: 6,
    title: 'Sui Wallet Integration Guide',
    description: 'Step-by-step tutorial on integrating Sui wallets into your dApp.',
    content: 'Wallet integration is the first step in building user-facing applications...',
    thumbnail_url: 'https://picsum.photos/600/400?random=106',
    link: '/articles/wallet-integration',
    published_at: '2024-02-10T13:00:00Z',
    created_at: '2024-02-10T13:00:00Z',
    view_count: 267,
    like_count: 51,
    comment_count: 11,
    categories: [
      { id: 1, name: 'Development', color: '#3B82F6' }
    ],
    authors: [
      { username: 'fiona_wallet', name: 'Fiona Wang' }
    ],
    status: 'published',
    difficulty: 'beginner',
    reading_time: 7,
    tags: ['Wallet', 'Integration', 'dApp']
  }
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  
  // Parse query parameters
  const page = parseInt(searchParams.get('page') || '1');
  const perPage = parseInt(searchParams.get('perPage') || '6');
  const status = searchParams.get('status') || 'published';
  const sort = searchParams.get('sort') || 'created_at';
  const order = searchParams.get('order') || 'desc';
  
  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 200));
  
  // Filter by status
  let filteredArticles = [...mockArticles];
  if (status) {
    filteredArticles = filteredArticles.filter(article => article.status === status);
  }
  
  // Sort articles
  filteredArticles.sort((a, b) => {
    let compareValue = 0;
    switch (sort) {
      case 'created_at':
      case 'published_at':
        compareValue = new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
        break;
      case 'view_count':
        compareValue = b.view_count - a.view_count;
        break;
      case 'like_count':
        compareValue = b.like_count - a.like_count;
        break;
      default:
        compareValue = 0;
    }
    return order === 'desc' ? compareValue : -compareValue;
  });
  
  // Add some random variation to counts
  filteredArticles = filteredArticles.map(article => ({
    ...article,
    view_count: article.view_count + Math.floor(Math.random() * 5),
    like_count: article.like_count + Math.floor(Math.random() * 2),
  }));
  
  // Pagination
  const totalItems = filteredArticles.length;
  const totalPages = Math.ceil(totalItems / perPage);
  const startIndex = (page - 1) * perPage;
  const endIndex = startIndex + perPage;
  const paginatedArticles = filteredArticles.slice(startIndex, endIndex);
  
  return NextResponse.json({
    success: true,
    data: {
      data: paginatedArticles,
      meta: {
        total: totalItems,
        total_pages: totalPages,
        page,
        per_page: perPage,
        has_next: page < totalPages,
        has_prev: page > 1,
      }
    },
    timestamp: new Date().toISOString(),
  });
}