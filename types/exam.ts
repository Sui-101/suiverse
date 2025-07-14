import { QuizResponse } from "./quiz";
import { UserResponse } from "./user";

export interface ExamRequest {
    title: string;
    description: string;
    duration_minutes: number;
    passing_score: number;
    quiz_ids: number[];
    tags?: string[];
  }
  
  export interface ExamResponse {
    exam_id: number;
    title: string;
    description: string;
    duration_minutes: number;
    passing_score: number;
    quizzes: QuizResponse[];
    tags: string[];
    creator: UserResponse;
    created_at: number;
    updated_at: number;
  }
  
  export interface CertificationRequest {
    exam_id: number;
    answers: Record<number, number>; // quiz_id -> answer index
  }
  
  export interface CertificationResponse {
    certification_id: string;
    user: UserResponse;
    exam: ExamResponse;
    score: number;
    passed: boolean;
    issued_at: number;
    expires_at?: number;
  }
  