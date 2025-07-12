'use client';

import { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Article } from '@/types/article';
import css from './FeaturedCarouselHero.module.css';
import {clientRequest} from "@/lib/clientApi";
import { PagingResult } from '@/types/response';

export default function FeaturedCarouselHero() {
  const [items, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clientRequest<PagingResult<Article>>(`/api/article/feed`)
      .then(res => res.items)
      .then(setArticles)
      .finally(() => setLoading(false));
  }, []);


  // number of real slides
  const totalItems = items.length;
  // duplicate for infinite scrolling
  const slides = [...items, ...items]; // length = 2 * totalItems

  // current index into `slides`
  const [idx, setIdx] = useState(0);
  // toggle to disable/enable CSS transition on snap-back
  const [anim, setAnim] = useState(true);

  // auto-advance every 10s if more than one slide
  useEffect(() => {
    if (totalItems < 2) return;
    const timer = setInterval(() => setIdx(i => i + 1), 10_000);
    return () => clearInterval(timer);
  }, [totalItems]);

  // when transition ends, if we're on the first duplicate, snap back
  const onTransitionEnd = () => {
    if (idx === totalItems) {
      setAnim(false);   // remove transition
      setIdx(0);        // jump to real slide 0
    }
  };

  // re-enable animation once we've jumped
  useEffect(() => {
    if (!anim) {
      requestAnimationFrame(() => setAnim(true));
    }
  }, [anim]);

  // placeholder when no items
  if (totalItems === 0) {
    return (
      <section className={css.wrapper}>
        <div className="flex items-center justify-center h-full bg-slate-200 dark:bg-slate-700">
          <p className="text-gray-500 dark:text-gray-400">
            No featured articles yet.
          </p>
        </div>
      </section>
    );
  }

  // total slides in the rail
  const N = slides.length;

  return (
    <section className={css.wrapper}>
      {/* slide rail */}
      <div
        className={css.rail}
        style={{
          width: `${N * 100}%`,
          transform: `translateX(-${idx * (100 / N)}%)`,
          transition: anim ? undefined : 'none',
        }}
        onTransitionEnd={onTransitionEnd}
      >
        {slides.map((a, i) => {
          const cats = (a.categories);
          return (
            <div
              key={i}
              className={css.slide}
              style={{
                width: `${100 / N}%`,
                backgroundImage: a.thumbnail
                  ? `url(${a.thumbnail})`
                  : 'linear-gradient(135deg,#334155,#0f172a)',
              }}
            >
              <div className={css.grad} />

              {/* caption */}
              <div className={css.caption}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    lineHeight: 1.25,
                    marginBottom: '0.5rem',
                    textShadow: '0 2px 4px rgba(0,0,0,.5)',
                  }}
                >
                  {a.title}
                </h2>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    fontSize: '.875rem',
                    color: '#e5e7eb',
                    marginBottom: '1rem',
                    flexWrap: 'wrap',
                  }}
                >
                  {a.pubDate && (
                    <time>{dayjs(a.pubDate).format('YYYY.MM.DD')}</time>
                  )}
                  {cats?.map((cat)=> cat.category_id).slice(0, 3).map(c => (
                    <span
                      key={c}
                      style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        background: '#0ea5e9',
                        fontSize: '.75rem',
                      }}
                    >
                      {c}
                    </span>
                  ))}
                  {cats?.length > 3 && (
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        background: 'rgba(14,165,233,.7)',
                        fontSize: '.75rem',
                      }}
                    >
                      +{cats?.length - 3}
                    </span>
                  )}
                </div>

                <Link
                  href={a.link}
                  target="_blank"
                  style={{
                    display: 'inline-block',
                    padding: '8px 20px',
                    borderRadius: '9999px',
                    background: '#0ea5e9',
                    color: '#fff',
                    fontSize: '.875rem',
                    fontWeight: 500,
                    boxShadow: '0 2px 6px rgba(0,0,0,.25)',
                    textDecoration: 'none',
                    transition: 'transform .2s',
                  }}
                  onMouseEnter={e =>
                    (e.currentTarget.style.transform = 'translateY(-2px)')
                  }
                  onMouseLeave={e =>
                    (e.currentTarget.style.transform = 'translateY(0)')
                  }
                >
                  Read Article
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* nav arrows */}
      {totalItems > 1 && (
        <>
          <button
            className={`${css.arrow} ${css.arrowLeft}`}
            onClick={() => setIdx(i => Math.max(i - 1, 0))}
          >
            <ChevronLeft size={24} />
          </button>
          <button
            className={`${css.arrow} ${css.arrowRight}`}
            onClick={() => setIdx(i => i + 1)}
          >
            <ChevronRight size={24} />
          </button>
        </>
      )}

      {/* dots */}
      {totalItems > 1 && (
        <div className={css.dots}>
          {Array.from({ length: totalItems }).map((_, i) => (
            <button
              key={i}
              className={`${css.dot} ${
                i === idx % totalItems ? css.dotActive : ''
              }`}
              onClick={() => setIdx(i)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
