"use client";

import { useEffect, useMemo, useState } from "react";

export interface MovieModalData {
  id: string;
  title: string;
  genre: string;
  durationMin: number;
  rating: string;
  posterUrl: string;
  synopsis: string;
}

interface ReviewItem {
  id: string;
  author: string;
  stars: number;
  comment: string;
  createdAt: string;
}

interface MovieDetailModalProps {
  movie: MovieModalData | null;
  onClose: () => void;
}

const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: "seed-1",
    author: "Raka Pratama",
    stars: 5,
    comment:
      "Sinematografi dan scoring-nya mantap banget ditonton di layar lebar, alurnya padat dari awal sampai akhir.",
    createdAt: "2 hari lalu",
  },
  {
    id: "seed-2",
    author: "Nadia Kusuma",
    stars: 4,
    comment:
      "Ceritanya seru dan tidak membosankan. Cocok buat tontonan akhir pekan bareng teman.",
    createdAt: "Kemarin",
  },
];

export default function MovieDetailModal({ movie, onClose }: MovieDetailModalProps) {
  const [reviews, setReviews] = useState<ReviewItem[]>(DEFAULT_REVIEWS);
  const [authorName, setAuthorName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [selectedStars, setSelectedStars] = useState(5);
  const [hoverStars, setHoverStars] = useState(0);

  const storageKey = movie ? `tixid_reviews_${movie.id}` : "";

  useEffect(() => {
    if (!movie) return;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setReviews(parsed);
          return;
        }
      }
    } catch {
      // ignore
    }
    setReviews(DEFAULT_REVIEWS);
  }, [movie, storageKey]);

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return "4.8";
    const total = reviews.reduce((acc, r) => acc + r.stars, 0);
    return (total / reviews.length).toFixed(1);
  }, [reviews]);

  if (!movie) return null;

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newItem: ReviewItem = {
      id: `rev-${Date.now()}`,
      author: authorName.trim() || "Penonton TIX ID",
      stars: selectedStars,
      comment: commentText.trim(),
      createdAt: "Baru saja",
    };

    const updated = [newItem, ...reviews];
    setReviews(updated);
    setCommentText("");
    setAuthorName("");

    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm [color-scheme:light]"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl ring-1 ring-slate-200/80"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="relative overflow-hidden px-6 pt-5 pb-20 text-white"
          style={{
            background: "linear-gradient(135deg, #0b1d3a 0%, #143366 55%, #1d4ed8 100%)",
          }}
        >
          <img
            src={movie.posterUrl}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 blur-xl scale-110"
          />
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-amber-400/25 blur-3xl" />

          <div className="relative flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-blue-100 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span>Detail Film & Ulasan Penonton</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              style={{ color: "#ffffff" }}
              className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-bold backdrop-blur-md hover:bg-white/25 transition-colors"
            >
              ✕ Tutup
            </button>
          </div>
        </div>

        <div className="relative px-6 pb-6">
          <div className="-mt-14 flex flex-col gap-5 sm:flex-row sm:items-end">
            <img
              src={movie.posterUrl}
              alt={movie.title}
              className="h-48 w-32 shrink-0 rounded-2xl border-4 border-white object-cover shadow-xl"
            />

            <div className="flex-1 space-y-2 pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-amber-400 px-2.5 py-1 text-xs font-extrabold text-slate-950 shadow-2xs">
                  ★ {avgRating}
                </span>
                <span className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-extrabold text-white">
                  {movie.rating}
                </span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                  🕒 {movie.durationMin} Menit
                </span>
              </div>

              <h3 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {movie.title}
              </h3>

              <p className="text-xs font-bold text-[#1a56db]">{movie.genre}</p>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4">
            <p className="mb-1.5 text-xs font-extrabold text-slate-800">Sinopsis Cerita</p>
            <p className="text-[13px] leading-relaxed text-slate-600">{movie.synopsis}</p>
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div>
                <h4 className="text-base font-extrabold text-slate-900">
                  Ulasan Penonton
                </h4>
                <p className="text-xs text-slate-500">
                  Bagikan penilaianmu setelah menonton film ini
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2">
                <span className="text-lg font-extrabold text-amber-500">★</span>
                <div>
                  <p className="text-sm font-extrabold leading-none text-slate-900">
                    {avgRating} <span className="text-xs font-semibold text-slate-400">/ 5</span>
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold text-amber-700">
                    {reviews.length} ulasan
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleAddReview}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Nama kamu (opsional)"
                  className="flex-1 min-w-[180px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-[#1a56db] focus:bg-white focus:outline-none"
                />

                <div className="flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-1.5">
                  <span className="mr-1 text-xs font-bold text-slate-600">Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (hoverStars || selectedStars) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverStars(star)}
                        onMouseLeave={() => setHoverStars(0)}
                        onClick={() => setSelectedStars(star)}
                        style={{
                          color: active ? "#f59e0b" : "#cbd5e1",
                          background: "transparent",
                          border: "none",
                          padding: "0 2px",
                          cursor: "pointer",
                        }}
                        className="text-xl leading-none transition-transform hover:scale-125"
                      >
                        ★
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Tulis pendapatmu tentang film ini..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-[#1a56db] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  style={{ color: "#ffffff" }}
                  className="rounded-xl bg-[#0b1d3a] px-5 py-2 text-xs font-extrabold shadow-2xs hover:bg-[#1a56db] transition-colors"
                >
                  Kirim
                </button>
              </div>
            </form>

            <div className="space-y-2.5">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#0b1d3a] to-[#1a56db] text-xs font-extrabold text-white">
                        {rev.author.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs font-extrabold text-slate-900">
                          {rev.author}
                        </p>
                        <div className="text-xs leading-none">
                          <span style={{ color: "#f59e0b" }}>
                            {"★".repeat(rev.stars)}
                          </span>
                          <span style={{ color: "#e2e8f0" }}>
                            {"★".repeat(5 - rev.stars)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                      {rev.createdAt}
                    </span>
                  </div>
                  <p className="pt-1 text-xs leading-relaxed text-slate-600">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}