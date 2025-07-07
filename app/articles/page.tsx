import FeaturedCarouselHero from '@/components/articles/FeaturedCarouselHero';
import ArticleDashboard from '@/components/articles/ArticleDashboard';
import type { Article } from '@/types/article';
import { serverRequest } from '@/lib/serverApi';

// shape of paginated API response
interface PagingResult<T> {
  idx: number;
  size: number;
  total: number;
  items: T[];
}
interface ApiResponse<T> {
  error: string;
  result: T;
}

export default async function ArticlesIndex() {
  // fetch featured carousel (first page: idx=1, size=10)
  const featuredRes = await serverRequest<ApiResponse<PagingResult<Article>>>(
    '/api/article/list?idx=1&size=10'
  );
  // fetch dashboard articles (first page: idx=1, size=100)
  const articlesRes = await serverRequest<ApiResponse<PagingResult<Article>>>(
    '/api/article/list?idx=1&size=100'
  );

  // handle any API errors if needed
  if (featuredRes.error) {
    console.error('Featured API error:', featuredRes.error);
  }
  if (articlesRes.error) {
    console.error('Articles API error:', articlesRes.error);
  }

  // unwrap the `result.items` arrays
  const featuredItems = featuredRes.result?.items ?? [];
  const dashboardItems = articlesRes.result?.items ?? [];

  return (
    <>
      <FeaturedCarouselHero items={featuredItems} />
      <ArticleDashboard articles={dashboardItems} />
    </>
  );
}
