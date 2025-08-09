import { NextRequest, NextResponse } from 'next/server';
import type { 
  DtoExamResponseWrapped,
  DtoExamQuestionListResponse
} from '@/src/infrastructure/api/generated/models';
import { mockExams } from '../../data/examData';
import { mockExamQuestions } from '../../data/quizData';

// GET /api/mock/exams/[id]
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
  
  const response: DtoExamResponseWrapped = {
    success: true,
    data: exam
  };
  
  return NextResponse.json(response);
}