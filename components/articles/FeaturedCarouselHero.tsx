'use client';

import React, { useState, useEffect, useRef } from 'react';
import dayjs from 'dayjs';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Article } from '@/types/article';

interface Props {
  items: Article[];
}

export default function FeaturedCarouselHero({ items }: Props) {
  const total = items.length;
  // We duplicate the slides array so we can loop seamlessly
  const slides = [...items, ...items];

  const [index, setIndex] = useState(0);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Auto-advance every 7 seconds
  useEffect(() => {
    if (total < 2) return;
    const id = setInterval(() => {
      setIndex(i => i + 1);
    }, 7000);
    return () => clearInterval(id);
  }, [total]);

  // When we hit the “duplicate” halfway point, snap back to 0
  const onTransitionEnd = () => {
    // if we've just animated to slide total (the first duplicated slide),
    // jump back to real index 0 without animation
    if (index === total) {
      setTransitionEnabled(false);
      setIndex(0);
    }
  };

  // After snapping back, re-enable the transition for the next move
  useEffect(() => {
    if (!transitionEnabled) {
      // next tick, turn transitions back on
      requestAnimationFrame(() => {
        setTransitionEnabled(true);
      });
    }
  }, [transitionEnabled]);

  // Guards
  if (total === 0) return null;

  const goPrev = () => {
    setIndex(i => Math.max(i - 1, 0));
  };
  const goNext = () => {
    setIndex(i => i + 1);
  };

  return (
    <section className="relative w-full h-[75vh] overflow-hidden">
      {/* Slides container */}
      <div
        ref={wrapperRef}
        className="flex h-full"
        style={{
          width: `${100 * slides.length}vw`,
          transform: `translateX(-${index * 100}vw)`,
          transition: transitionEnabled
            ? 'transform 1s ease-in-out'
            : 'none',
        }}
        onTransitionEnd={onTransitionEnd}
      >
        {slides.map((a, idx) => {
          const cats = Array.isArray(a?.categories)
            ? a.categories
            : [];
          return (
            <div
              key={idx}
              className="w-screen h-full flex-shrink-0 relative bg-cover bg-center"
              style={{ backgroundImage: `url(${a.thumbnail})` }}
            >
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

              {/* Bottom-left text */}
              <div className="absolute bottom-0 left-0 w-full md:w-1/2 lg:w-1/3 px-8 pb-8 text-white">
                <h2 className="text-2xl md:text-3xl font-extrabold leading-tight mb-2">
                  {a.title}
                </h2>
                <div className="flex items-center gap-4 text-sm text-gray-200 mb-4">
                  {a.pubDate && (
                    <time>
                      {dayjs(a.pubDate).format('YYYY.MM.DD')}
                    </time>
                  )}
                  {cats.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {cats.slice(0, 3).map(c => (
                        <span
                          key={c}
                          className="px-2 py-0.5 bg-sky-500 text-white rounded text-xs"
                        >
                          {c}
                        </span>
                      ))}
                      {cats.length > 3 && (
                        <span className="px-2 py-0.5 bg-sky-500/70 text-white rounded text-xs">
                          +{cats.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <Link
                  href={a.link}
                  target="_blank"
                  className="
                    inline-block bg-sky-600 hover:bg-sky-700
                    text-white font-medium
                    px-5 py-2 rounded-full shadow-lg
                    transition transform hover:-translate-y-0.5
                  "
                >
                  Read Article
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Prev / Next */}
      {total > 1 && (
        <>
          <button
            onClick={goPrev}
            aria-label="Previous"
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-3 rounded-full shadow transition"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            onClick={goNext}
            aria-label="Next"
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-3 rounded-full shadow transition"
          >
            <ChevronRight size={24} />
          </button>
        </>
      )}

      {/* Dots */}
      {total > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {Array.from({ length: total }).map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={`
                w-2 h-2 rounded-full transition
                ${i === (index % total)
                  ? 'bg-white'
                  : 'bg-white/50 hover:bg-white/80'}
              `}
            />
          ))}
        </div>
      )}
    </section>
  );
}
