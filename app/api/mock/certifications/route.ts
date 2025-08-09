import { NextRequest, NextResponse } from 'next/server';
import type { DtoCertificationListPagedResponse } from '@/src/infrastructure/api/generated/models';
import { mockCertifications } from '../data/examData';

// GET /api/mock/certifications
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get('page') || '1');
  const size = parseInt(searchParams.get('size') || '10');
  const level = searchParams.get('level');
  
  // Filter certifications
  let filteredCerts = mockCertifications;
  if (level) {
    filteredCerts = filteredCerts.filter(c => c.level === level);
  }
  
  // Paginate
  const startIndex = (page - 1) * size;
  const endIndex = startIndex + size;
  const paginatedCerts = filteredCerts.slice(startIndex, endIndex);
  
  const response: DtoCertificationListPagedResponse = {
    success: true,
    data: {
      items: paginatedCerts,
      meta: {
        page,
        size,
        total: filteredCerts.length,
        total_pages: Math.ceil(filteredCerts.length / size)
      }
    }
  };
  
  return NextResponse.json(response);
}