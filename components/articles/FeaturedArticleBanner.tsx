'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Article } from '@/types/article';
import styles from './FeaturedArticleBanner.module.css';

interface Props {
  article: Article;
}

export default function FeaturedArticleBanner({ article }: Props) {
  return (
    <section style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
      {/* fixed-width wrapper */}
      <div className={styles.bannerWrapper}>
        {/* 16:9 box */}
        <div className={styles.hero}>
          {/* cover image fills the box */}
          <Image
            src={article.thumbnail ?? '/placeholder.jpg'}
            alt={article.title}
            /* fill prop = absolutely-positioned */
            fill
            /* keep full image without cropping */
            style={{ objectFit: 'contain', objectPosition: 'center', background: '#f3f4f6' }}
            priority
          />

          {/* bottom gradient for text readability */}
          <div className={styles.gradient} />

          {/* caption */}
          <div className={styles.caption}>
            <h1
              style={{
                margin: 0,
                fontSize: '1.5rem',
                fontWeight: 800,
                textShadow: '0 2px 4px rgba(0,0,0,0.5)',
              }}
            >
              {article.title}
            </h1>

            <Link
              href={article.link}
              style={{
                display: 'inline-block',
                marginTop: '0.5rem',
                padding: '0.5rem 1rem',
                borderRadius: '9999px',
                background: '#0ea5e9',     /* sky-500 */
                color: '#ffffff',
                fontSize: '0.875rem',
                fontWeight: 500,
                boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
              }}
            >
              Read Article
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
