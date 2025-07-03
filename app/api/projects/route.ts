import { NextResponse } from 'next/server';
import { BACKEND_BASE_URL } from '@/lib/config';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const res = await fetch(`${BACKEND_BASE_URL}/api/projects`);
    if (!res.ok) throw new Error('backend error');
    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}
