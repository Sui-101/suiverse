import { NextResponse } from 'next/server';
import { Quiz } from '@/types/quiz';

const quizzes: Record<string, Quiz[]> = {
  sui: [
    {
      id: 'q_sui_1',
      nodeId: 'sui',
      question: 'What is Sui primarily designed for?',
      options: [
        'High throughput and low latency',
        'NFT minting only',
        'Bitcoin bridging',
        'File storage',
      ],
      answer: 0
    },
    {
      id: 'q_sui_2',
      nodeId: 'sui',
      question: 'Which protocol is used for consensus data availability in Sui?',
      options: [
        'Narwhal',
        'Cosmos Tendermint',
        'Proof of Stake only',
        'Filecoin',
      ],
      answer: 0
    }
  ],
  move: [
    {
      id: 'q_move_1',
      nodeId: 'move',
      question: 'Which feature is NOT a characteristic of the Move language?',
      options: [
        'Resource-oriented programming',
        'Strong static typing',
        'Gasless transactions',
        'Custom access control',
      ],
      answer: 2
    }
  ],
  narwhal: [
    {
      id: 'q_narwhal_1',
      nodeId: 'narwhal',
      question: 'Narwhal in Sui is responsible for which part of consensus?',
      options: [
        'Data availability and transaction ordering',
        'Running fullnodes',
        'Validator selection',
        'Governance voting',
      ],
      answer: 0
    }
  ],
  bullshark: [
    {
      id: 'q_bullshark_1',
      nodeId: 'bullshark',
      question: 'What is a key feature of Bullshark?',
      options: [
        'Leaderless BFT consensus',
        'Linear blockchain',
        'No fallback mechanism',
        'File storage layer',
      ],
      answer: 0
    }
  ],
  sui_foundation: [
    {
      id: 'q_foundation_1',
      nodeId: 'sui_foundation',
      question: 'What is NOT a role of the Sui Foundation?',
      options: [
        'Mining SUI tokens',
        'Community engagement',
        'Grant funding',
        'Developer relations',
      ],
      answer: 0
    }
  ],
  sui_mainnet: [
    {
      id: 'q_mainnet_1',
      nodeId: 'sui_mainnet',
      question: 'When did Sui Mainnet launch?',
      options: [
        '2023-05-03',
        '2022-12-01',
        '2025-06-16',
        '2023-07-01',
      ],
      answer: 0
    }
  ],
  sui_token: [
    {
      id: 'q_suitoken_1',
      nodeId: 'sui_token',
      question: 'Which of the following is NOT a utility of the SUI token?',
      options: [
        'Transaction fees',
        'Staking',
        'Governing Bitcoin',
        'On-chain governance',
      ],
      answer: 2
    }
  ],
  mysten_labs: [
    {
      id: 'q_mysten_1',
      nodeId: 'mysten_labs',
      question: 'Which is NOT a contribution of Mysten Labs?',
      options: [
        'Move language adaptation',
        'Ethereum PoW upgrades',
        'Narwhal/Bullshark protocols',
        'Reference implementations',
      ],
      answer: 1
    }
  ],
  validator: [
    {
      id: 'q_validator_1',
      nodeId: 'validator',
      question: 'What must you do to become a Sui validator?',
      options: [
        'Stake SUI',
        'Mine tokens',
        'Hold NFTs',
        'Use Bullshark Explorer',
      ],
      answer: 0
    }
  ],
  fullnode: [
    {
      id: 'q_fullnode_1',
      nodeId: 'fullnode',
      question: 'Fullnodes in Sui do NOT:',
      options: [
        'Participate in consensus',
        'Serve blockchain data to dApps',
        'Index Move objects',
        'Provide block history',
      ],
      answer: 0
    }
  ]
};

export async function GET(
  req: Request,
  { params }: any
) {
  const quizList = quizzes[params.id] || [];
  return NextResponse.json(quizList);
}
