import { ArticleResponse, ArticleCategory, ArticleLanguage, ArticleType } from '@/types/article';
import { UserResponse } from '@/types/user';

// Mock user for articles
const mockAuthor: UserResponse = {
  id: 1,
  username: 'Steve_4P',
  email: 'steve@fourpillars.io',
  profile: null,
  role: 'contributor',
  provider: 'twitter',
  created_at: '2024-01-01T00:00:00Z',
  twitter_username: 'Steve_4P',
  wallet_address: null,
  bio: 'Research Analyst at Four Pillars',
};

const mockTranslator: UserResponse = {
  id: 2,
  username: 'Suiverse',
  email: 'contact@suiverse.org',
  profile: null,
  role: 'contributor',
  provider: 'twitter',
  created_at: '2024-01-01T00:00:00Z',
  twitter_username: 'suiverse_101',
  wallet_address: null,
  bio: 'Official Suiverse account',
};

const jayAuthor: UserResponse = {
  id: 3,
  username: 'JayLovesPotato',
  email: 'jay@fourpillars.io',
  profile: null,
  role: 'contributor',
  provider: 'twitter',
  created_at: '2024-01-01T00:00:00Z',
  twitter_username: 'JayLovesPotato',
  wallet_address: null,
  bio: 'Research Analyst at Four Pillars',
};

// Mock articles data
export const mockArticles: ArticleResponse[] = [
  // Korean External Articles
  {
    article_id: 1,
    title: '블록체인 대중화를 위한 수이의 전략',
    description: '수이 네트워크가 블록체인 대중화를 위해 추진하는 혁신적인 전략과 기술적 접근 방식을 심층 분석합니다.',
    content: '',
    author: mockAuthor,
    translator: mockTranslator,
    original_link: 'https://4pillars.io/ko/articles/suis-strategy-for-blockchain-mass-adoption',
    image_url: 'https://4pillars.io/_next/image?url=https%3A%2F%2Ffourpillars-public.s3.ap-northeast-2.amazonaws.com%2Farticles%2F95%2FzkLogin-01.webp&w=3840&q=75',
    category: ArticleCategory.BUSINESS_STRATEGY,
    language: ArticleLanguage.KO,
    publisher: 'Four Pillars',
    slug: 'suis-strategy-for-blockchain-mass-adoption-kr',
    hearts: 42,
    created_at: 1735000000,
    updated_at: 1735000000,
    tags: ['blockchain', 'mass-adoption', 'strategy', 'zkLogin'],
    series_id: null,
    is_hearted: false,
    type: ArticleType.EXTERNAL,
  },
  {
    article_id: 2,
    title: '수이 네트워크: 새로운 레이어1이 필요한 이유',
    description: '기존 블록체인의 한계를 극복하고 새로운 패러다임을 제시하는 수이 네트워크의 핵심 기술과 비전을 소개합니다.',
    content: '',
    author: mockAuthor,
    translator: mockTranslator,
    original_link: 'https://4pillars.io/ko/articles/sui-network',
    image_url: 'https://4pillars.io/_next/image?url=https%3A%2F%2Fmuycfsrwjjlylklhfgho.supabase.co%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fimages%2F1710160775091.png&w=3840&q=75',
    category: ArticleCategory.TECHNOLOGY,
    language: ArticleLanguage.KO,
    publisher: 'Four Pillars',
    slug: 'sui-network-kr',
    hearts: 38,
    created_at: 1734000000,
    updated_at: 1734000000,
    tags: ['layer1', 'technology', 'consensus', 'architecture'],
    series_id: null,
    is_hearted: false,
    type: ArticleType.EXTERNAL,
  },
  {
    article_id: 3,
    title: '블루핀 프로로 알아보는 플래그십 디앱의 이상향',
    description: '수이 생태계의 대표 DEX인 블루핀 프로를 통해 플래그십 디앱이 갖춰야 할 조건과 성공 요인을 분석합니다.',
    content: '',
    author: mockAuthor,
    translator: mockTranslator,
    original_link: 'https://4pillars.io/ko/issues/exploring-the-ideal-of-a-flagship-dapp-through-bluefinpro',
    image_url: 'https://4pillars.io/_next/image?url=https%3A%2F%2Fpvqzbubisqiqxdolbyuc.supabase.co%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fimages%2F1749543811426&w=1920&q=75',
    category: ArticleCategory.ECOSYSTEM,
    language: ArticleLanguage.KO,
    publisher: 'Four Pillars',
    slug: 'exploring-flagship-dapp-bluefinpro-kr',
    hearts: 35,
    created_at: 1733500000,
    updated_at: 1733500000,
    tags: ['defi', 'dex', 'bluefin', 'ecosystem'],
    series_id: null,
    is_hearted: true,
    type: ArticleType.EXTERNAL,
  },
  {
    article_id: 4,
    title: '문제는 레이턴시야, 이 바보야, 미스티세티가 가져올 변화들',
    description: '수이의 새로운 컨센서스 메커니즘인 미스티세티가 블록체인 레이턴시 문제를 어떻게 해결하는지 기술적으로 분석합니다.',
    content: '',
    author: mockAuthor,
    translator: mockTranslator,
    original_link: 'https://4pillars.io/ko/issues/mysticeti-change-it-will-bring',
    image_url: 'https://4pillars.io/_next/image?url=https%3A%2F%2Fpvqzbubisqiqxdolbyuc.supabase.co%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fimages%2F1725321838996&w=1920&q=75',
    category: ArticleCategory.TECHNOLOGY,
    language: ArticleLanguage.KO,
    publisher: 'Four Pillars',
    slug: 'mysticeti-latency-revolution-kr',
    hearts: 52,
    created_at: 1733000000,
    updated_at: 1733000000,
    tags: ['mysticeti', 'consensus', 'latency', 'performance'],
    series_id: null,
    is_hearted: false,
    type: ArticleType.EXTERNAL,
  },
  {
    article_id: 5,
    title: '딥북의 사례로 알아보는 \'왜 수이인가?\'',
    description: '수이의 네이티브 오더북 딥북을 통해 수이가 다른 블록체인과 차별화되는 핵심 경쟁력을 살펴봅니다.',
    content: '',
    author: mockAuthor,
    translator: mockTranslator,
    original_link: 'https://4pillars.io/ko/issues/why-sui-why-deepbook',
    image_url: 'https://4pillars.io/_next/image?url=https%3A%2F%2Fpvqzbubisqiqxdolbyuc.supabase.co%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fimages%2F1728558157680&w=1920&q=75',
    category: ArticleCategory.ECOSYSTEM,
    language: ArticleLanguage.KO,
    publisher: 'Four Pillars',
    slug: 'why-sui-deepbook-case-kr',
    hearts: 48,
    created_at: 1732500000,
    updated_at: 1732500000,
    tags: ['deepbook', 'orderbook', 'defi', 'infrastructure'],
    series_id: null,
    is_hearted: true,
    type: ArticleType.EXTERNAL,
  },
  {
    article_id: 6,
    title: '모바일 디바이스 - 더 넓은 채택을 위한 새로운 챕터',
    description: '모바일 환경에서의 블록체인 사용성을 혁신하는 수이의 접근 방식과 미래 전망을 탐구합니다.',
    content: '',
    author: jayAuthor,
    translator: mockTranslator,
    original_link: 'https://4pillars.io/ko/issues/mobile-device-the-new-chapter-for-broader-adoption',
    image_url: 'https://4pillars.io/_next/image?url=https%3A%2F%2Fpvqzbubisqiqxdolbyuc.supabase.co%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fimages%2F1728979740419&w=1920&q=75',
    category: ArticleCategory.TECHNOLOGY,
    language: ArticleLanguage.KO,
    publisher: 'Four Pillars',
    slug: 'mobile-device-broader-adoption-kr',
    hearts: 31,
    created_at: 1732000000,
    updated_at: 1732000000,
    tags: ['mobile', 'adoption', 'ux', 'wallet'],
    series_id: null,
    is_hearted: false,
    type: ArticleType.EXTERNAL,
  },
  {
    article_id: 7,
    title: '월루스가 기존 스토리지 프로토콜과 다른 이유',
    description: '수이의 분산 스토리지 솔루션 월루스의 혁신적인 아키텍처와 기존 솔루션 대비 차별점을 기술적으로 분석합니다.',
    content: '',
    author: mockAuthor,
    translator: mockTranslator,
    original_link: 'https://4pillars.io/ko/issues/how-walrus-differs-from-existing-storage-protocols',
    image_url: 'https://4pillars.io/_next/image?url=https%3A%2F%2Fpvqzbubisqiqxdolbyuc.supabase.co%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fimages%2F1739780747919&w=1920&q=75',
    category: ArticleCategory.TECHNOLOGY,
    language: ArticleLanguage.KO,
    publisher: 'Four Pillars',
    slug: 'walrus-storage-protocol-difference-kr',
    hearts: 44,
    created_at: 1731500000,
    updated_at: 1731500000,
    tags: ['walrus', 'storage', 'infrastructure', 'decentralized'],
    series_id: null,
    is_hearted: false,
    type: ArticleType.EXTERNAL,
  },

  // English Articles
  {
    article_id: 8,
    title: 'Sui\'s Strategy for Blockchain Mass Adoption',
    description: 'An in-depth analysis of Sui Network\'s innovative strategies and technical approaches for blockchain mass adoption.',
    content: '',
    author: mockAuthor,
    translator: mockTranslator,
    original_link: 'https://4pillars.io/en/articles/suis-strategy-for-blockchain-mass-adoption',
    image_url: 'https://4pillars.io/_next/image?url=https%3A%2F%2Ffourpillars-public.s3.ap-northeast-2.amazonaws.com%2Farticles%2F95%2FzkLogin-01.webp&w=3840&q=75',
    category: ArticleCategory.BUSINESS_STRATEGY,
    language: ArticleLanguage.EN,
    publisher: 'Four Pillars',
    slug: 'suis-strategy-for-blockchain-mass-adoption',
    hearts: 56,
    created_at: 1735000000,
    updated_at: 1735000000,
    tags: ['blockchain', 'mass-adoption', 'strategy', 'zkLogin'],
    series_id: null,
    is_hearted: false,
    type: ArticleType.EXTERNAL,
  },
  {
    article_id: 9,
    title: 'Sui: Why Do We Need Another Layer 1?',
    description: 'Exploring the core technologies and vision of Sui Network that overcome the limitations of existing blockchains.',
    content: '',
    author: mockAuthor,
    translator: mockTranslator,
    original_link: 'https://4pillars.io/en/articles/sui-network',
    image_url: 'https://4pillars.io/_next/image?url=https%3A%2F%2Fmuycfsrwjjlylklhfgho.supabase.co%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fimages%2F1710160775091.png&w=3840&q=75',
    category: ArticleCategory.TECHNOLOGY,
    language: ArticleLanguage.EN,
    publisher: 'Four Pillars',
    slug: 'sui-network-why-another-layer1',
    hearts: 62,
    created_at: 1734000000,
    updated_at: 1734000000,
    tags: ['layer1', 'technology', 'consensus', 'architecture'],
    series_id: null,
    is_hearted: true,
    type: ArticleType.EXTERNAL,
  },
  {
    article_id: 10,
    title: 'Exploring the Ideal of a Flagship dApp Through Bluefin Pro',
    description: 'Analyzing the conditions and success factors of flagship dApps through Bluefin Pro, the leading DEX in the Sui ecosystem.',
    content: '',
    author: mockAuthor,
    translator: mockTranslator,
    original_link: 'https://4pillars.io/en/issues/exploring-the-ideal-of-a-flagship-dapp-through-bluefinpro',
    image_url: 'https://4pillars.io/_next/image?url=https%3A%2F%2Fpvqzbubisqiqxdolbyuc.supabase.co%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fimages%2F1749543811426&w=1920&q=75',
    category: ArticleCategory.ECOSYSTEM,
    language: ArticleLanguage.EN,
    publisher: 'Four Pillars',
    slug: 'exploring-flagship-dapp-bluefinpro',
    hearts: 47,
    created_at: 1733500000,
    updated_at: 1733500000,
    tags: ['defi', 'dex', 'bluefin', 'ecosystem'],
    series_id: null,
    is_hearted: false,
    type: ArticleType.EXTERNAL,
  },
  {
    article_id: 11,
    title: 'It\'s the latency, you stupid! Changes that Mysticeti will bring',
    description: 'Technical analysis of how Sui\'s new consensus mechanism Mysticeti solves blockchain latency issues.',
    content: '',
    author: mockAuthor,
    translator: mockTranslator,
    original_link: 'https://4pillars.io/en/issues/mysticeti-change-it-will-bring',
    image_url: 'https://4pillars.io/_next/image?url=https%3A%2F%2Fpvqzbubisqiqxdolbyuc.supabase.co%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fimages%2F1725321838996&w=1920&q=75',
    category: ArticleCategory.TECHNOLOGY,
    language: ArticleLanguage.EN,
    publisher: 'Four Pillars',
    slug: 'mysticeti-latency-revolution',
    hearts: 68,
    created_at: 1733000000,
    updated_at: 1733000000,
    tags: ['mysticeti', 'consensus', 'latency', 'performance'],
    series_id: null,
    is_hearted: true,
    type: ArticleType.EXTERNAL,
  },
  {
    article_id: 12,
    title: 'Why Sui? Understanding Through the Case of DeepBook',
    description: 'Examining Sui\'s core competitive advantages through its native order book DeepBook.',
    content: '',
    author: mockAuthor,
    translator: mockTranslator,
    original_link: 'https://4pillars.io/en/issues/why-sui-why-deepbook',
    image_url: 'https://4pillars.io/_next/image?url=https%3A%2F%2Fpvqzbubisqiqxdolbyuc.supabase.co%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fimages%2F1728558157680&w=1920&q=75',
    category: ArticleCategory.ECOSYSTEM,
    language: ArticleLanguage.EN,
    publisher: 'Four Pillars',
    slug: 'why-sui-deepbook-case',
    hearts: 59,
    created_at: 1732500000,
    updated_at: 1732500000,
    tags: ['deepbook', 'orderbook', 'defi', 'infrastructure'],
    series_id: null,
    is_hearted: false,
    type: ArticleType.EXTERNAL,
  },
  {
    article_id: 13,
    title: 'Mobile Device - The New Chapter for Broader Adoption',
    description: 'Exploring Sui\'s approach to revolutionizing blockchain usability in mobile environments and future prospects.',
    content: '',
    author: jayAuthor,
    translator: mockTranslator,
    original_link: 'https://4pillars.io/en/issues/mobile-device-the-new-chapter-for-broader-adoption',
    image_url: 'https://4pillars.io/_next/image?url=https%3A%2F%2Fpvqzbubisqiqxdolbyuc.supabase.co%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fimages%2F1728979740419&w=1920&q=75',
    category: ArticleCategory.TECHNOLOGY,
    language: ArticleLanguage.EN,
    publisher: 'Four Pillars',
    slug: 'mobile-device-broader-adoption',
    hearts: 41,
    created_at: 1732000000,
    updated_at: 1732000000,
    tags: ['mobile', 'adoption', 'ux', 'wallet'],
    series_id: null,
    is_hearted: true,
    type: ArticleType.EXTERNAL,
  },
  {
    article_id: 14,
    title: 'How Walrus Differs from Existing Storage Protocols',
    description: 'Technical analysis of Walrus\'s innovative architecture and its differentiation from existing storage solutions.',
    content: '',
    author: mockAuthor,
    translator: mockTranslator,
    original_link: 'https://4pillars.io/en/issues/how-walrus-differs-from-existing-storage-protocols',
    image_url: 'https://4pillars.io/_next/image?url=https%3A%2F%2Fpvqzbubisqiqxdolbyuc.supabase.co%2Fstorage%2Fv1%2Fobject%2Fpublic%2Fimages%2F1739780747919&w=1920&q=75',
    category: ArticleCategory.TECHNOLOGY,
    language: ArticleLanguage.EN,
    publisher: 'Four Pillars',
    slug: 'walrus-storage-protocol-difference',
    hearts: 54,
    created_at: 1731500000,
    updated_at: 1731500000,
    tags: ['walrus', 'storage', 'infrastructure', 'decentralized'],
    series_id: null,
    is_hearted: false,
    type: ArticleType.EXTERNAL,
  },

  // Additional Featured Articles
  {
    article_id: 15,
    title: 'The Rise of SuiNS: Building the Identity Layer',
    description: 'How Sui Name Service is creating a comprehensive identity infrastructure for the Sui ecosystem.',
    content: '',
    author: mockAuthor,
    translator: null,
    original_link: 'https://example.com/suins-identity-layer',
    image_url: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=1920&q=80',
    category: ArticleCategory.ECOSYSTEM,
    language: ArticleLanguage.EN,
    publisher: 'SuiVerse',
    slug: 'suins-identity-layer',
    hearts: 73,
    created_at: 1734500000,
    updated_at: 1734500000,
    tags: ['suins', 'identity', 'naming', 'infrastructure'],
    series_id: null,
    is_hearted: true,
    type: ArticleType.EXTERNAL,
  },
  {
    article_id: 16,
    title: 'Understanding Object-Centric Design in Move',
    description: 'Deep dive into Move\'s object-centric programming model and its advantages for building secure smart contracts.',
    content: '',
    author: mockAuthor,
    translator: null,
    original_link: 'https://example.com/move-object-centric',
    image_url: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=1920&q=80',
    category: ArticleCategory.TECHNOLOGY,
    language: ArticleLanguage.EN,
    publisher: 'SuiVerse',
    slug: 'move-object-centric-design',
    hearts: 89,
    created_at: 1734800000,
    updated_at: 1734800000,
    tags: ['move', 'programming', 'smart-contracts', 'object-centric'],
    series_id: null,
    is_hearted: false,
    type: ArticleType.EXTERNAL,
  },
  {
    article_id: 17,
    title: 'Sui\'s Gaming Revolution: From AAA to Indie',
    description: 'Exploring how Sui\'s technology stack is enabling a new generation of blockchain games.',
    content: '',
    author: jayAuthor,
    translator: null,
    original_link: 'https://example.com/sui-gaming-revolution',
    image_url: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=1920&q=80',
    category: ArticleCategory.ECOSYSTEM,
    language: ArticleLanguage.EN,
    publisher: 'SuiVerse',
    slug: 'sui-gaming-revolution',
    hearts: 95,
    created_at: 1735200000,
    updated_at: 1735200000,
    tags: ['gaming', 'gamefi', 'nft', 'entertainment'],
    series_id: null,
    is_hearted: true,
    type: ArticleType.EXTERNAL,
  },

  // Original Articles (SuiVerse)
  {
    article_id: 18,
    title: 'Getting Started with Move on Sui: A Comprehensive Guide',
    description: 'Complete guide to start building on Sui with Move language, covering setup, basics, and advanced patterns.',
    content: `# Getting Started with Move on Sui: A Comprehensive Guide

Welcome to the world of Move programming on Sui! This comprehensive guide will take you through everything you need to know to start building powerful smart contracts on the Sui blockchain.

## Introduction

Move is a next-generation smart contract programming language originally developed at Meta (formerly Facebook) for the Diem blockchain project. Sui has adopted and enhanced Move to create a powerful, secure, and flexible programming environment for blockchain applications.

### Why Move?

Move was designed with several key principles in mind:

1. **Resource-oriented programming**: Move treats digital assets as first-class resources that cannot be copied or discarded
2. **Strong type system**: Prevents many common programming errors at compile time
3. **Formal verification**: Built-in support for mathematical proofs of correctness
4. **Security by design**: Makes many attack vectors impossible by construction

## Setting Up Your Development Environment

Let's start by setting up your local development environment for Move on Sui.

### Prerequisites

Before we begin, make sure you have the following installed:

- **Rust** (latest stable version)
- **Git**
- **VS Code** (recommended) with Move plugin

### Installing Sui

\`\`\`bash
# Clone the Sui repository
git clone https://github.com/MystenLabs/sui.git

# Change to the Sui directory
cd sui

# Build Sui
cargo build --release

# Add Sui to your PATH
export PATH="$PATH:$(pwd)/target/release"
\`\`\``,
    author: mockAuthor,
    translator: null,
    original_link: 'https://suiverse.com/articles/move-comprehensive-guide',
    image_url: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=1920&q=80',
    category: ArticleCategory.TUTORIAL,
    language: ArticleLanguage.EN,
    publisher: 'SuiVerse',
    slug: 'move-comprehensive-guide',
    hearts: 125,
    created_at: 1735300000,
    updated_at: 1735300000,
    tags: ['move', 'tutorial', 'programming', 'getting-started', 'smart-contracts'],
    series_id: 1,
    is_hearted: true,
    type: ArticleType.ORIGINAL,
  },
  {
    article_id: 19,
    title: 'Building a DEX on Sui: Architecture and Implementation',
    description: 'Learn how to build a high-performance decentralized exchange on Sui, leveraging its unique features for optimal trading experiences.',
    content: `# Building a DEX on Sui: Architecture and Implementation

Decentralized exchanges (DEXs) are the backbone of DeFi. In this comprehensive guide, we'll explore how to build a high-performance DEX on Sui, taking advantage of Sui's unique features.

## Understanding Sui's Advantages for DEXs

Sui offers several unique advantages for building DEXs:

1. **Object-centric model**: Perfect for representing liquidity pools and positions
2. **Parallel execution**: Multiple trades can be processed simultaneously
3. **Low latency**: Sub-second finality for better trading experience
4. **Composability**: Easy integration with other DeFi protocols

## Architecture Overview

Our DEX will consist of several key components:

- **Liquidity Pools**: Store trading pairs and liquidity
- **AMM Logic**: Automated market maker for price discovery
- **Router**: Optimal path finding for trades
- **Governance**: Community-driven protocol updates`,
    author: mockAuthor,
    translator: null,
    original_link: 'https://suiverse.com/articles/building-dex-on-sui',
    image_url: 'https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=1920&q=80',
    category: ArticleCategory.TUTORIAL,
    language: ArticleLanguage.EN,
    publisher: 'SuiVerse',
    slug: 'building-dex-on-sui',
    hearts: 98,
    created_at: 1735400000,
    updated_at: 1735400000,
    tags: ['defi', 'dex', 'tutorial', 'amm', 'liquidity-pools'],
    series_id: 2,
    is_hearted: false,
    type: ArticleType.ORIGINAL,
  },
  {
    article_id: 20,
    title: 'Understanding Sui\'s Consensus Mechanism: A Deep Dive',
    description: 'Comprehensive analysis of Sui\'s innovative consensus mechanism, exploring Narwhal, Bullshark, and object-based parallelization.',
    content: `# Understanding Sui's Consensus Mechanism: A Deep Dive

Sui's consensus mechanism represents a breakthrough in blockchain scalability. In this deep dive, we'll explore how Sui achieves unprecedented performance through its innovative approach.

## The Traditional Consensus Problem

Traditional blockchains face a fundamental trilemma:
- **Security**: Resistance to attacks
- **Scalability**: Transaction throughput
- **Decentralization**: Number of validators

Most blockchains sacrifice one aspect to improve the others. Sui breaks this trilemma through innovative design.

## Sui's Two-Path Approach

Sui separates transactions into two paths:

1. **Simple Transactions**: Direct owner-to-owner transfers
2. **Complex Transactions**: Involving shared objects

This separation allows for massive parallelization.`,
    author: mockAuthor,
    translator: null,
    original_link: 'https://suiverse.com/articles/sui-consensus-deep-dive',
    image_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1920&q=80',
    category: ArticleCategory.RESEARCH,
    language: ArticleLanguage.EN,
    publisher: 'SuiVerse',
    slug: 'sui-consensus-deep-dive',
    hearts: 145,
    created_at: 1735500000,
    updated_at: 1735500000,
    tags: ['consensus', 'narwhal', 'bullshark', 'research', 'performance'],
    series_id: null,
    is_hearted: true,
    type: ArticleType.ORIGINAL,
  },
];

// Helper functions
export function getArticles(params?: {
  category?: ArticleCategory;
  language?: ArticleLanguage;
  search?: string;
  page?: number;
  limit?: number;
}): { articles: ArticleResponse[]; total: number } {
  let filtered = [...mockArticles];

  // Filter by category
  if (params?.category) {
    filtered = filtered.filter(article => article.category === params.category);
  }

  // Filter by language
  if (params?.language) {
    filtered = filtered.filter(article => article.language === params.language);
  }

  // Search filter
  if (params?.search) {
    const searchLower = params.search.toLowerCase();
    filtered = filtered.filter(article => 
      article.title.toLowerCase().includes(searchLower) ||
      article.description.toLowerCase().includes(searchLower) ||
      article.tags.some(tag => tag.toLowerCase().includes(searchLower))
    );
  }

  // Sort by created_at (newest first)
  filtered.sort((a, b) => b.created_at - a.created_at);

  // Pagination
  const page = params?.page || 1;
  const limit = params?.limit || 12;
  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    articles: filtered.slice(start, end),
    total: filtered.length,
  };
}

export function getFeaturedArticles(): ArticleResponse[] {
  return mockArticles
    .filter(article => article.hearts > 60)
    .sort((a, b) => b.hearts - a.hearts)
    .slice(0, 5);
}

export function getArticleBySlug(slug: string): ArticleResponse | null {
  return mockArticles.find(article => article.slug === slug) || null;
}

export function getRelatedArticles(articleId: number, limit: number = 4): ArticleResponse[] {
  const article = mockArticles.find(a => a.article_id === articleId);
  if (!article) return [];

  // Find articles with similar tags or same category
  const related = mockArticles
    .filter(a => a.article_id !== articleId)
    .map(a => ({
      article: a,
      score: 
        (a.category === article.category ? 3 : 0) +
        (a.language === article.language ? 2 : 0) +
        a.tags.filter(tag => article.tags.includes(tag)).length
    }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.article);

  return related;
}

export function getPopularTags(): string[] {
  const tagCounts = new Map<string, number>();
  
  mockArticles.forEach(article => {
    article.tags.forEach(tag => {
      tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
    });
  });

  return Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([tag]) => tag);
}

export function getArticleStats() {
  const totalArticles = mockArticles.length;
  const totalHearts = mockArticles.reduce((sum, article) => sum + article.hearts, 0);
  const languages = new Set(mockArticles.map(a => a.language)).size;
  const categories = new Set(mockArticles.map(a => a.category)).size;

  return {
    totalArticles,
    totalHearts,
    languages,
    categories,
    avgHeartsPerArticle: Math.round(totalHearts / totalArticles),
  };
}