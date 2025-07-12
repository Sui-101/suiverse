import { NextResponse } from 'next/server';
import { serverRequest } from '@/lib/serverApi';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const idx = searchParams.get('idx') || '1';
  const size = searchParams.get('size') || '10';
  const status = searchParams.get('status');

  try {
    const params = new URLSearchParams({ idx, size });
    if (status) params.set('status', status);
    const data = await serverRequest(`/api/article/list?${params.toString()}`);

    // The backend returns `{ error: string, result: any[] }`.
    const items = Array.isArray((data as any).result)
      ? (data as any).result.map((a: any) => ({
          id: a.article_id,
          title: a.title,
          link: a.link,
          thumbnail: a.image?.url ?? undefined,
          pubDate: a.created_at
            ? new Date(a.created_at * 1000).toISOString()
            : undefined,
          categories: [],
          language: '',
          heart: Array.isArray(a.likes) ? a.likes.length : 0,
          author: a.authors?.[0] || { name: '', X: '', image: '' },
          org: a.org || { name: '', X: '', image: '' },
          registrar: a.registrar || { name: '', X: '', image: '' },
          am_i_like: false,
          state:
            a.status === 0
              ? 'PUBLIC'
              : a.status === 1
                ? 'DRAFT'
                : 'PRIVATE',
        }))
      : [];

    return NextResponse.json({ items });
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}
