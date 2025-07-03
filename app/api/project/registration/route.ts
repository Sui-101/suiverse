import { NextResponse } from 'next/server';
import { BACKEND_BASE_URL } from '@/lib/config';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const res = await fetch(`${BACKEND_BASE_URL}/api/project/registration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to request project listing' },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const idx = searchParams.get('idx') || '1';
  const size = searchParams.get('size') || '10';
  try {
    const params = new URLSearchParams({ idx, size });
    const url = `${BACKEND_BASE_URL}/api/project/registration?${params.toString()}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('backend error');
    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to fetch project requests' },
      { status: 500 }
    );
  }
}
