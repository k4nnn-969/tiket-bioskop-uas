'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SiteHeader } from '@/components/site-header';
import styles from './page.module.css';

export interface HomeMovie {
  id: string;
  slug: string;
  title: string;
  genre: string;
  posterUrl: string;
  status: string;
  releaseDate: string;
}

interface HomeClientProps {
  nowShowingMovies: HomeMovie[];
  comingSoonMovies: HomeMovie[];
}

export default function HomeClient({
  nowShowingMovies,
  comingSoonMovies,
}: HomeClientProps) {
  const router = useRouter();
  const nowShowingRef = useRef<HTMLDivElement>(null);

  const [city, setCity] = useState('Jakarta');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [reminders, setReminders] = useState<string[]>([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState('login');
  const [toast, setToast] = useState('');

  const showToast = (pesan: string) => {
    setToast(pesan);
    setTimeout(() => setToast(''), 3000);
  };

  const scrollNowShowing = (direction: 'left' | 'right') => {
    if (!nowShowingRef.current) return;
    const container = nowShowingRef.current;
    const scrollAmount = container.clientWidth;
    container.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchQuery.trim().toLowerCase());
    const section = document.getElementById('sedang-tayang');
    if (section) section.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleReminder = (title: string) => {
    if (reminders.includes(title)) {
      setReminders(reminders.filter((item) => item !== title));
      showToast(`Pengingat ${title} dinonaktifkan.`);
    } else {
      setReminders([...reminders, title]);
      showToast(`Pengingat ${title} diaktifkan.`);
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthOpen(false);
    showToast(authTab === 'login' ? 'Berhasil login!' : 'Pendaftaran berhasil!');
  };

  const filteredNowShowing = nowShowingMovies.filter((movie) =>
    movie.title.toLowerCase().includes(activeSearch)
  );

  const filteredComingSoon = comingSoonMovies.filter((movie) =>
    movie.title.toLowerCase().includes(activeSearch)
  );

  return (
    <div className={styles.pageWrapper}>
      <SiteHeader />

      <main>
        <section className={styles.hero} id="beranda">
          <div className={styles.heroInner}>
            <span className={styles.eyebrow}>Cerita seru dimulai di sini</span>
            <h1 className={styles.heroTitle}>
              Film bagus.<br />
              <span>Kursi terbaik.</span>
            </h1>
            <p className={styles.heroCopy}>
              Temukan film favoritmu, cek jadwal bioskop, dan siapkan popcorn. Semua tiket ada dalam satu tempat.
            </p>
            <div className={styles.heroActions}>
              <a className={styles.primary} href="#sedang-tayang">
                Jelajahi Film{' '}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </a>
              <Link className={styles.ghost} href="/promotions">
                Lihat Promo
              </Link>
            </div>
            <div className={styles.heroNote}>
              <span className={styles.liveDot}></span> Pengalaman nonton lebih praktis, langsung dari genggaman.
            </div>
          </div>
        </section>

        <div className={styles.searchShell} id="cari-film">
          <form className={styles.searchForm} onSubmit={handleSearch}>
            <div className={styles.field}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <div className={styles.fieldCopy}>
                <label htmlFor="city-select">KOTA</label>
                <select
                  id="city-select"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                >
                  <option>Jakarta</option>
                  <option>Bandung</option>
                  <option>Surabaya</option>
                  <option>Yogyakarta</option>
                  <option>Semarang</option>
                  <option>Medan</option>
                </select>
              </div>
            </div>

            <div className={styles.field}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
              <div className={styles.fieldCopy}>
                <label htmlFor="movie-search">CARI FILM</label>
                <input
                  id="movie-search"
                  type="search"
                  placeholder="Judul film yang dicari"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (e.target.value === '') setActiveSearch('');
                  }}
                />
              </div>
            </div>

            <button className={styles.searchSubmit} type="submit">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>{' '}
              Cari Film
            </button>
          </form>
        </div>

        <section className={`${styles.section} ${styles.movieSection}`} id="sedang-tayang">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.kicker}>Pilih dan Nonton Sekarang</p>
              <h2 className={styles.sectionTitle}>Sedang Tayang</h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {filteredNowShowing.length > 4 && (
                <>
                  <button
                    type="button"
                    aria-label="Geser kiri"
                    onClick={() => scrollNowShowing('left')}
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      background: 'white',
                      color: '#14243b',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label="Geser kanan"
                    onClick={() => scrollNowShowing('right')}
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      background: 'white',
                      color: '#14243b',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </>
              )}
              <Link href="/movies" className={styles.btnSeeAll}>
                Lihat Semua →
              </Link>
            </div>
          </div>

          <div ref={nowShowingRef} className={styles.movieGrid}>
            {filteredNowShowing.length > 0 ? (
              filteredNowShowing.map((movie) => (
                <div key={movie.id} className={styles.movieCard}>
                  <Link href={`/movies/${movie.slug}`} className={styles.cardLink}>
                    <div className={styles.poster}>
                      <img src={movie.posterUrl} alt={movie.title} loading="lazy" />
                    </div>
                    <div className={styles.movieInfo}>
                      <p className={styles.genre}>{movie.genre}</p>
                      <h3 className={styles.movieTitle}>{movie.title}</h3>
                      <p className={styles.date}>Sedang tayang di bioskop</p>
                    </div>
                  </Link>
                  <div className={styles.cardActionWrap}>
                    <button
                      className={styles.buy}
                      type="button"
                      onClick={() => router.push(`/showtimes?movie=${movie.slug}`)}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                        <path d="M13 5v2m0 10v2m0-8v2" />
                      </svg>
                      <span>Beli Tiket</span>
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className={styles.empty}>Film tidak ditemukan. Coba kata kunci lain.</p>
            )}
          </div>
        </section>

        <section className={`${styles.section} ${styles.movieSection}`} id="segera-tayang">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.kicker}>Catat tanggalnya</p>
              <h2 className={styles.sectionTitle}>Segera tayang</h2>
            </div>
            <Link href="/movies" className={styles.btnSeeAll}>
              Lihat Semua →
            </Link>
          </div>

          <div className={styles.movieGrid}>
            {filteredComingSoon.length > 0 ? (
              filteredComingSoon.map((movie) => {
                const isSet = reminders.includes(movie.title);
                return (
                  <article key={movie.id} className={styles.movieCard}>
                    <Link href={`/movies/${movie.slug}`} className={styles.cardLink}>
                      <div className={styles.poster}>
                        <img src={movie.posterUrl} alt={movie.title} loading="lazy" />
                        <span className={styles.release}>Segera tayang</span>
                      </div>
                      <div className={styles.movieInfo}>
                        <p className={styles.genre}>{movie.genre}</p>
                        <h3 className={styles.movieTitle}>{movie.title}</h3>
                        <p className={styles.date}>Mulai tayang {movie.releaseDate}</p>
                      </div>
                    </Link>
                    <div className={styles.cardActionWrap}>
                      <button
                        className={`${styles.remind} ${isSet ? styles.remindSet : ''}`}
                        type="button"
                        onClick={() => toggleReminder(movie.title)}
                      >
                        {isSet ? (
                          <>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                              <path d="M20 6 9 17l-5-5" />
                            </svg>
                            <span>Pengingat aktif</span>
                          </>
                        ) : (
                          <>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                            </svg>
                            <span>Ingatkan saya</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })
            ) : (
              <p className={styles.empty}>Film tidak ditemukan. Coba kata kunci lain.</p>
            )}
          </div>
        </section>

        <section className={styles.support} id="fitur">
          <div className={styles.supportInner}>
            <div className={styles.supportHeading}>
              <div>
                <p className={styles.kicker}>Kemudahan Nonton</p>
                <h2>Semua kebutuhan nonton, lebih mudah.</h2>
              </div>
              <p>
                Mulai dari cari bioskop sampai tiket digital, pengalaman nontonmu jadi praktis dari awal sampai selesai.
              </p>
            </div>

            <div className={styles.supportGrid}>
              <article className={styles.supportItem}>
                <span className={styles.supportIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />
                    <path d="M8 9h2m-2 4h2m-2 4h2m5-2h2m-2 3h2" />
                  </svg>
                </span>
                <div>
                  <h3>Cari bioskop</h3>
                  <p>Temukan lokasi dan jadwal di kotamu.</p>
                </div>
              </article>

              <article className={styles.supportItem}>
                <span className={styles.supportIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="4" width="18" height="17" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18m-13 4h3m-3 3h6" />
                  </svg>
                </span>
                <div>
                  <h3>Pilih jadwal</h3>
                  <p>Atur waktu nonton sesuai rencanamu.</p>
                </div>
              </article>

              <article className={styles.supportItem}>
                <span className={styles.supportIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 10h18m-14 5h4" />
                  </svg>
                </span>
                <div>
                  <h3>Pembayaran praktis</h3>
                  <p>Pilihan pembayaran dalam satu alur.</p>
                </div>
              </article>

              <article className={styles.supportItem}>
                <span className={styles.supportIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M4 5h16v14H4zM8 9h8m-8 3h8m-8 3h5" />
                    <path d="m7 2 2 3m8-3-2 3" />
                  </svg>
                </span>
                <div>
                  <h3>Tiket digital</h3>
                  <p>Akses tiketmu dengan mudah di ponsel.</p>
                </div>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div>
            <a className={`${styles.brand} ${styles.footerBrand}`} href="#beranda">
              <span className={styles.brandTix}>TIX</span>
              <span className={styles.brandId}>ID</span>
              <span className={styles.brandDot}></span>
            </a>
            <p className={styles.footerCaption}>Cari film. Pesan tiket. Nikmati ceritanya.</p>
          </div>
          <nav className={styles.footerLinks}>
            <Link href="/promotions">Promotions</Link>
            <a href="#segera-tayang">Coming Soon</a>
            <a href="#fitur">Bantuan</a>
            <a href="#beranda">Kembali ke atas ↑</a>
          </nav>
        </div>
      </footer>

      {authOpen && (
        <div className={styles.backdrop} onClick={() => setAuthOpen(false)}>
          <section className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.close} type="button" onClick={() => setAuthOpen(false)}>
              ✕
            </button>

            <h2 className={styles.modalTitle}>Selamat datang!</h2>
            <p className={styles.subtitle}>
              Masuk atau buat akun untuk pengalaman nonton yang lebih personal.
            </p>

            <div className={styles.tabs}>
              <button
                className={`${styles.tab} ${authTab === 'login' ? styles.tabActive : ''}`}
                type="button"
                onClick={() => setAuthTab('login')}
              >
                Login
              </button>
              <button
                className={`${styles.tab} ${authTab === 'register' ? styles.tabActive : ''}`}
                type="button"
                onClick={() => setAuthTab('register')}
              >
                Daftar
              </button>
            </div>

            <form className={styles.authForm} onSubmit={handleAuthSubmit}>
              <label className={styles.authField}>
                Email atau nomor ponsel
                <input type="text" placeholder="nama@email.com" required />
              </label>

              {authTab === 'register' && (
                <label className={styles.authField}>
                  Nama lengkap
                  <input type="text" placeholder="Nama kamu" required />
                </label>
              )}

              <label className={styles.authField}>
                Kata sandi
                <input type="password" placeholder="Masukkan kata sandi" minLength={6} required />
              </label>

              <button className={styles.authSubmit} type="submit">
                {authTab === 'login' ? 'Login' : 'Daftar'}
              </button>
            </form>

            <p className={styles.legal}>
              Dengan melanjutkan, kamu menyetujui Syarat &amp; Ketentuan serta Kebijakan Privasi TIX ID.
            </p>
          </section>
        </div>
      )}

      {toast && <div className={styles.toast}>{toast}</div>}
    </div>
  );
}