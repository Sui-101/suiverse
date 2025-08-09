import { NextRequest, NextResponse } from 'next/server';
import type { 
  DtoQuizListPagedResponse,
  DtoQuizResponseWrapped,
  DtoQuizRequest
} from '@/src/infrastructure/api/generated/models';
import { mockQuizzes, quizAnswers } from '../data/quizData';

// GET /api/mock/quizzes
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get('page') || '1');
  const size = parseInt(searchParams.get('size') || '10');
  const difficulty = searchParams.get('difficulty');
  
  // Filter quizzes
  let filteredQuizzes = mockQuizzes;
  if (difficulty) {
    filteredQuizzes = mockQuizzes.filter(q => q.difficulty === difficulty);
  }
  
  // Paginate
  const startIndex = (page - 1) * size;
  const endIndex = startIndex + size;
  const paginatedQuizzes = filteredQuizzes.slice(startIndex, endIndex);
  
  const response: DtoQuizListPagedResponse = {
    success: true,
    data: {
      items: paginatedQuizzes,
      meta: {
        page,
        size,
        total: filteredQuizzes.length,
        total_pages: Math.ceil(filteredQuizzes.length / size)
      }
    }
  };
  
  return NextResponse.json(response);
}

// POST /api/mock/quizzes
export async function POST(request: NextRequest) {
  try {
    const body: DtoQuizRequest = await request.json();
    
    // Create new quiz
    const newQuiz = {
      id: mockQuizzes.length + 1,
      question: body.question,
      options: body.options,
      difficulty: body.difficulty,
      created_at: new Date().toISOString()
    };
    
    // Add to mock data
    mockQuizzes.push(newQuiz);
    quizAnswers[newQuiz.id] = body.answer;
    
    const response: DtoQuizResponseWrapped = {
      success: true,
      data: newQuiz
    };
    
    return NextResponse.json(response, { status: 201 });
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