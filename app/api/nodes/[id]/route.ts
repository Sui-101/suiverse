import { NextResponse } from 'next/server';
import { NodeData } from '@/types/node';

const nodes: Record<string, NodeData> = {
  sui: {
    id: 'sui',
    title: 'Sui',
    description: `
# Sui

Sui is a layer 1 permissionless blockchain designed for high throughput and low latency.  
It is developed by Mysten Labs and written in the Move language.

### Technical Highlights
- High-performance, horizontally scalable
- Uses Move for safe and expressive smart contracts
- Parallel transaction execution

### Key Protocols
- Narwhal (DAG-based mempool for consensus)
- Bullshark (BFT-based consensus)
- Fast-path single-writer objects

**Official Docs:** [docs.sui.io](https://docs.sui.io/)
`,
    createdAt: '2023-05-03',
    updatedAt: '2025-06-16'
  },
  move: {
    id: 'move',
    title: 'Move',
    description: `
# Move

Move is a safe and flexible programming language for smart contracts, originally developed for the Libra project and now the foundation for Sui and Aptos.

### Key Features
- Strong static typing
- Resource-oriented (no double-spend)
- Modules and capabilities for custom access control

**Reference:** [move-language.github.io](https://move-language.github.io/)
`,
    createdAt: '2023-05-03',
    updatedAt: '2025-06-16'
  },
  narwhal: {
    id: 'narwhal',
    title: 'Narwhal',
    description: `
# Narwhal

Narwhal is the mempool and DAG-based protocol powering the data availability layer of Sui's consensus.

### Features
- Asynchronous, reliable broadcast
- DAG for high-throughput transaction ordering
- Decouples data dissemination from consensus

**Papers:** [Narwhal and Tusk](https://arxiv.org/abs/2105.11827)
`,
    createdAt: '2023-07-01',
    updatedAt: '2025-06-16'
  },
  bullshark: {
    id: 'bullshark',
    title: 'Bullshark',
    description: `
# Bullshark

Bullshark is the BFT consensus protocol built atop Narwhal.  
It ensures finality, fast commit latency, and high resilience.

### Highlights
- Leaderless BFT
- Fast-path and fallback
- Used in Sui and other high-performance blockchains
`,
    createdAt: '2023-07-10',
    updatedAt: '2025-06-16'
  },
  sui_foundation: {
    id: 'sui_foundation',
    title: 'Sui Foundation',
    description: `
# Sui Foundation

The Sui Foundation is a non-profit organization responsible for stewarding the growth, decentralization, and security of the Sui ecosystem.

### Main Roles
- Funding grants and ecosystem projects
- Community engagement
- Developer relations
`,
    createdAt: '2023-08-01',
    updatedAt: '2025-06-16'
  },
  sui_mainnet: {
    id: 'sui_mainnet',
    title: 'Sui Mainnet',
    description: `
# Sui Mainnet

The Sui Mainnet launched in May 2023, enabling permissionless smart contract deployment and token transfers.

### Milestones
- Launch date: 2023-05-03
- Move contracts and SUI token live
- Global validator and fullnode network

**Explorer:** [explorer.sui.io](https://explorer.sui.io/)
`,
    createdAt: '2023-05-03',
    updatedAt: '2025-06-16'
  },
  sui_token: {
    id: 'sui_token',
    title: 'SUI Token',
    description: `
# SUI Token

SUI is the native token of the Sui blockchain.

### Utilities
- Transaction fees
- Staking and validator rewards
- On-chain governance

**Tokenomics:** [Official docs](https://docs.sui.io/learn/sui-tokenomics)
`,
    createdAt: '2023-05-03',
    updatedAt: '2025-06-16'
  },
  mysten_labs: {
    id: 'mysten_labs',
    title: 'Mysten Labs',
    description: `
# Mysten Labs

Mysten Labs is the core developer behind the Sui blockchain.

### Key Contributions
- Move language adaptation for Sui
- Narwhal/Bullshark protocols
- Reference implementations and core research

**Website:** [mystenlabs.com](https://mystenlabs.com/)
`,
    createdAt: '2022-12-01',
    updatedAt: '2025-06-16'
  },
  validator: {
    id: 'validator',
    title: 'Validator',
    description: `
# Validator

Validators secure the Sui blockchain by participating in consensus, proposing and validating transactions.

### Features
- Stake SUI to participate
- Receive rewards for honest participation
- Slashed for misbehavior

**See also:** [Staking docs](https://docs.sui.io/learn/staking)
`,
    createdAt: '2023-05-03',
    updatedAt: '2025-06-16'
  },
  fullnode: {
    id: 'fullnode',
    title: 'Fullnode',
    description: `
# Fullnode

Fullnodes replicate the Sui blockchain, serving data to dApps, wallets, and indexers.  
They do not participate in consensus but are critical for data availability.

### Usage
- Running an RPC node
- Providing block and event history
- Indexing Move objects and events

**Docs:** [Running nodes](https://docs.sui.io/build/nodes)
`,
    createdAt: '2023-05-03',
    updatedAt: '2025-06-16'
  }
};

export async function GET(req: Request, { params }: any) {
  const node = nodes[params.id];
  if (!node) {
    return NextResponse.json({ error: 'Node not found' }, { status: 404 });
  }
  return NextResponse.json(node);
}
