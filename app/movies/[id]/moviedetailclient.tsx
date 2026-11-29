'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SiteHeader } from '@/components/site-header';
import styles from './detail.module.css';

export interface MovieDetailData {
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
  director?: string;
  cast?: string;
  score?: string;
}

interface MovieDetailClientProps {
  movie: MovieDetailData;
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours <= 0) return `${mins} Menit`;
  return `${hours} Jam ${mins} Menit`;
}

export default function MovieDetailClient({ movie }: MovieDetailClientProps) {
  const router = useRouter();
  const [reminderSet, setReminderSet] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (pesan: string) => {
    setToast(pesan);
    setTimeout(() => setToast(''), 3000);
  };

  const isNowShowing = movie.status.toUpperCase() !== 'COMING_SOON';

  const handleReminder = () => {
    const next = !reminderSet;
    setReminderSet(next);
    showToast(next ? `Pengingat ${movie.title} diaktifkan.` : 'Pengingat dinonaktifkan.');
  };

  return (
    <div className={styles.pageWrapper}>
      <SiteHeader />

      <main className={styles.main}>
        <section className={styles.detailHero}>
          <div className={styles.detailContainer}>
            <div className={styles.detailPoster}>
              <img src={movie.posterUrl} alt={movie.title} />
            </div>

            <div>
              <span className={`${styles.eyebrow} ${isNowShowing ? styles.eyebrowNow : ''}`}>
                {isNowShowing ? 'Sedang Tayang' : 'Segera Tayang'}
              </span>
              <h1 className={styles.detailTitle}>{movie.title}</h1>

              <div className={styles.detailTags}>
                {movie.score && (
                  <span className={`${styles.detailTag} ${styles.detailTagRating}`}>
                    {movie.score}
                  </span>
                )}
                <span className={styles.detailTag}>{movie.genre}</span>
                <span className={styles.detailTag}>{formatDuration(movie.durationMin)}</span>
                <span className={styles.detailTag}>{movie.rating}</span>
              </div>

              <p className={styles.detailSynopsisPreview}>{movie.synopsis}</p>

              <div className={styles.detailActions}>
                {isNowShowing ? (
                  <button
                    className={styles.buyBtn}
                    type="button"
                    onClick={() => router.push(`/showtimes?movie=${movie.slug}`)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" style={{ marginRight: '8px' }}>
                      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                      <path d="M13 5v2m0 10v2m0-8v2" />
                    </svg>
                    Beli Tiket
                  </button>
                ) : (
                  <button
                    className={`${styles.remindBtn} ${reminderSet ? styles.remindBtnSet : ''}`}
                    type="button"
                    onClick={handleReminder}
                  >
                    {reminderSet ? (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" style={{ marginRight: '8px' }}>
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                        Pengingat aktif
                      </>
                    ) : (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '8px' }}>
                          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                        </svg>
                        Ingatkan Saya
                      </>
                    )}
                  </button>
                )}

                <Link className={styles.ghostBtn} href="/movies">
                  ← Kembali ke Katalog
                </Link>
              </div>
            </div>
          </div>
        </section>

        <div className={styles.contentWrapper}>
          <div>
            <section className={styles.synopsisCard}>
              <h2 className={styles.cardTitle}>Sinopsis Lengkap</h2>
              <p className={styles.fullSynopsis}>{movie.synopsis}</p>
            </section>

            <section className={styles.trailerCard}>
              <h2 className={styles.cardTitle}>Official Trailer</h2>
              <div
                className={styles.videoPlaceholder}
                onClick={() => showToast('Memutar trailer film...')}
              >
                <img src={movie.posterUrl} alt="Trailer Thumbnail" />
                <div className={styles.playIcon}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="6 4 20 12 6 20 6 4" />
                  </svg>
                </div>
                <span className={styles.trailerLabel}>Putar Official Trailer</span>
              </div>
            </section>
          </div>

          <div>
            <div className={styles.infoSidebar}>
              <h3 className={`${styles.cardTitle} ${styles.sidebarTitle}`}>Informasi Film</h3>

              <div className={styles.infoGroup}>
                <div className={styles.infoLabel}>Tanggal Rilis</div>
                <div className={styles.infoValue}>{movie.releaseDate}</div>
              </div>
              <div className={styles.infoGroup}>
                <div className={styles.infoLabel}>Sutradara</div>
                <div className={styles.infoValue}>{movie.director || 'Tim Produksi'}</div>
              </div>
              <div className={styles.infoGroup}>
                <div className={styles.infoLabel}>Pemeran Utama</div>
                <div className={styles.infoValue}>{movie.cast || 'Pemeran Pilihan'}</div>
              </div>
              <div className={styles.infoGroup}>
                <div className={styles.infoLabel}>Bahasa / Subtitle</div>
                <div className={styles.infoValue}>Inggris (Subtitle Indonesia)</div>
              </div>
            </div>
          </div>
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
          <nav className={styles.footerLinks}>
            <Link href="/promotions">Promotions</Link>
            <Link href="/movies">Coming Soon</Link>
          </nav>
        </div>
      </footer>

      {toast && (
        <div className={`${styles.toast} ${styles.toastVisible}`}>
          {toast}
        </div>
      )}
    </div>
  );
}