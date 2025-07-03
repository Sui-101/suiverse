'use client';
import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dayjs from 'dayjs';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Article } from '@/types/article';

interface Props { items: Article[]; }

export default function FeedCarousel({ items }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const CARD_WIDTH = 280; // adjust to card width + gap

  const scroll = (dir: 1 | -1) => {
    container.current?.scrollBy({ left: dir * CARD_WIDTH, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <button
        onClick={() => scroll(-1)}
        aria-label="Prev"
        className="absolute left-0 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow hover:bg-white"
      >
        <ChevronLeft />
      </button>

      <div
        ref={container}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-px-6 scrollbar-hide px-6 py-2"
      >
        {items.map((a) => (
          <Link
            key={a.id}
            href={a.link}
            target="_blank"
            className="snap-start shrink-0 w-64 bg-white rounded-2xl overflow-hidden shadow-lg transform transition hover:-translate-y-1 hover:shadow-2xl"
          >
            {a.thumbnail ? (
              <div className="relative h-40 bg-gray-100">
                <Image src={a.thumbnail} fill alt="" className="object-cover" />
              </div>
            ) : (
              <div className="h-40 bg-gray-200" />
            )}
            <div className="p-4">
              <h3 className="font-semibold text-lg line-clamp-2 mb-2 text-gray-900">
                {a.title}
              </h3>
              {a.pubDate && (
                <time className="text-sm text-gray-500">
                  {dayjs(a.pubDate).format('YYYY-MM-DD')}
                </time>
              )}
            </div>
          </Link>
        ))}
      </div>

      <button
        onClick={() => scroll(1)}
        aria-label="Next"
        className="absolute right-0 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow hover:bg-white"
      >
        <ChevronRight />
      </button>
    </div>
  );
}
