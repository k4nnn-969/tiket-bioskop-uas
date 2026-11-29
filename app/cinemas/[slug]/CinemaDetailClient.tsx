"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import MovieDetailModal, { MovieModalData } from "@/components/MovieDetailModal";

export interface ShowtimeSlot {
  id: string;
  movieId: string | null;
  movieTitle: string;
  rating: string;
  studio: string;
  studioType: string;
  showDate: string;
  showTime: string;
  ticketPrice: number;
  totalSeats: number;
  bookedCount: number;
}

export interface MovieMeta {
  id: string;
  slug: string;
  title: string;
  genre: string;
  durationMin: number;
  rating: string;
  releaseDate?: string;
  posterUrl: string;
  synopsis: string;
}

interface CinemaDetailClientProps {
  cinema: {
    slug: string;
    name: string;
    brand: string;
    city: string;
    address: string;
    mapUrl?: string | null;
  };
  showtimes: ShowtimeSlot[];
  movies: MovieMeta[];
}

const FAVORITES_KEY = "tixid_favorite_cinemas";

function formatDateTab(dateStr: string) {
  const date = new Date(`${dateStr}T00:00:00`);
  const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return {
    dayName: days[date.getDay()],
    dayNum: `${date.getDate()} ${months[date.getMonth()]}`,
  };
}

export default function CinemaDetailClient({
  cinema,
  showtimes,
  movies,
}: CinemaDetailClientProps) {
  const availableDates = useMemo(() => {
    return Array.from(new Set(showtimes.map((s) => s.showDate))).sort();
  }, [showtimes]);

  const [selectedDate, setSelectedDate] = useState(availableDates[0] || "");
  const [selectedStudioType, setSelectedStudioType] = useState("ALL");
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeMovieModal, setActiveMovieModal] = useState<MovieModalData | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      if (saved) {
        const list: string[] = JSON.parse(saved);
        setIsFavorite(list.includes(cinema.slug));
      }
    } catch {
      // ignore
    }
  }, [cinema.slug]);

  const toggleFavorite = () => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      const list: string[] = saved ? JSON.parse(saved) : [];
      const updated = list.includes(cinema.slug)
        ? list.filter((s) => s !== cinema.slug)
        : [...list, cinema.slug];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
      setIsFavorite(updated.includes(cinema.slug));
    } catch {
      setIsFavorite((prev) => !prev);
    }
  };

  const movieMap = useMemo(() => {
    const map: Record<string, MovieMeta> = {};
    for (const m of movies) {
      map[m.id] = m;
      map[m.title] = m;
    }
    return map;
  }, [movies]);

  const groupedMovies = useMemo(() => {
    const filtered = showtimes.filter((s) => {
      const matchDate = s.showDate === selectedDate;
      const matchStudio =
        selectedStudioType === "ALL" || s.studioType === selectedStudioType;
      return matchDate && matchStudio;
    });

    const groups: Record<
      string,
      { meta: MovieMeta | null; title: string; rating: string; slots: ShowtimeSlot[] }
    > = {};

    for (const slot of filtered) {
      const key = slot.movieId || slot.movieTitle;
      if (!groups[key]) {
        groups[key] = {
          meta: (slot.movieId && movieMap[slot.movieId]) || movieMap[slot.movieTitle] || null,
          title: slot.movieTitle,
          rating: slot.rating,
          slots: [],
        };
      }
      groups[key].slots.push(slot);
    }

    return Object.values(groups).map((g) => ({
      ...g,
      slots: g.slots.sort((a, b) => a.showTime.localeCompare(b.showTime)),
    }));
  }, [showtimes, selectedDate, selectedStudioType, movieMap]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-[#101624] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                {cinema.brand}
              </span>
              <span className="rounded-md bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                {cinema.city}
              </span>
            </div>
            <h1 className="mt-2.5 text-2xl font-bold text-white sm:text-3xl">
              {cinema.name}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">{cinema.address}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleFavorite}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                isFavorite
                  ? "border-rose-400/60 bg-rose-500/20 text-rose-200"
                  : "border-slate-700 bg-[#0b101b] text-slate-300 hover:border-slate-600"
              }`}
            >
              <span>{isFavorite ? "♥" : "♡"}</span>
              <span>{isFavorite ? "Favorit" : "Simpan Favorit"}</span>
            </button>

            <Link
              href={`/cinemas/${cinema.slug}/profile`}
              className="rounded-xl border border-slate-700 bg-[#0b101b] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-amber-400/60 hover:text-amber-300 transition-colors"
            >
              Profil & Fasilitas
            </Link>

            {cinema.mapUrl && (
              <a
                href={cinema.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors"
              >
                📍 Maps
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#101624] p-4 sm:p-5 space-y-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {availableDates.map((d, idx) => {
            const { dayName, dayNum } = formatDateTab(d);
            const active = d === selectedDate;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDate(d)}
                className={`min-w-[84px] rounded-xl border px-3 py-2 text-center transition-all ${
                  active
                    ? "border-amber-400 bg-amber-400 text-slate-950 font-bold"
                    : "border-slate-800 bg-[#0b101b] text-slate-300 hover:border-slate-700"
                }`}
              >
                <div className="text-[11px] uppercase opacity-80">
                  {idx === 0 ? "Hari Ini" : dayName}
                </div>
                <div className="text-xs font-semibold">{dayNum}</div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
          <span className="text-xs text-slate-400 mr-1">Format Studio:</span>
          {[
            { label: "Semua", value: "ALL" },
            { label: "Regular 2D", value: "REGULAR" },
            { label: "IMAX", value: "IMAX" },
            { label: "The Premiere", value: "PREMIERE" },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setSelectedStudioType(tab.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedStudioType === tab.value
                  ? "bg-slate-200 text-slate-950 font-semibold"
                  : "bg-[#0b101b] text-slate-400 border border-slate-800 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {groupedMovies.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#101624] p-10 text-center text-sm text-slate-400">
          Tidak ada jadwal tayang untuk format studio yang dipilih pada tanggal ini.
        </div>
      ) : (
        <div className="space-y-4">
          {groupedMovies.map((group) => {
            const poster = group.meta?.posterUrl || "/img/Resident_Evil.webp";
            const genre = group.meta?.genre || "Feature Film";
            const duration = group.meta?.durationMin || 115;
            const synopsis =
              group.meta?.synopsis || "Saksikan penayangan perdana di layar lebar.";

            const openModal = () =>
              setActiveMovieModal({
                id: group.meta?.id || group.title,
                title: group.title,
                genre,
                durationMin: duration,
                rating: group.rating,
                posterUrl: poster,
                synopsis,
              });

            return (
              <div
                key={group.title}
                className="rounded-2xl border border-slate-800 bg-[#101624] p-5"
              >
                <div className="flex flex-col gap-5 sm:flex-row">
                  <button
                    type="button"
                    onClick={openModal}
                    className="group relative h-44 w-32 shrink-0 overflow-hidden rounded-xl border border-slate-800 focus:outline-none"
                  >
                    <img
                      src={poster}
                      alt={group.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>

                  <div className="flex-1 space-y-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={openModal}
                            className="text-left text-lg font-bold text-white hover:text-amber-300 transition-colors"
                          >
                            {group.title}
                          </button>
                          <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                            {group.rating}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          {genre} • {duration} Menit
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={openModal}
                        className="self-start rounded-lg border border-slate-700 bg-[#0b101b] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-amber-400/50 hover:text-amber-300 transition-colors"
                      >
                        Sinopsis & Ulasan
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                      {group.slots.map((slot) => {
                        const remaining = Math.max(0, slot.totalSeats - slot.bookedCount);
                        const isSoldOut = remaining === 0;

                        if (isSoldOut) {
                          return (
                            <div
                              key={slot.id}
                              title="Kursi sudah terisi penuh"
                              className="cursor-not-allowed rounded-xl border border-rose-500/25 bg-rose-950/20 px-3 py-2.5 opacity-70"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-slate-400 line-through">
                                  {slot.showTime}
                                </span>
                                <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-300">
                                  Closed
                                </span>
                              </div>
                              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                                <span>{slot.studioType}</span>
                                <span>Habis</span>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <Link
                            key={slot.id}
                            href={`/booking?showtimeId=${slot.id}`}
                            className="group rounded-xl border border-slate-700/80 bg-[#0b101b] px-3 py-2.5 transition-all hover:border-amber-400 hover:bg-amber-400/10"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-bold text-white group-hover:text-amber-300">
                                {slot.showTime}
                              </span>
                              <span className="text-[10px] font-medium text-emerald-400">
                                {remaining} kursi
                              </span>
                            </div>
                            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                              <span>{slot.studioType}</span>
                              <span className="font-semibold text-slate-200">
                                Rp {(slot.ticketPrice / 1000).toFixed(0)}k
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <MovieDetailModal
        movie={activeMovieModal}
        onClose={() => setActiveMovieModal(null)}
      />
    </div>
  );
}