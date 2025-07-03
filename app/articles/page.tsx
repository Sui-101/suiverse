import FeaturedCarouselHero from '@/components/articles/FeaturedCarouselHero';
import ArticleDashboard from '@/components/articles/ArticleDashboard';
import type { Article } from '@/types/article';
import { BACKEND_BASE_URL } from '@/lib/config';

export default async function ArticlesIndex() {
  const feedRes = await fetch(
    `${BACKEND_BASE_URL}/api/article?size=10`,
    { next: { revalidate: 3600 } }
  );
  const feedData = await feedRes.json();
  const featured: Article[] = Array.isArray(feedData.items)
    ? feedData.items
    : [];

  const listRes = await fetch(
    `${BACKEND_BASE_URL}/api/article?idx=1&size=50`,
    { next: { revalidate: 3600 } }
  );
  const listData = await listRes.json();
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
