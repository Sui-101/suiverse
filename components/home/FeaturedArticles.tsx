import { serverApi } from '@/lib/api/server';
import { ArticleResponse, ArticleStatus } from '@/types/article';
import ArticleCard from '@/components/articles/ArticleCard';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default async function FeaturedArticles() {
  const { items: articles } = await serverApi.article.feed({
    idx: 1,
    size: 6,
  });

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-white mb-4">
          Featured Articles
        </h2>
        <p className="text-xl text-gray-300">
          Stay updated with the latest insights from the Sui ecosystem
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {articles && articles.map((article: ArticleResponse) => (
          <ArticleCard key={article.article_id} article={article} />
        ))}
      </div>
      
      <div className="text-center mt-12">
        <Link
          href="/articles"
          className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 font-semibold text-lg transition-colors"
        >
          View All Articles
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </section>
  );
}
