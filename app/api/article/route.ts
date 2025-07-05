import { NextResponse } from 'next/server';
import { backendRequest } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') ?? 'others';
  const idx = searchParams.get('idx') || '1';
  const size = searchParams.get('size') || '10';

  try {
    const params = new URLSearchParams({ type, idx, size });
    const data = await backendRequest(`/api/articles?${params.toString()}`);

    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}
