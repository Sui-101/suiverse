import FeaturedCarouselHero from '@/components/articles/FeaturedCarouselHero';
import ArticleDashboard from '@/components/articles/ArticleDashboard';
import type { Article } from '@/types/article';
import { backendRequest } from '@/lib/api';

export default async function ArticlesIndex() {
  const feedData = await backendRequest<{ items: Article[] }>(
    `/api/article?size=10`,
    { next: { revalidate: 3600 } }
  );
  const featured: Article[] = Array.isArray(feedData.items)
    ? feedData.items
    : [];

  const listData = await backendRequest<{ items: Article[] }>(`/api/article`);
  const articles: Article[] = Array.isArray(listData.items)
    ? listData.items
    : [];

  return (
    <>
      <FeaturedCarouselHero items={featured} />
      <ArticleDashboard articles={articles} />
    </>
  );
}
