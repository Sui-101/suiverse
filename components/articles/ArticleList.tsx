'use client';

import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import ArticleCard from './ArticleCard';
import type { Article } from '@/types/article';

// Extended article type with guaranteed categories array
type NormArticle = Article & { categories: string[] };

/** JSON-string → string[] */
function parseCategories(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try { const j = JSON.parse(raw); return Array.isArray(j) ? j : []; } catch { return []; }
  }
  return [];
}

export default function ArticleList({ articles }: { articles: Article[] }) {
  const [selectedTag, setSelectedTag] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Normalize articles, ensuring categories is always defined
  const normalized = useMemo<NormArticle[]>(
    () =>
      articles.map(a => ({
        ...a,
        categories: parseCategories((a as any).categories),
      })),
    [articles]
  );

  // Group by category and build tag list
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

  // Filter by selected tag and search term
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

  // Focus search input on Ctrl+F
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Search input with icon */}
      <div className="relative max-w-lg mx-auto mb-8">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search articles…"
          value={searchTerm}
          onChange={handleSearch}
          className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
        />
        <svg
          className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1116.65 16.65z" />
        </svg>
      </div>

      {/* Category tabs */}
      <ul className="flex space-x-6 overflow-x-auto pb-2 mb-6 border-b hide-scrollbar">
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

      {/* Articles grid or empty state */}
      {filtered.length > 0 ? (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(article => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-500 py-16 min-h-[30px]">
          No articles match “{searchTerm}”
        </div>
      )}
    </div>
  );
}