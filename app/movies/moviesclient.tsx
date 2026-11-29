'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import styles from './movies.module.css';

export interface MovieItem {
  id: string;
  slug: string;
  title: string;
  genre: string;
  durationMin: number;
  rating: string;
  synopsis: string;
  posterUrl: string;
  status: string;
  releaseDate: string;
}

interface MoviesClientProps {
  movies: MovieItem[];
}

export default function MoviesClient({ movies }: MoviesClientProps) {
  const [currentTab, setCurrentTab] = useState<'now-showing' | 'coming-soon'>('now-showing');

  const filteredMovies = movies.filter((movie) => {
    const isComingSoon = movie.status.toUpperCase() === 'COMING_SOON';
    return currentTab === 'now-showing' ? !isComingSoon : isComingSoon;
  });

  return (
    <div className={styles.pageWrapper}>
      <SiteHeader />

      <main className={styles.moviesContainer}>
        <div className={styles.pageHeader}>
          <Link href="/" className={styles.backBtn} aria-label="Kembali ke beranda">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </Link>
          <h1 className={styles.pageTitle}>All Movies</h1>
        </div>

        <div className={styles.tabsWrapper}>
          <button
            type="button"
            className={`${styles.tabBtn} ${currentTab === 'now-showing' ? styles.tabBtnActive : ''}`}
            onClick={() => setCurrentTab('now-showing')}
          >
            NOW SHOWING
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${currentTab === 'coming-soon' ? styles.tabBtnActive : ''}`}
            onClick={() => setCurrentTab('coming-soon')}
          >
            COMING SOON
          </button>
        </div>

        <div className={styles.moviesGrid}>
          {filteredMovies.length > 0 ? (
            filteredMovies.map((movie) => (
              <Link
                key={movie.id}
                href={`/movies/${movie.slug}`}
                className={styles.movieCard}
              >
                <div className={styles.moviePosterWrap}>
                  <img src={movie.posterUrl} alt={movie.title} loading="lazy" />
                </div>
                <h3 className={styles.movieCardTitle}>{movie.title}</h3>
                <span className={styles.movieCardDate}>Rilis: {movie.releaseDate}</span>
              </Link>
            ))
          ) : (
            <div className={styles.emptyState}>
              Tidak ada film untuk kategori ini.
            </div>
          )}
        </div>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div>
            <Link className={`${styles.brand} ${styles.footerBrand}`} href="/">
              <span className={styles.brandTix}>TIX</span>
              <span className={styles.brandId}>ID</span>
              <span className={styles.brandDot}></span>
            </Link>
            <p className={styles.footerCaption}>Cari film. Pesan tiket. Nikmati ceritanya.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}