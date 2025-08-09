import { NextRequest, NextResponse } from 'next/server';
import type { DtoExamQuestionListResponse } from '@/src/infrastructure/api/generated/models';
import { mockExams } from '../../../data/examData';
import { mockExamQuestions } from '../../../data/quizData';

// GET /api/mock/exams/[id]/questions
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await context.params;
  const id = resolvedParams.id;
  const exam = mockExams.find(e => e.id === parseInt(id));
  
  if (!exam) {
    return NextResponse.json(
      { 
        success: false, 
        error: { 
          code: 'NOT_FOUND', 
          message: 'Exam not found' 
        } 
      },
      { status: 404 }
    );
  }
  
  // Get questions based on exam difficulty and count
  let questions = mockExamQuestions.filter(q => {
    if (exam.difficulty === 'easy') return q.difficulty === 'easy';
    if (exam.difficulty === 'medium') return q.difficulty === 'easy' || q.difficulty === 'medium';
    if (exam.difficulty === 'hard') return q.difficulty !== 'expert';
    return true; // expert gets all questions
  });
  
  // Randomly select questions
  questions = questions
    .sort(() => Math.random() - 0.5)
    .slice(0, exam.question_count);
  
  const response: DtoExamQuestionListResponse = {
    success: true,
    data: {
      exam_id: exam.id,
      questions,
      total_questions: questions.length,
      total_points: questions.reduce((sum, q) => sum + (q.points || 10), 0)
    }
  };
  
  return NextResponse.json(response);
}