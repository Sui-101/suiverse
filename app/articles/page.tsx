import FeaturedCarouselHero from '@/components/articles/FeaturedCarouselHero'
import ArticleDashboard from '@/components/articles/ArticleDashboard'
import type { Article } from '@/types/article'
import { serverRequest } from '@/lib/serverApi' 

export default async function ArticlesIndex() {
  const featured = await serverRequest<Article[]>('/api/article/list?idx=1&size=10')
  const articles = await serverRequest<Article[]>('/api/article/list?idx=1&size=100')

  return (
    <>
      <FeaturedCarouselHero items={featured} />
      <ArticleDashboard articles={articles} />
    </>
  )
}
