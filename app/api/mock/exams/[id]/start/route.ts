import { NextRequest, NextResponse } from 'next/server';
import type { DtoExamInstanceResponse } from '@/src/infrastructure/api/generated/models';
import { mockExams } from '../../../data/examData';
import { mockExamInstances } from '../../../data/examData';

// POST /api/mock/exams/[id]/start
export async function POST(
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
  
  // Create new exam instance
  const newInstance: DtoExamInstanceResponse = {
    id: mockExamInstances.length + 1,
    exam_id: exam.id,
    user_id: 1, // Mock user ID
    status: 'in_progress',
    score: 0,
    passed: false,
    started_at: new Date().toISOString(),
    time_spent: 0,
    answers: {},
    certificate_issued: false
  };
  
  mockExamInstances.push(newInstance);
  
  return NextResponse.json({
    success: true,
    data: newInstance
  }, { status: 201 });
}