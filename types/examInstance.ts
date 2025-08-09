export interface QuizInstance {
  quiz_instance_id: string;
  quiz_id: number;
  question: string;
  options: string[];
  answered: boolean;
  user_answer?: number;
  is_correct?: boolean;
}

export interface ExamInstance {
  exam_instance_id: string;
  exam_id: number;
  user_id: number;
  started_at: number;
  expires_at: number;
  current_quiz_index: number;
  quiz_instances: QuizInstance[];
  status: ExamInstanceStatus;
  score?: number;
  passed?: boolean;
  completed_at?: number;
}

export enum ExamInstanceStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  EXPIRED = 'EXPIRED',
}

export interface StartExamResponse {
  exam_instance: ExamInstance;
  current_quiz: QuizInstance;
}

export interface SubmitAnswerRequest {
  exam_instance_id: string;
  quiz_instance_id: string;
  answer: number;
}

export interface SubmitAnswerResponse {
  quiz_instance: QuizInstance;
  next_quiz?: QuizInstance;
  exam_completed: boolean;
  exam_result?: {
    score: number;
    passed: boolean;
    total_questions: number;
    correct_answers: number;
  };
}

export interface ExamWithStatus {
  exam_id: number;
  title: string;
  description: string;
  duration_minutes: number;
  passing_score: number;
  total_questions: number;
  tags: string[];
  status: 'available' | 'taken' | 'locked';
  last_attempt?: {
    completed_at: number;
    score: number;
    passed: boolean;
  };
  next_available_at?: number;
}