import FeaturedCarouselHero from '@/components/articles/FeaturedCarouselHero';
import ArticleDashboard from '@/components/articles/ArticleDashboard';
import type { Article } from '@/types/article';
import { backendRequest } from '@/lib/api';

export default async function ArticlesIndex() {
  const feedData = await backendRequest<{ result: Article[] }>(
    `/api/article/list?idx=1&size=10`,
    { next: { revalidate: 3600 } }
  );
  const featured: Article[] = Array.isArray(feedData.result)
    ? feedData.result
    : [];

  const listData = await backendRequest<{ result: Article[] }>(
    `/api/article/list?idx=1&size=100`
  );
  const articles: Article[] = Array.isArray(listData.result)
    ? listData.result
    : [];

  return (
    <>
      <FeaturedCarouselHero items={featured} />
      <ArticleDashboard articles={articles} />
    </>
  );
}
