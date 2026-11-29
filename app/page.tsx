import { prisma } from "@/lib/prisma";
import HomeClient from "./homeclient";

export const dynamic = "force-dynamic";

const fallbackComingSoon = [
  {
    id: "the-last-frontier",
    slug: "the-last-frontier",
    title: "The Last Frontier",
    genre: "Action · Petualangan",
    posterUrl:
      "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=700&q=85",
    status: "COMING_SOON",
    releaseDate: "12 Oktober 2026",
  },
  {
    id: "after-the-rain",
    slug: "after-the-rain",
    title: "After the Rain",
    genre: "Drama · Romance",
    posterUrl:
      "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=700&q=85",
    status: "COMING_SOON",
    releaseDate: "18 Oktober 2026",
  },
  {
    id: "little-big-adventure",
    slug: "little-big-adventure",
    title: "Little Big Adventure",
    genre: "Keluarga · Petualangan",
    posterUrl:
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=700&q=85",
    status: "COMING_SOON",
    releaseDate: "24 Oktober 2026",
  },
  {
    id: "midnight-signal",
    slug: "midnight-signal",
    title: "Midnight Signal",
    genre: "Action · Thriller",
    posterUrl:
      "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=700&q=85",
    status: "COMING_SOON",
    releaseDate: "31 Oktober 2026",
  },
];

export default async function HomePage() {
  const allMovies = await prisma.movie.findMany({
    orderBy: { title: "asc" },
  });

  const nowShowingMovies = allMovies.filter(
    (m) => m.status.toUpperCase() !== "COMING_SOON"
  );

  const dbComingSoon = allMovies.filter(
    (m) => m.status.toUpperCase() === "COMING_SOON"
  );

  const comingSoonMovies =
    dbComingSoon.length > 0 ? dbComingSoon : fallbackComingSoon;

  return (
    <HomeClient
      nowShowingMovies={nowShowingMovies}
      comingSoonMovies={comingSoonMovies}
    />
  );
}