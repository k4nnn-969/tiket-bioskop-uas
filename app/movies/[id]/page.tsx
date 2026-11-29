import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import MovieDetailClient, { MovieDetailData } from "./moviedetailclient";

export const dynamic = "force-dynamic";

const extraMeta: Record<
  string,
  { director: string; cast: string; score: string }
> = {
  "resident-evil": {
    director: "Paul W. S. Anderson",
    cast: "Milla Jovovich, Michelle Rodriguez",
    score: "8.7 / 10",
  },
  "forgotten-island": {
    director: "Pierre Coffin",
    cast: "Chris Pratt, Awkwafina, Jack Black",
    score: "8.4 / 10",
  },
  "fall-2-deadpoint": {
    director: "Scott Mann",
    cast: "Grace Caroline Currey, Virginia Gardner",
    score: "8.2 / 10",
  },
  digger: {
    director: "Georgios Grigorakis",
    cast: "Vangelis Mourikis, Argyris Pandazaras",
    score: "8.0 / 10",
  },
};

const fallbackMovies: Record<string, MovieDetailData> = {
  "the-last-frontier": {
    id: "the-last-frontier",
    slug: "the-last-frontier",
    title: "The Last Frontier",
    genre: "Action · Petualangan",
    durationMin: 138,
    rating: "R13+",
    synopsis:
      "Misi penyelamatan berisiko tinggi di garis batas terakhir peradaban.",
    posterUrl:
      "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=700&q=85",
    status: "COMING_SOON",
    releaseDate: "12 Oktober 2026",
    director: "Alexander Vance",
    cast: "Marcus Cole, Elena Rostova, David Kim",
    score: "9.2 / 10",
  },
  "after-the-rain": {
    id: "after-the-rain",
    slug: "after-the-rain",
    title: "After the Rain",
    genre: "Drama · Romance",
    durationMin: 112,
    rating: "SU",
    synopsis:
      "Kisah perjalanan emosional dua sahabat yang kembali bertemu setelah bertahun-tahun terpisah.",
    posterUrl:
      "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=700&q=85",
    status: "COMING_SOON",
    releaseDate: "18 Oktober 2026",
    director: "Sofia Coppola",
    cast: "Clara Oswald, Julian Vance",
    score: "8.8 / 10",
  },
  "little-big-adventure": {
    id: "little-big-adventure",
    slug: "little-big-adventure",
    title: "Little Big Adventure",
    genre: "Keluarga · Petualangan",
    durationMin: 98,
    rating: "SU",
    synopsis:
      "Petualangan ajaib seorang anak dan kawan-kawan kecilnya menjelajahi hutan terlarang.",
    posterUrl:
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=700&q=85",
    status: "COMING_SOON",
    releaseDate: "24 Oktober 2026",
    director: "Pete Docter",
    cast: "Leo Howard, Maya Lin",
    score: "9.0 / 10",
  },
  "midnight-signal": {
    id: "midnight-signal",
    slug: "midnight-signal",
    title: "Midnight Signal",
    genre: "Action · Thriller",
    durationMin: 125,
    rating: "D17+",
    synopsis:
      "Sinyal misterius yang diterima stasiun radio tua pada tengah malam memicu serangkaian teror.",
    posterUrl:
      "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=700&q=85",
    status: "COMING_SOON",
    releaseDate: "31 Oktober 2026",
    director: "Denis Villeneuve",
    cast: "Ethan Hawke, Zoe Saldana",
    score: "8.5 / 10",
  },
};

export default async function MovieDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const dbMovie = await prisma.movie.findFirst({
    where: {
      OR: [{ slug: id }, { id }],
    },
  });

  if (dbMovie) {
    const meta = extraMeta[dbMovie.slug];
    const movie: MovieDetailData = {
      ...dbMovie,
      director: meta?.director ?? "Tim Produksi",
      cast: meta?.cast ?? "Pemeran Pilihan",
      score: meta?.score ?? "8.5 / 10",
    };

    return <MovieDetailClient movie={movie} />;
  }

  const fallbackMovie = fallbackMovies[id];
  if (fallbackMovie) {
    return <MovieDetailClient movie={fallbackMovie} />;
  }

  notFound();
}