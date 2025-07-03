import { NextResponse } from 'next/server';
import { BACKEND_BASE_URL } from '@/lib/config';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') ?? 'others';
  const idx = searchParams.get('idx') || '1';
  const size = searchParams.get('size') || '10';

  try {
    const params = new URLSearchParams({ type, idx, size });
    const url = `${BACKEND_BASE_URL}/api/articles?${params.toString()}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error('backend error');
    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}
