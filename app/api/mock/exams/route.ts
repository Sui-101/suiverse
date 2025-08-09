import { NextRequest, NextResponse } from 'next/server';
import type { 
  DtoExamListPagedResponse,
  DtoExamResponseWrapped,
  DtoExamRequest
} from '@/src/infrastructure/api/generated/models';
import { mockExams } from '../data/examData';

// GET /api/mock/exams
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get('page') || '1');
  const size = parseInt(searchParams.get('size') || '10');
  const difficulty = searchParams.get('difficulty');
  const certificationId = searchParams.get('certification_id');
  
  // Filter exams
  let filteredExams = mockExams;
  if (difficulty) {
    filteredExams = filteredExams.filter(e => e.difficulty === difficulty);
  }
  if (certificationId) {
    filteredExams = filteredExams.filter(e => e.certification_id === parseInt(certificationId));
  }
  
  // Paginate
  const startIndex = (page - 1) * size;
  const endIndex = startIndex + size;
  const paginatedExams = filteredExams.slice(startIndex, endIndex);
  
  const response: DtoExamListPagedResponse = {
    success: true,
    data: {
      items: paginatedExams,
      meta: {
        page,
        size,
        total: filteredExams.length,
        total_pages: Math.ceil(filteredExams.length / size)
      }
    }
  };
  
  return NextResponse.json(response);
}

// POST /api/mock/exams
export async function POST(request: NextRequest) {
  try {
    const body: DtoExamRequest = await request.json();
    
    // Create new exam
    const newExam = {
      id: mockExams.length + 1,
      certification_id: body.certification_id || 0,
      title: body.title,
      description: body.description || '',
      question_count: body.question_count,
      passing_score: body.passing_score,
      time_limit: body.time_limit,
      difficulty: body.difficulty || 'medium',
      status: 'active' as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    // Add to mock data
    mockExams.push(newExam);
    
    const response: DtoExamResponseWrapped = {
      success: true,
      data: newExam
    };
    
    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: { 
          code: 'INVALID_REQUEST', 
          message: 'Invalid exam data' 
        } 
      },
      { status: 400 }
    );
  }
}