import { NextRequest, NextResponse } from 'next/server';
import type { DtoCertificationResponseWrapped } from '@/src/infrastructure/api/generated/models';
import { mockCertifications } from '../../data/examData';

// GET /api/mock/certifications/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const certification = mockCertifications.find(c => c.id === parseInt(id));
  
  if (!certification) {
    return NextResponse.json(
      { 
        success: false, 
        error: { 
          code: 'NOT_FOUND', 
          message: 'Certification not found' 
        } 
      },
      { status: 404 }
    );
  }
  
  const response: DtoCertificationResponseWrapped = {
    success: true,
    data: certification
  };
  
  return NextResponse.json(response);
}