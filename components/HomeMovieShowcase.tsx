"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import MovieDetailModal, { MovieModalData } from "@/components/MovieDetailModal";

export interface HomeMovieItem {
  id: string;
  slug: string;
  title: string;
  genre: string;
  durationMin: number;
  rating: string;
  releaseDate: string;
  posterUrl: string;
  synopsis: string;
}

interface HomeMovieShowcaseProps {
  movies: HomeMovieItem[];
}

const GENRE_FILTERS = ["Semua", "Action", "Horror", "Comedy", "Drama", "Sci-Fi", "Family"];

export default function HomeMovieShowcase({ movies }: HomeMovieShowcaseProps) {
  const [selectedGenre, setSelectedGenre] = useState("Semua");
  const [activeMovie, setActiveMovie] = useState<MovieModalData | null>(null);

  const filteredMovies = useMemo(() => {
    if (selectedGenre === "Semua") return movies;
    return movies.filter((m) =>
      m.genre.toLowerCase().includes(selectedGenre.toLowerCase())
    );
  }, [movies, selectedGenre]);

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Sedang Tayang ({filteredMovies.length})
          </h2>
          <p className="text-xs text-slate-400">
            Klik poster untuk melihat sinopsis dan ulasan penonton.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {GENRE_FILTERS.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => setSelectedGenre(genre)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedGenre === genre
                  ? "bg-amber-400 text-slate-950 font-semibold"
                  : "border border-slate-800 bg-[#101624] text-slate-300 hover:border-slate-700"
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {filteredMovies.map((movie) => (
          <div
            key={movie.id}
            className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800/90 bg-[#101624] transition-all hover:border-slate-700"
          >
            <div>
              <button
                type="button"
                onClick={() => setActiveMovie(movie)}
                className="relative block aspect-[3/4] w-full overflow-hidden bg-slate-900 focus:outline-none"
              >
                <img
                  src={movie.posterUrl}
                  alt={movie.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute left-2.5 top-2.5 rounded-md border border-amber-400/40 bg-slate-950/85 px-2 py-0.5 text-[11px] font-bold text-amber-300 backdrop-blur-sm">
                  {movie.rating}
                </span>
              </button>

              <div className="p-3.5">
                <button
                  type="button"
                  onClick={() => setActiveMovie(movie)}
                  className="text-left text-sm font-bold text-white line-clamp-1 hover:text-amber-300 transition-colors"
                >
                  {movie.title}
                </button>
                <p className="mt-1 line-clamp-1 text-[11px] text-slate-400">
                  {movie.genre} • {movie.durationMin}m
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-slate-800/80 p-3">
              <Link
                href="/showtimes"
                className="flex-1 rounded-xl bg-amber-400 py-2 text-center text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors"
              >
                Beli Tiket
              </Link>
              <button
                type="button"
                onClick={() => setActiveMovie(movie)}
                className="rounded-xl border border-slate-700 bg-[#0b101b] px-2.5 py-2 text-xs font-semibold text-slate-300 hover:border-amber-400/50 hover:text-amber-300 transition-colors"
                title="Sinopsis & Ulasan"
              >
                Ulasan
              </button>
            </div>
          </div>
        ))}
      </div>

      <MovieDetailModal
        movie={activeMovie}
        onClose={() => setActiveMovie(null)}
      />
    </section>
  );
}