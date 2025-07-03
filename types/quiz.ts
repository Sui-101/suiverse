export interface Quiz {
    id: string;
    nodeId: string;
    question: string;
    options: string[];
    answer: number; // index of correct answer
  }
  