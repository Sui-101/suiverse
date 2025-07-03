"use client";
import Image from 'next/image';
import dayjs from 'dayjs';
import { Heart } from 'lucide-react';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import type { Article } from '@/types/article';
// import your admin-email list (or array) from config/env
import { ADMIN_EMAILS } from '@/lib/config';

interface Props {
  article: Article;
}

export default function ArticleCard({ article }: Props) {
  const [liked, setLiked] = useState(article.am_i_like);
  const [count, setCount] = useState(article.heart);
  const { data: session } = useSession();

  // Determine admin status by email (fallback if no role in session)
  const isAdmin = !!session?.user?.email && ADMIN_EMAILS.includes(session.user.email);

  async function toggleHeart() {
    if (!session?.user) return;
    try {
      await fetch(`/api/article/heart?id=${article.id}`, { method: 'PUT' });
      setLiked(!liked);
      setCount(c => (liked ? c - 1 : c + 1));
    } catch (err) {
      console.error('heart failed', err);
    }
  }

  return (
    <div className="rounded-lg overflow-hidden shadow hover:shadow-lg bg-white/80 border border-sky-200">
      <a href={article.link} target="_blank" rel="noopener noreferrer">
        <div className="relative h-40 sm:h-52">
          {article.thumbnail && (
            <Image
              src={article.thumbnail}
              alt=""
              fill
              sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
              className="object-cover"
            />
          )}
        </div>
      </a>
      <div className="p-4 text-gray-900">
        <h3 className="font-semibold mb-1 line-clamp-2">
          {article.title || article.link}
        </h3>

        {/* Date · Author line */}
        {(article.pubDate || article.author) && (
          <div className="flex items-center text-sm text-gray-400 mb-2 space-x-1">
            {article.pubDate && (
              <time>
                {dayjs(article.pubDate).format('YYYY-MM-DD')}
              </time>
            )}
            {article.pubDate && article.author && <span>·</span>}
            {article.author && <span>by {article.author.name}</span>}
          </div>
        )}

        {/* Tags + Heart */}
        <div className="mt-2 flex items-center justify-between">
          <div className="flex flex-wrap gap-1">
            {(Array.isArray(article.categories)
              ? article.categories
              : typeof article.categories === 'string'
              ? [article.categories]
              : []
            ).map(cat => (
              <span
                key={cat}
                className="text-xs px-1.5 py-0.5 rounded bg-sky-100 text-sky-800"
              >
                {cat}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={toggleHeart}
            className={`flex items-center gap-1 text-sm ${
              liked ? 'text-red-500' : 'text-gray-400'
            }`}
          >
            <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
            {count}
          </button>
        </div>

        {/* Admin: State toggle */}
        {isAdmin && (
          <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-end space-x-2">
            <span className="text-xs text-gray-500 uppercase">
              {article.state}
            </span>
            <button
              onClick={async () => {
                const newState =
                  article.state === 'PUBLIC' ? 'PRIVATE' : 'PUBLIC';
                await fetch(`/api/article/state?state=${newState}`, {
                  method: 'PUT',
                });
                // ideally refresh or mutate SWR/cache here
              }}
              className="px-2 py-1 text-sm bg-sky-600 text-white rounded hover:bg-sky-700"
            >
              {article.state === 'PUBLIC'
                ? 'Make Private'
                : 'Make Public'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
