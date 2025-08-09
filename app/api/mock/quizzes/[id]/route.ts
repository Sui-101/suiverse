import { NextRequest, NextResponse } from 'next/server';
import type { 
  DtoQuizResponseWrapped,
  DtoQuizRequest,
  DtoSuccessMessageResponse
} from '@/src/infrastructure/api/generated/models';
import { mockQuizzes, quizAnswers } from '../../data/quizData';

// GET /api/mock/quizzes/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const quiz = mockQuizzes.find(q => q.id === parseInt(id));
  
  if (!quiz) {
    return NextResponse.json(
      { 
        success: false, 
        error: { 
          code: 'NOT_FOUND', 
          message: 'Quiz not found' 
        } 
      },
      { status: 404 }
    );
  }
  
  const response: DtoQuizResponseWrapped = {
    success: true,
    data: quiz
  };
  
  return NextResponse.json(response);
}

// PATCH /api/mock/quizzes/[id]
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body: DtoQuizRequest = await request.json();
    const quizIndex = mockQuizzes.findIndex(q => q.id === parseInt(id));
    
    if (quizIndex === -1) {
      return NextResponse.json(
        { 
          success: false, 
          error: { 
            code: 'NOT_FOUND', 
            message: 'Quiz not found' 
          } 
        },
        { status: 404 }
      );
    }
    
    // Update quiz
    mockQuizzes[quizIndex] = {
      ...mockQuizzes[quizIndex],
      question: body.question,
      options: body.options,
      difficulty: body.difficulty
    };
    
    // Update answer
    quizAnswers[parseInt(id)] = body.answer;
    
    const response: DtoQuizResponseWrapped = {
      success: true,
      data: mockQuizzes[quizIndex]
    };
    
    return NextResponse.json(response);
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: { 
          code: 'INVALID_REQUEST', 
          message: 'Invalid quiz data' 
        } 
      },
      { status: 400 }
    );
  }
}

// DELETE /api/mock/quizzes/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const quizIndex = mockQuizzes.findIndex(q => q.id === parseInt(id));
  
  if (quizIndex === -1) {
    return NextResponse.json(
      { 
        success: false, 
        error: { 
          code: 'NOT_FOUND', 
          message: 'Quiz not found' 
        } 
      },
      { status: 404 }
    );
  }
  
  // Remove quiz
  mockQuizzes.splice(quizIndex, 1);
  delete quizAnswers[parseInt(id)];
  
  const response: DtoSuccessMessageResponse = {
    success: true,
    message: 'Quiz deleted successfully'
  };
  
  return NextResponse.json(response);
}