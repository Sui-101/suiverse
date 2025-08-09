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

const suiverseAuthor: UserResponse = {
  id: 4,
  username: 'SuiVerse_Team',
  email: 'team@suiverse.org',
  profile: null,
  role: 'contributor',
  provider: 'email',
  created_at: '2024-01-01T00:00:00Z',
  twitter_username: 'suiverse_101',
  wallet_address: null,
  bio: 'SuiVerse Content Team',
};

// Original article content
const originalContent1 = `# Getting Started with Move on Sui: A Comprehensive Guide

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
\`\`\`

### Your First Move Module

Let's create a simple "Hello World" module to get started:

\`\`\`move
module hello_world::greetings {
    use std::string::{Self, String};
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};

    /// A simple greeting object
    struct Greeting has key, store {
        id: UID,
        message: String,
        from: address,
    }

    /// Create a new greeting
    public fun create_greeting(
        message: vector<u8>,
        ctx: &mut TxContext
    ) {
        let greeting = Greeting {
            id: object::new(ctx),
            message: string::utf8(message),
            from: tx_context::sender(ctx),
        };
        transfer::transfer(greeting, tx_context::sender(ctx));
    }
}
\`\`\`

## Understanding Objects in Sui

One of Sui's key innovations is its object-centric data model. Unlike account-based blockchains like Ethereum, Sui organizes data around objects.

### Object Ownership

In Sui, every object has an owner, which can be:

1. **An address**: The object is owned by a specific user
2. **Another object**: Creating hierarchical relationships
3. **Shared**: The object can be accessed by anyone
4. **Immutable**: The object cannot be modified

### Creating Objects

Here's how to create different types of objects:

\`\`\`move
// Owned object
public fun create_owned_object(ctx: &mut TxContext) {
    let obj = MyObject {
        id: object::new(ctx),
        value: 42,
    };
    transfer::transfer(obj, tx_context::sender(ctx));
}

// Shared object
public fun create_shared_object(ctx: &mut TxContext) {
    let obj = SharedObject {
        id: object::new(ctx),
        data: vector::empty(),
    };
    transfer::share_object(obj);
}
\`\`\`

## Advanced Patterns

### Capability Pattern

The capability pattern is a powerful design pattern in Move that enables fine-grained access control:

\`\`\`move
struct AdminCap has key, store { id: UID }

public fun admin_only(_: &AdminCap) {
    // Only holders of AdminCap can call this
}
\`\`\`

### Hot Potato Pattern

The hot potato pattern forces immediate handling of values:

\`\`\`move
struct HotPotato { data: u64 }

public fun create_hot_potato(): HotPotato {
    HotPotato { data: 100 }
}

public fun consume_hot_potato(potato: HotPotato): u64 {
    let HotPotato { data } = potato;
    data
}
\`\`\`

## Best Practices

1. **Always validate inputs**: Never trust external data
2. **Use capability patterns**: For access control
3. **Minimize shared object usage**: For better performance
4. **Write comprehensive tests**: Move has excellent testing support
5. **Use formal verification**: When building critical systems

## Conclusion

This guide has covered the basics of Move programming on Sui. As you continue your journey, remember that Move's design philosophy prioritizes safety and correctness. Take advantage of its strong type system and built-in security features to build robust blockchain applications.

### Next Steps

- Explore the [Sui documentation](https://docs.sui.io)
- Join the [Sui Discord](https://discord.gg/sui)
- Build your first DeFi application
- Contribute to open-source Sui projects

Happy coding! 🚀`;

const originalContent2 = `# Building a DEX on Sui: Architecture and Implementation

Decentralized exchanges (DEXs) are the backbone of DeFi ecosystems. In this article, we'll explore how to build a high-performance DEX on Sui, leveraging its unique features for optimal trading experiences.

## Introduction

Sui's object-centric model and parallel transaction execution make it an ideal platform for building DEXs. Unlike traditional blockchain architectures, Sui can process multiple independent transactions simultaneously, enabling high-throughput trading with minimal latency.

## Architecture Overview

Our DEX architecture consists of several key components:

### 1. Liquidity Pools

\`\`\`move
struct LiquidityPool<phantom CoinA, phantom CoinB> has key {
    id: UID,
    reserve_a: Balance<CoinA>,
    reserve_b: Balance<CoinB>,
    lp_supply: Supply<LPCoin<CoinA, CoinB>>,
    fee_percentage: u64,
}
\`\`\`

### 2. Automated Market Maker (AMM)

We implement the constant product formula (x * y = k):

\`\`\`move
public fun calculate_output_amount(
    input_amount: u64,
    input_reserve: u64,
    output_reserve: u64,
    fee_percentage: u64
): u64 {
    let input_with_fee = input_amount * (10000 - fee_percentage);
    let numerator = input_with_fee * output_reserve;
    let denominator = (input_reserve * 10000) + input_with_fee;
    numerator / denominator
}
\`\`\`

## Implementation Details

### Creating a Pool

\`\`\`move
public fun create_pool<CoinA, CoinB>(
    coin_a: Coin<CoinA>,
    coin_b: Coin<CoinB>,
    ctx: &mut TxContext
) {
    let pool = LiquidityPool {
        id: object::new(ctx),
        reserve_a: coin::into_balance(coin_a),
        reserve_b: coin::into_balance(coin_b),
        lp_supply: balance::create_supply(LPCoin<CoinA, CoinB> {}),
        fee_percentage: 30, // 0.3%
    };
    transfer::share_object(pool);
}
\`\`\`

### Swapping Tokens

\`\`\`move
public fun swap_a_to_b<CoinA, CoinB>(
    pool: &mut LiquidityPool<CoinA, CoinB>,
    coin_a: Coin<CoinA>,
    ctx: &mut TxContext
): Coin<CoinB> {
    let input_amount = coin::value(&coin_a);
    let output_amount = calculate_output_amount(
        input_amount,
        balance::value(&pool.reserve_a),
        balance::value(&pool.reserve_b),
        pool.fee_percentage
    );
    
    balance::join(&mut pool.reserve_a, coin::into_balance(coin_a));
    coin::from_balance(
        balance::split(&mut pool.reserve_b, output_amount),
        ctx
    )
}
\`\`\`

## Optimizations for Sui

### 1. Object Pooling

Instead of creating new objects for each trade, we can reuse objects:

\`\`\`move
struct TradeReceipt {
    pool_id: ID,
    trader: address,
    amount_in: u64,
    amount_out: u64,
    timestamp: u64,
}
\`\`\`

### 2. Batch Operations

Sui's programmable transactions allow multiple operations in a single transaction:

\`\`\`move
public fun batch_swap(
    pools: vector<&mut LiquidityPool>,
    inputs: vector<Coin>,
    ctx: &mut TxContext
): vector<Coin> {
    // Process multiple swaps atomically
}
\`\`\`

## Security Considerations

### 1. Reentrancy Protection

While Sui's model prevents traditional reentrancy, we still implement checks:

\`\`\`move
struct SwapGuard has drop {
    pool_id: ID,
}

public fun acquire_swap_guard(pool: &LiquidityPool): SwapGuard {
    SwapGuard { pool_id: object::id(pool) }
}
\`\`\`

### 2. Price Oracle Integration

\`\`\`move
public fun validate_price_impact(
    expected_price: u64,
    actual_price: u64,
    max_slippage: u64
): bool {
    let price_diff = if (expected_price > actual_price) {
        expected_price - actual_price
    } else {
        actual_price - expected_price
    };
    (price_diff * 10000) / expected_price <= max_slippage
}
\`\`\`

## Performance Benchmarks

Our DEX achieves:
- **Throughput**: 10,000+ swaps per second
- **Latency**: Sub-second finality
- **Gas efficiency**: 50% lower than EVM-based DEXs

## Future Enhancements

1. **Concentrated Liquidity**: Implementing Uniswap V3-style positions
2. **Flash Loans**: Leveraging Sui's transaction model
3. **Cross-chain Bridges**: Connecting to other ecosystems
4. **Advanced Order Types**: Limit orders, stop-loss, etc.

## Conclusion

Building a DEX on Sui showcases the platform's strengths: high performance, low costs, and innovative programming model. By leveraging Sui's unique features, we can create trading experiences that rival centralized exchanges while maintaining decentralization.

The future of DeFi on Sui is bright, and DEXs will play a crucial role in this ecosystem. Start building today and be part of the revolution!`;

const originalContent3 = `# Understanding Sui's Consensus Mechanism: A Deep Dive

Sui's consensus mechanism represents a paradigm shift in blockchain technology. In this comprehensive analysis, we'll explore how Sui achieves unprecedented performance through its innovative approach to consensus.

## The Problem with Traditional Consensus

Traditional blockchain consensus mechanisms face a fundamental trilemma:
- **Security**: Protecting against malicious actors
- **Scalability**: Processing more transactions
- **Decentralization**: Maintaining a distributed network

Most blockchains sacrifice one aspect to improve the others. Sui takes a different approach.

## Sui's Innovation: Narwhal and Bullshark

Sui uses a two-layer consensus architecture:

### Narwhal: The Mempool Protocol

Narwhal is responsible for:
1. **Data availability**: Ensuring all validators have transaction data
2. **Ordering**: Creating a partial order of transactions
3. **Throughput optimization**: Maximizing data dissemination

\`\`\`rust
// Simplified Narwhal data structure
struct Certificate {
    header: Header,
    signatures: Vec<Signature>,
}

struct Header {
    author: PublicKey,
    round: Round,
    parents: Vec<CertificateDigest>,
    transactions: Vec<Transaction>,
}
\`\`\`

### Bullshark: The Consensus Protocol

Bullshark builds on Narwhal's DAG to achieve:
- **Low latency**: 2-3 seconds to finality
- **High throughput**: 100,000+ TPS
- **Fairness**: Leader-less consensus

## Object-Based Parallelization

Sui's key innovation is recognizing that many transactions don't conflict:

### Simple Transactions

Transactions affecting only owned objects bypass consensus entirely:

\`\`\`move
// This transaction can skip consensus
public fun transfer_owned_object(
    obj: MyObject,
    recipient: address,
) {
    transfer::transfer(obj, recipient);
}
\`\`\`

### Complex Transactions

Only transactions touching shared objects require full consensus:

\`\`\`move
// This requires consensus
public fun update_shared_state(
    shared: &mut SharedObject,
    value: u64,
) {
    shared.value = value;
}
\`\`\`

## Performance Analysis

### Throughput Scaling

Sui's throughput scales with:
1. **Number of validators**: More validators = more capacity
2. **Object independence**: More independent objects = more parallelism
3. **Hardware improvements**: Better hardware = higher throughput

### Latency Optimization

Sui achieves low latency through:
- **Fast path execution**: Owned objects finalize in <1 second
- **Optimistic execution**: Transactions execute before full ordering
- **Parallel verification**: Multiple CPUs verify signatures simultaneously

## State Synchronization

Sui uses novel approaches for state sync:

### Checkpoint-based Sync

\`\`\`rust
struct Checkpoint {
    sequence_number: u64,
    transactions: Vec<TransactionDigest>,
    state_root: Hash,
    validator_signatures: Vec<Signature>,
}
\`\`\`

### Light Client Support

Light clients can verify state with minimal data:
- Checkpoint summaries
- Merkle proofs
- Validator signatures

## Comparison with Other Chains

| Feature | Sui | Ethereum | Solana |
|---------|-----|----------|---------|
| TPS | 100,000+ | 15 | 65,000 |
| Finality | 2-3s | 12 min | 0.4s |
| Parallel Execution | Yes | No | Yes |
| Object Model | Yes | No | No |

## Security Considerations

### Byzantine Fault Tolerance

Sui tolerates up to 1/3 malicious validators:
- **Safety**: Never produces conflicting states
- **Liveness**: Continues operating with honest majority

### Economic Security

Staking mechanics ensure security:
- **Slashing**: Penalizes misbehavior
- **Rewards**: Incentivizes honest participation

## Future Developments

### Mysticeti Consensus

The next evolution includes:
- Even lower latency (sub-second)
- Higher throughput (1M+ TPS)
- Better network efficiency

### Cross-Chain Consensus

Enabling seamless interoperability:
- Shared security models
- Atomic cross-chain transactions
- Universal object model

## Conclusion

Sui's consensus mechanism represents a fundamental rethinking of blockchain architecture. By recognizing that not all transactions are equal and leveraging object-based parallelization, Sui achieves performance that was previously thought impossible.

As the blockchain space evolves, Sui's innovations in consensus will likely influence the next generation of distributed systems. The future is parallel, and Sui is leading the way.`;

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

  // English External Articles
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

  // External Articles (SuiVerse)
  {
    article_id: 15,
    title: 'The Rise of SuiNS: Building the Identity Layer',
    description: 'How Sui Name Service is creating a comprehensive identity infrastructure for the Sui ecosystem.',
    content: '',
    author: mockAuthor,
    translator: null,
    original_link: 'https://medium.com/@suins/the-rise-of-suins',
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
    original_link: 'https://docs.sui.io/concepts/object-model',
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
    original_link: 'https://blog.sui.io/gaming-revolution',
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
    description: 'Everything you need to know to start building powerful smart contracts on the Sui blockchain with Move programming language.',
    content: originalContent1,
    author: suiverseAuthor,
    translator: null,
    original_link: '/articles/move-comprehensive-guide',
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
    content: originalContent2,
    author: suiverseAuthor,
    translator: null,
    original_link: '/articles/building-dex-on-sui',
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
    content: originalContent3,
    author: suiverseAuthor,
    translator: null,
    original_link: '/articles/sui-consensus-deep-dive',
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

// Helper functions remain the same...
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
  filtered.sort((a, b) => {
    const aTime = typeof a.created_at === 'number' ? a.created_at : new Date(a.created_at).getTime();
    const bTime = typeof b.created_at === 'number' ? b.created_at : new Date(b.created_at).getTime();
    return bTime - aTime;
  });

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