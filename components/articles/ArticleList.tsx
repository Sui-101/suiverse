'use client';

import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import ArticleCard from './ArticleCard';
import type { Article } from '@/types/article';
import { parseCategories } from '@/lib/utils';

type NormArticle = Article & { categories: string[] };

export default function ArticleList({ articles }: { articles: Article[] }) {
  const [selectedTag, setSelectedTag] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const normalized = useMemo<NormArticle[]>(
    () =>
      articles.map(a => ({
        ...a,
        categories: parseCategories((a as any).categories),
      })),
    [articles]
  );

  const { groups, tags } = useMemo(() => {
    const map: Record<string, NormArticle[]> = {};
    normalized.forEach(a => {
      const cats = a.categories.length ? a.categories : ['Others'];
      cats.forEach(c => {
        if (!map[c]) map[c] = [];
        if (!map[c].some(x => x.id === a.id)) map[c].push(a);
      });
    });
    return { groups: map, tags: ['All', ...Object.keys(map)] };
  }, [normalized]);

  const filtered = useMemo(() => {
    const base = selectedTag === 'All' ? normalized : groups[selectedTag] || [];
    if (!searchTerm) return base;
    const q = searchTerm.toLowerCase();
    return base.filter(a =>
      a.title.toLowerCase().includes(q) ||
      a.author.name.toLowerCase().includes(q) ||
      a.categories.some(c => c.toLowerCase().includes(q))
    );
  }, [normalized, groups, selectedTag, searchTerm]);


  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value),
    []
  );
  const handleTagSelect = useCallback((tag: string) => {
    setSelectedTag(tag);
    setSearchTerm('');
  }, []);


  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);


  return (
    <div className="w-full px-2 sm:px-4 lg:px-0">

      <div className="relative w-full mb-8">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search articles…"
          value={searchTerm}
          onChange={handleSearch}
          className="w-full pl-11 pr-4 py-3 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
        />
        <svg
          className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1116.65 16.65z" />
        </svg>
      </div>

      {/* 카테고리 탭 */}
      <ul className="flex flex-wrap gap-6 overflow-x-auto pb-2 mb-6 border-b hide-scrollbar">
        {tags.map(tag => (
          <li key={tag} className="whitespace-nowrap">
            <button
              onClick={() => handleTagSelect(tag)}
              className={`pb-2 font-medium transition-colors ${
                selectedTag === tag
                  ? 'text-sky-600 border-b-2 border-sky-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {tag}
              {tag !== 'All' && (
                <span className="ml-1 text-sm text-gray-400">
                  {groups[tag]?.length || normalized.length}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>


      {filtered.length > 0 ? (
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map(article => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 min-h-[40vh] text-gray-500">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-16 h-16 mb-6 stroke-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1116.65 16.65z" />
          </svg>
          {searchTerm
            ? `No articles match “${searchTerm}”.`
            : 'No articles yet. Come back later or write the first one!'}
        </div>
      )}
    </div>
  );
}
