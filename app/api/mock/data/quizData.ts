import type { DtoQuizResponse } from '@/src/infrastructure/api/generated/models';

// Quiz data from CSV - Mysticeti, SuiPlay, and SIP
const quizData: Array<{
  id: number;
  question: string;
  options: string[];
  answer: string;
  difficulty: string;
  subject: string;
}> = [
  // Mysticeti Questions (1-20)
  { id: 1, question: "What is Mysticeti in the context of Sui blockchain?", options: ["A whale species", "A consensus protocol", "A smart contract language", "A wallet application"], answer: "A consensus protocol", difficulty: "medium", subject: "Mysticeti" },
  { id: 2, question: "What does DAG stand for in Mysticeti's architecture?", options: ["Data Access Gateway", "Directed Acyclic Graph", "Dynamic Algorithm Generator", "Distributed Asset Group"], answer: "Directed Acyclic Graph", difficulty: "medium", subject: "Mysticeti" },
  { id: 3, question: "How much did Mysticeti reduce consensus latency compared to Bullshark?", options: ["50%", "60%", "70%", "80%"], answer: "80%", difficulty: "hard", subject: "Mysticeti" },
  { id: 4, question: "What is the typical consensus latency achieved by Mysticeti?", options: ["150ms", "250ms", "390ms", "500ms"], answer: "390ms", difficulty: "medium", subject: "Mysticeti" },
  { id: 5, question: "Which consensus algorithm did Mysticeti replace on Sui mainnet?", options: ["Narwhal-Tusk", "Bullshark", "HotStuff", "PBFT"], answer: "Bullshark", difficulty: "medium", subject: "Mysticeti" },
  { id: 6, question: "What is the maximum TPS (Transactions Per Second) Mysticeti can handle?", options: ["100,000", "200,000", "300,000", "400,000"], answer: "200,000", difficulty: "hard", subject: "Mysticeti" },
  { id: 7, question: "What type of fault tolerance does Mysticeti provide?", options: ["Crash Fault Tolerant", "Byzantine Fault Tolerant", "Network Fault Tolerant", "Data Fault Tolerant"], answer: "Byzantine Fault Tolerant", difficulty: "medium", subject: "Mysticeti" },
  { id: 8, question: "How many message rounds does Mysticeti require for consensus?", options: ["2 rounds", "3 rounds", "4 rounds", "5 rounds"], answer: "3 rounds", difficulty: "hard", subject: "Mysticeti" },
  { id: 9, question: "What is Mysticeti-C?", options: ["A programming language", "A consensus protocol", "A wallet feature", "A token standard"], answer: "A consensus protocol", difficulty: "medium", subject: "Mysticeti" },
  { id: 10, question: "What is Mysticeti-FPC designed for?", options: ["Smart contracts", "Fast path commits", "Wallet integration", "Token transfers"], answer: "Fast path commits", difficulty: "hard", subject: "Mysticeti" },
  { id: 11, question: "What advantage does Mysticeti have over certified DAG protocols?", options: ["Lower CPU usage", "Higher memory usage", "More validators", "Larger blocks"], answer: "Lower CPU usage", difficulty: "hard", subject: "Mysticeti" },
  { id: 12, question: "In which year was Mysticeti deployed on Sui mainnet?", options: ["2022", "2023", "2024", "2025"], answer: "2024", difficulty: "easy", subject: "Mysticeti" },
  { id: 13, question: "What does \"uncertified DAGs\" mean in Mysticeti?", options: ["DAGs without validation", "DAGs without explicit certification", "DAGs without consensus", "DAGs without blocks"], answer: "DAGs without explicit certification", difficulty: "hard", subject: "Mysticeti" },
  { id: 14, question: "How does Mysticeti handle crash failures?", options: ["Restarts the network", "Removes failed validators", "Continues without degradation", "Reduces block size"], answer: "Continues without degradation", difficulty: "hard", subject: "Mysticeti" },
  { id: 15, question: "What is the main benefit of Mysticeti's parallel block processing?", options: ["Lower fees", "Higher throughput", "Better security", "Easier development"], answer: "Higher throughput", difficulty: "medium", subject: "Mysticeti" },
  { id: 16, question: "Which company developed Mysticeti?", options: ["Solana Labs", "Ethereum Foundation", "Mysten Labs", "Polygon"], answer: "Mysten Labs", difficulty: "easy", subject: "Mysticeti" },
  { id: 17, question: "What consensus latency did Bullshark have before Mysticeti?", options: ["1000ms", "1500ms", "1900ms", "2500ms"], answer: "1900ms", difficulty: "medium", subject: "Mysticeti" },
  { id: 18, question: "What is the theoretical minimum message rounds for Byzantine consensus?", options: ["2 rounds", "3 rounds", "4 rounds", "5 rounds"], answer: "3 rounds", difficulty: "hard", subject: "Mysticeti" },
  { id: 19, question: "How does Mysticeti improve validator resource efficiency?", options: ["Uses less memory", "Requires fewer signatures", "Processes larger blocks", "Uses more CPUs"], answer: "Requires fewer signatures", difficulty: "hard", subject: "Mysticeti" },
  { id: 20, question: "What is the primary goal of Mysticeti's design?", options: ["Maximum security", "Lowest latency", "Highest decentralization", "Simplest implementation"], answer: "Lowest latency", difficulty: "medium", subject: "Mysticeti" },

  // SuiPlay Questions (21-40)
  { id: 21, question: "What is SuiPlay0X1?", options: ["A mobile app", "A handheld gaming device", "A smart contract", "A consensus algorithm"], answer: "A handheld gaming device", difficulty: "easy", subject: "SuiPlay" },
  { id: 22, question: "What is the pre-order price of SuiPlay0X1?", options: ["$499", "$599", "$699", "$799"], answer: "$599", difficulty: "easy", subject: "SuiPlay" },
  { id: 23, question: "Which operating system does SuiPlay0X1 run on?", options: ["Android", "Windows", "PlaytronOS", "iOS"], answer: "PlaytronOS", difficulty: "medium", subject: "SuiPlay" },
  { id: 24, question: "What CPU does SuiPlay0X1 use?", options: ["Intel Core i7", "AMD Ryzen 5", "AMD Ryzen 7 7840U", "ARM Cortex"], answer: "AMD Ryzen 7 7840U", difficulty: "medium", subject: "SuiPlay" },
  { id: 25, question: "What screen size does SuiPlay0X1 have?", options: ["6 inches", "7 inches", "8 inches", "9 inches"], answer: "7 inches", difficulty: "easy", subject: "SuiPlay" },
  { id: 26, question: "When is SuiPlay0X1 expected to ship?", options: ["2024", "2025", "2026", "2027"], answer: "2025", difficulty: "easy", subject: "SuiPlay" },
  { id: 27, question: "Which company collaborated with Mysten Labs to develop SuiPlay0X1?", options: ["Steam", "Epic Games", "Playtron", "Unity"], answer: "Playtron", difficulty: "medium", subject: "SuiPlay" },
  { id: 28, question: "What types of games can SuiPlay0X1 play?", options: ["Only Web3 games", "Only PC games", "Both Web2 and Web3 games", "Only mobile games"], answer: "Both Web2 and Web3 games", difficulty: "medium", subject: "SuiPlay" },
  { id: 29, question: "What NFT do early pre-order customers receive?", options: ["Genesis NFT", "Eternal NFT", "Founder NFT", "Premium NFT"], answer: "Eternal NFT", difficulty: "medium", subject: "SuiPlay" },
  { id: 30, question: "How much SSD storage does SuiPlay0X1 have?", options: ["256GB", "512GB", "1TB", "2TB"], answer: "512GB", difficulty: "easy", subject: "SuiPlay" },
  { id: 31, question: "What payment methods are accepted for SuiPlay0X1 pre-orders?", options: ["Credit cards only", "Crypto only", "Both fiat and crypto", "PayPal only"], answer: "Crypto only", difficulty: "medium", subject: "SuiPlay" },
  { id: 32, question: "Which blockchain failed with a similar gaming handheld concept?", options: ["Ethereum", "Solana", "Bitcoin", "Polygon"], answer: "Solana", difficulty: "hard", subject: "SuiPlay" },
  { id: 33, question: "What is the screen resolution of SuiPlay0X1?", options: ["1280x720", "1920x1080", "1920x1200", "2560x1440"], answer: "1920x1200", difficulty: "medium", subject: "SuiPlay" },
  { id: 34, question: "What is unique about SuiPlay0X1's Web3 integration?", options: ["OS-level integration", "App-level integration", "Browser-level integration", "Game-level integration"], answer: "OS-level integration", difficulty: "hard", subject: "SuiPlay" },
  { id: 35, question: "Which stores will SuiPlay0X1 support?", options: ["Only Steam", "Steam and Epic", "Steam, Epic, and Sui games", "Only Sui games"], answer: "Steam, Epic, and Sui games", difficulty: "medium", subject: "SuiPlay" },
  { id: 36, question: "What is the main criticism of SuiPlay0X1?", options: ["Too expensive", "Solving no real problem", "Bad hardware specs", "Late to market"], answer: "Solving no real problem", difficulty: "hard", subject: "SuiPlay" },
  { id: 37, question: "How many SuiPlay0X1 devices were pre-ordered in the first 24 hours?", options: ["500", "1000", "1500", "2000"], answer: "1500", difficulty: "medium", subject: "SuiPlay" },
  { id: 38, question: "What competitor is SuiPlay0X1 most compared to?", options: ["Nintendo Switch", "Steam Deck", "PlayStation Portal", "Xbox handheld"], answer: "Steam Deck", difficulty: "medium", subject: "SuiPlay" },
  { id: 39, question: "What is the weight of SuiPlay0X1?", options: ["577g", "677g", "777g", "877g"], answer: "677g", difficulty: "medium", subject: "SuiPlay" },
  { id: 40, question: "What feature allows cross-game asset ownership on SuiPlay0X1?", options: ["Steam integration", "Epic integration", "Sui blockchain integration", "Cloud storage"], answer: "Sui blockchain integration", difficulty: "medium", subject: "SuiPlay" },

  // SIP Questions (41-60)
  { id: 41, question: "What does SIP stand for?", options: ["Sui Integration Protocol", "Sui Improvement Proposal", "Sui Implementation Plan", "Sui Infrastructure Project"], answer: "Sui Improvement Proposal", difficulty: "easy", subject: "SIP" },
  { id: 42, question: "Which SIP introduced liquid staking to Sui?", options: ["SIP-5", "SIP-6", "SIP-7", "SIP-8"], answer: "SIP-6", difficulty: "medium", subject: "SIP" },
  { id: 43, question: "What is the main goal of SIP-39?", options: ["Increase gas fees", "Lower validator entry barriers", "Improve consensus speed", "Add new features"], answer: "Lower validator entry barriers", difficulty: "medium", subject: "SIP" },
  { id: 44, question: "How much SUI was required to become a validator before SIP-39?", options: ["10M SUI", "20M SUI", "30M SUI", "40M SUI"], answer: "30M SUI", difficulty: "medium", subject: "SIP" },
  { id: 45, question: "What does SIP-45 address?", options: ["Storage costs", "Gas price priority", "Staking rewards", "Cross-chain transfers"], answer: "Gas price priority", difficulty: "medium", subject: "SIP" },
  { id: 46, question: "What is the amplification factor proposed in SIP-45?", options: ["3", "5", "7", "10"], answer: "5", difficulty: "hard", subject: "SIP" },
  { id: 47, question: "Which SIP process stage comes after \"Review\"?", options: ["Draft", "Last Call", "Final", "Fast Track"], answer: "Last Call", difficulty: "medium", subject: "SIP" },
  { id: 48, question: "How long is the \"Last Call\" period in the SIP process?", options: ["3 days", "1 week", "2 weeks", "1 month"], answer: "1 week", difficulty: "medium", subject: "SIP" },
  { id: 49, question: "What voting power threshold does SIP-39 set for new validators?", options: ["1 voting power", "2 voting power", "3 voting power", "5 voting power"], answer: "3 voting power", difficulty: "hard", subject: "SIP" },
  { id: 50, question: "Under SIP-39, approximately how much SUI is needed to become a validator?", options: ["1.5M SUI", "2.4M SUI", "5M SUI", "10M SUI"], answer: "2.4M SUI", difficulty: "hard", subject: "SIP" },
  { id: 51, question: "Which GitHub repository hosts Sui's SIPs?", options: ["sui-foundation/sips", "mysten-labs/sips", "sui-network/sips", "sui-protocol/sips"], answer: "sui-foundation/sips", difficulty: "medium", subject: "SIP" },
  { id: 52, question: "What happens to validators with 0 voting power under SIP-39?", options: ["They get extra rewards", "They remain active", "They are removed immediately", "They enter probation"], answer: "They are removed immediately", difficulty: "hard", subject: "SIP" },
  { id: 53, question: "How many epochs of grace period do validators get before removal under current rules?", options: ["5 epochs", "7 epochs", "10 epochs", "14 epochs"], answer: "7 epochs", difficulty: "medium", subject: "SIP" },
  { id: 54, question: "What is the purpose of SIP-6's liquid staking design?", options: ["Centralize staking", "Maintain decentralization", "Increase fees", "Reduce rewards"], answer: "Maintain decentralization", difficulty: "medium", subject: "SIP" },
  { id: 55, question: "Which forum is used for SIP discussions?", options: ["Reddit", "Discord", "Sui Developer Forum", "Telegram"], answer: "Sui Developer Forum", difficulty: "easy", subject: "SIP" },
  { id: 56, question: "What percentage of consensus bandwidth increase does SIP-45 predict?", options: ["5%", "8%", "12%", "15%"], answer: "12%", difficulty: "hard", subject: "SIP" },
  { id: 57, question: "What problem does SIP-45 solve for trading bots?", options: ["High fees", "Random transaction ordering", "Low liquidity", "Network congestion"], answer: "Random transaction ordering", difficulty: "hard", subject: "SIP" },
  { id: 58, question: "How does SIP-39 calculate voting power?", options: ["Fixed per validator", "Based on stake proportion", "Random assignment", "Committee decision"], answer: "Based on stake proportion", difficulty: "medium", subject: "SIP" },
  { id: 59, question: "What is the fast track option in the SIP process for?", options: ["Emergency fixes", "Community consensus proposals", "Technical upgrades", "Security patches"], answer: "Community consensus proposals", difficulty: "medium", subject: "SIP" },
  { id: 60, question: "Which SIP enables better MEV (Maximum Extractable Value) management?", options: ["SIP-6", "SIP-19", "SIP-39", "SIP-45"], answer: "SIP-45", difficulty: "hard", subject: "SIP" }
];

// Convert to DtoQuizResponse format - using actual DTO type
export const mockQuizzes: DtoQuizResponse[] = quizData.map(q => ({
  id: q.id,
  question: q.question,
  options: q.options,
  difficulty: q.difficulty,
  created_at: new Date(2024, 0, 15 + Math.floor(q.id / 5)).toISOString()
}));

// Store answers separately (not exposed to client)
export const quizAnswers: Record<number, number> = quizData.reduce((acc, q) => {
  const answerIndex = q.options.findIndex(opt => opt === q.answer);
  acc[q.id] = answerIndex;
  return acc;
}, {} as Record<number, number>);

// Since DtoExamResponse uses DtoQuizResponse for questions, we can use the same format
// Convert to exam question format with additional metadata
export const mockExamQuestions: Array<DtoQuizResponse & { 
  points?: number; 
  timeLimit?: number; 
  category?: string; 
  hint?: string 
}> = quizData.map(q => ({
  id: q.id,
  question: q.question,
  options: q.options,
  difficulty: q.difficulty,
  created_at: new Date(2024, 0, 15 + Math.floor(q.id / 5)).toISOString(),
  // Additional exam-specific fields (not in DTO but used internally)
  points: q.difficulty === 'easy' ? 10 : q.difficulty === 'medium' ? 15 : 20,
  timeLimit: 60, // 60 seconds per question
  category: q.subject,
  hint: `This question is about ${q.subject} concepts in Sui blockchain.`
}));

// Export questions by category for exam generation
export const questionsByCategory = {
  Mysticeti: mockExamQuestions.filter(q => q.category === 'Mysticeti'),
  SuiPlay: mockExamQuestions.filter(q => q.category === 'SuiPlay'),
  SIP: mockExamQuestions.filter(q => q.category === 'SIP')
};