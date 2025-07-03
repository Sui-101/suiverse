export interface NodeData {
    id: string;
    title: string;
    description: string;
    createdAt: string;
    updatedAt: string;
  }
  
  export interface Quiz {
    id: string;
    nodeId: string;
    question: string;
    options: string[];
    answer: number; // options idx
  }
  