import { UserResponse } from "./user";

export interface Quiz {
  id: string;
  nodeId: string;
  question: string;
  options: string[];
  answer: number;
}

export interface QuizRequest {
  question: string;
  options: string[];
  answer: number;
  difficulty: QuizDifficulty;
  explanation?: string;
  tags?: string[];
}

export interface QuizResponse {
  quiz_id: number;
  question: string;
  options: string[];
  answer?: number; // Only for admin/creator
  difficulty: QuizDifficulty;
  explanation?: string;
  tags: string[];
  creator: UserResponse;
  status: QuizStatus;
  created_at: number;
  updated_at: number;
}

export enum QuizDifficulty {
  EASY = 0,
  MEDIUM = 1,
  HARD = 2,
}

export enum QuizStatus {
  PENDING = 0,
  APPROVED = 1,
  REJECTED = 2,
}