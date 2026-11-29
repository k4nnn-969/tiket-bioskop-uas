"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import MovieDetailModal, { MovieModalData } from "@/components/MovieDetailModal";

export interface ShowtimeWithCinema {
  id: string;
  movieId: string | null;
  movieTitle: string;
  rating: string;
  cinema: string;
  cinemaSlug: string;
  city: string;
  address?: string;
  studioType: string;
  showDate: string;
  showTime: string;
  ticketPrice: number;
  totalSeats: number;
  bookedCount: number;
}

export interface MovieOption {
  id: string;
  slug: string;
  title: string;
  genre: string;
  durationMin: number;
  rating: string;
  posterUrl: string;
  synopsis: string;
}

interface ShowtimesExplorerProps {
  movies: MovieOption[];
  showtimes: ShowtimeWithCinema[];
  initialMovieSlug?: string;
}

const CITIES = ["Semua", "Jakarta", "Bogor", "Depok", "Tangerang", "Bekasi"];
const STUDIO_FILTERS = ["Semua", "Regular", "Imax", "Premiere"];

function formatStudioName(raw: string) {
  const upper = raw.toUpperCase();
  if (upper.includes("PREMIERE")) return "Premiere";
  if (upper.includes("IMAX")) return "IMAX";
  return "Regular";
}

function getAreaLabel(cinema: string, address: string, city: string) {
  const text = `${cinema} ${address} ${city}`.toLowerCase();
  if (city === "Jakarta") {
    if (text.includes("barat") || text.includes("central park") || text.includes("puri")) {
      return "Jakarta Barat";
    }
    if (
      text.includes("selatan") ||
      text.includes("gandaria") ||
      text.includes("pondok indah") ||
      text.includes("kasablanka")
    ) {
      return "Jakarta Selatan";
    }
    if (text.includes("pusat") || text.includes("thamrin") || text.includes("senayan")) {
      return "Jakarta Pusat";
    }
    if (text.includes("utara") || text.includes("kelapa gading") || text.includes("pik")) {
      return "Jakarta Utara";
    }
    if (text.includes("timur") || text.includes("cakung")) {
      return "Jakarta Timur";
    }
    return "Jakarta Pusat";
  }
  return city;
}

function formatDateLabel(dateStr: string) {
  const date = new Date(`${dateStr}T00:00:00`);
  const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return {
    day: days[date.getDay()],
    dayNum: String(date.getDate()),
    month: months[date.getMonth()],
  };
}

export default function ShowtimesExplorer({
  movies,
  showtimes,
  initialMovieSlug,
}: ShowtimesExplorerProps) {
  const dates = useMemo(
    () => Array.from(new Set(showtimes.map((s) => s.showDate))).sort(),
    [showtimes]
  );

  const defaultMovie = useMemo(() => {
    if (initialMovieSlug) {
      const found = movies.find((m) => m.slug === initialMovieSlug);
      if (found) return found;
    }
    return movies[0];
  }, [movies, initialMovieSlug]);

  const [selectedMovieId, setSelectedMovieId] = useState<string>(defaultMovie?.id || "");
  const [movieSearch, setMovieSearch] = useState("");
  const [cinemaSearch, setCinemaSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState<string>(dates[0] || "");
  const [selectedCity, setSelectedCity] = useState<string>("Semua");
  const [selectedStudio, setSelectedStudio] = useState<string>("Semua");
  const [activeModalMovie, setActiveModalMovie] = useState<MovieModalData | null>(null);

  useEffect(() => {
    if (defaultMovie?.id) setSelectedMovieId(defaultMovie.id);
  }, [defaultMovie]);

  const filteredMovieList = useMemo(() => {
    if (!movieSearch.trim()) return movies;
    return movies.filter(
      (m) =>
        m.title.toLowerCase().includes(movieSearch.toLowerCase()) ||
        m.genre.toLowerCase().includes(movieSearch.toLowerCase())
    );
  }, [movies, movieSearch]);

  const activeMovie = useMemo(
    () => movies.find((m) => m.id === selectedMovieId) || movies[0],
    [movies, selectedMovieId]
  );

  const cinemaGroups = useMemo(() => {
    if (!activeMovie) return [];

    const filtered = showtimes.filter((s) => {
      const matchMovie = s.movieId === activeMovie.id || s.movieTitle === activeMovie.title;
      const matchDate = s.showDate === selectedDate;
      const matchCity = selectedCity === "Semua" || s.city === selectedCity;
      const matchStudio =
        selectedStudio === "Semua" ||
        s.studioType.toLowerCase().includes(selectedStudio.toLowerCase());
      const matchCinemaName =
        !cinemaSearch.trim() ||
        s.cinema.toLowerCase().includes(cinemaSearch.toLowerCase()) ||
        (s.address || "").toLowerCase().includes(cinemaSearch.toLowerCase());

      return matchMovie && matchDate && matchCity && matchStudio && matchCinemaName;
    });

    const map: Record<
      string,
      {
        cinema: string;
        cinemaSlug: string;
        areaLabel: string;
        slots: ShowtimeWithCinema[];
      }
    > = {};

    for (const item of filtered) {
      if (!map[item.cinemaSlug]) {
        map[item.cinemaSlug] = {
          cinema: item.cinema,
          cinemaSlug: item.cinemaSlug,
          areaLabel: getAreaLabel(item.cinema, item.address || "", item.city),
          slots: [],
        };
      }
      map[item.cinemaSlug].slots.push(item);
    }

    return Object.values(map)
      .sort((a, b) => a.cinema.localeCompare(b.cinema))
      .map((g) => ({
        ...g,
        slots: g.slots.sort((a, b) => a.showTime.localeCompare(b.showTime)),
      }));
  }, [activeMovie, showtimes, selectedDate, selectedCity, selectedStudio, cinemaSearch]);

  return (
    <div className="space-y-4 text-slate-900 [color-scheme:light]">
      {/* Header Bar Ringkas */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Jadwal Tayang Film
          </h1>
          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-[#1a56db]">
            {movies.length} Film Tayang
          </span>
        </div>

        <Link
          href="/cinemas"
          style={{ color: "#1a56db" }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-extrabold hover:bg-blue-50 transition-colors"
        >
          <span>🏢</span>
          <span>Cari Berdasarkan Bioskop</span>
        </Link>
      </div>

      {/* 1. Compact Movie Selector Strip */}
      <section className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-500">
            Pilih Film
          </span>
          <input
            type="text"
            value={movieSearch}
            onChange={(e) => setMovieSearch(e.target.value)}
            placeholder="Cari judul film..."
            className="w-full sm:w-56 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-[#1a56db] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filteredMovieList.map((m) => {
            const isSelected = m.id === activeMovie?.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMovieId(m.id)}
                className={`flex items-center gap-2.5 rounded-xl border p-1.5 text-left transition-all ${
                  isSelected
                    ? "border-[#1a56db] bg-blue-50/90 ring-1 ring-[#1a56db]"
                    : "border-slate-200/80 bg-slate-50/50 hover:border-blue-300 hover:bg-white"
                }`}
              >
                <img
                  src={m.posterUrl}
                  alt={m.title}
                  className="h-11 w-8 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-xs font-extrabold leading-tight ${
                      isSelected ? "text-[#1a56db]" : "text-slate-900"
                    }`}
                  >
                    {m.title}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] font-semibold text-slate-500">
                    {m.rating} • {m.durationMin}m
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Highlighted Movie Spotlight Banner */}
      {activeMovie && (
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0b1d3a] via-[#132d59] to-[#1b407d] p-5 text-white shadow-md">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-amber-400/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-blue-400/20 blur-2xl" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start sm:items-center gap-4">
              <img
                src={activeMovie.posterUrl}
                alt={activeMovie.title}
                className="h-32 w-24 shrink-0 rounded-xl border border-white/20 object-cover shadow-lg"
              />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[11px] font-extrabold text-slate-950">
                    ★ 4.8
                  </span>
                  <span className="rounded-md bg-rose-500 px-2 py-0.5 text-[11px] font-extrabold text-white">
                    {activeMovie.rating}
                  </span>
                  <span className="rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-blue-100">
                    🕒 {activeMovie.durationMin} Menit
                  </span>
                  <span className="rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-blue-100">
                    {activeMovie.genre}
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  {activeMovie.title}
                </h2>
                <p className="max-w-2xl text-xs sm:text-[13px] leading-relaxed text-blue-100/90 line-clamp-2">
                  {activeMovie.synopsis}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveModalMovie(activeMovie)}
              style={{ color: "#0f172a" }}
              className="shrink-0 self-start sm:self-center rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold shadow-sm hover:bg-amber-300 transition-colors"
            >
              ★ Sinopsis & Ulasan
            </button>
          </div>
        </section>
      )}

      {/* 3. Filter Tanggal (Stacked Rapi) + Wilayah + Tipe Studio */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-500">Pilih Tanggal</span>
          <span className="text-[11px] font-medium text-slate-400">
            Jadwal tersedia 7 hari ke depan
          </span>
        </div>

        {/* Kartu Tanggal Bertingkat */}
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
          {dates.map((d, idx) => {
            const { day, dayNum, month } = formatDateLabel(d);
            const active = selectedDate === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDate(d)}
                className={`group flex flex-col items-center justify-center rounded-xl border py-2.5 px-2 transition-all ${
                  active
                    ? "border-[#1a56db] bg-gradient-to-b from-[#1a56db] to-[#1545b3] text-white shadow-sm"
                    : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-blue-300 hover:bg-white"
                }`}
              >
                <span
                  className={`text-[11px] font-semibold ${
                    active ? "text-blue-100" : "text-slate-500"
                  }`}
                >
                  {idx === 0 ? "Hari Ini" : day}
                </span>
                <span
                  className={`my-0.5 text-lg font-extrabold leading-none ${
                    active ? "text-white" : "text-slate-900"
                  }`}
                >
                  {dayNum}
                </span>
                <span
                  className={`text-[11px] font-medium ${
                    active ? "text-blue-100" : "text-slate-400"
                  }`}
                >
                  {month}
                </span>
              </button>
            );
          })}
        </div>

        {/* Baris Wilayah, Tipe Studio & Search Bioskop */}
        <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-bold text-slate-500">Wilayah:</span>
            {CITIES.map((city) => {
              const active = selectedCity === city;
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => setSelectedCity(city)}
                  style={{ color: active ? "#ffffff" : "#334155" }}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#0b1d3a]"
                      : "bg-slate-100 hover:bg-slate-200/80"
                  }`}
                >
                  {city}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              {STUDIO_FILTERS.map((st) => {
                const active = selectedStudio === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSelectedStudio(st)}
                    style={{ color: active ? "#ffffff" : "#334155" }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                      active ? "bg-[#1a56db]" : "hover:bg-white"
                    }`}
                  >
                    {st === "Imax" ? "IMAX" : st}
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={cinemaSearch}
              onChange={(e) => setCinemaSearch(e.target.value)}
              placeholder="Cari nama bioskop/mal..."
              className="w-full sm:w-48 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-[#1a56db] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* 4. Daftar Bioskop & Jam Tayang */}
      {cinemaGroups.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-1">
          <p className="text-sm font-bold text-slate-800">
            Jadwal tidak ditemukan untuk filter ini
          </p>
          <p className="text-xs text-slate-500">
            Coba pilih wilayah <strong>Semua</strong> atau ubah filter tipe studio.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          {cinemaGroups.map((group) => (
            <div
              key={group.cinemaSlug}
              className="p-4 transition-colors hover:bg-slate-50/50 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/cinemas"
                    style={{ color: "#0f172a" }}
                    className="text-sm font-extrabold hover:text-[#1a56db] transition-colors"
                  >
                    {group.cinema}
                  </Link>
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#1a56db]">
                    📍 {group.areaLabel}
                  </span>
                </div>

                <Link
                  href={`/cinemas/${group.cinemaSlug}/profile`}
                  style={{ color: "#1a56db" }}
                  className="text-[11px] font-bold hover:underline"
                >
                  Profil Bioskop →
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7">
                {group.slots.map((slot) => {
                  const remaining = Math.max(0, slot.totalSeats - slot.bookedCount);
                  const isSoldOut = remaining === 0;
                  const pct = Math.round((remaining / Math.max(1, slot.totalSeats)) * 100);
                  const studioLabel = formatStudioName(slot.studioType);

                  if (isSoldOut) {
                    return (
                      <div
                        key={slot.id}
                        className="cursor-not-allowed rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-2 opacity-70"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-slate-400 line-through">
                            {slot.showTime}
                          </span>
                          <span className="text-[10px] font-bold text-rose-600">
                            Penuh
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] font-medium text-slate-500">
                          {studioLabel}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={slot.id}
                      href={`/booking?showtimeId=${slot.id}`}
                      className="group rounded-lg border border-slate-200 bg-white px-2.5 py-2 transition-all hover:border-[#1a56db] hover:bg-blue-50/50"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm font-extrabold text-slate-900 group-hover:text-[#1a56db]">
                          {slot.showTime}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                          {studioLabel}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center justify-between text-[10px]">
                        <span className="font-bold text-slate-700">
                          Rp {(slot.ticketPrice / 1000).toFixed(0)}k
                        </span>
                        <span className="font-bold text-emerald-600">
                          {remaining} kursi
                        </span>
                      </div>

                      <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <MovieDetailModal
        movie={activeModalMovie}
        onClose={() => setActiveModalMovie(null)}
      />
    </div>
  );
}