import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import CinemaDetailClient from "./CinemaDetailClient";

interface CinemaDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CinemaDetailPage({ params }: CinemaDetailPageProps) {
  const { slug } = await params;

  const cinema = await prisma.cinema.findUnique({
    where: { slug },
  });

  if (!cinema) {
    notFound();
  }

  const [showtimes, movies, seatCounts] = await Promise.all([
    prisma.showtime.findMany({
      where: { cinemaId: cinema.id },
      orderBy: [{ showDate: "asc" }, { showTime: "asc" }],
    }),
    prisma.movie.findMany(),
    prisma.bookedSeat.groupBy({
      by: ["showtimeId"],
      _count: { id: true },
    }),
  ]);

  const bookedCountMap: Record<string, number> = {};
  for (const row of seatCounts) {
    bookedCountMap[row.showtimeId] = row._count.id;
  }

  const formattedShowtimes = showtimes.map((s) => ({
    id: s.id,
    movieId: s.movieId,
    movieTitle: s.movieTitle,
    rating: s.rating,
    studio: s.studio,
    studioType: s.studioType,
    showDate: s.showDate,
    showTime: s.showTime,
    ticketPrice: s.ticketPrice,
    totalSeats: s.totalSeats,
    bookedCount: bookedCountMap[s.id] || 0,
  }));

  return (
    <main className="min-h-screen bg-[#0b0f17] text-slate-100 pb-16">
      <div className="border-b border-slate-800/80 bg-[#0f1522]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Link href="/cinemas" className="hover:text-amber-400 transition-colors">
              Bioskop
            </Link>
            <span>/</span>
            <span className="text-slate-200 font-medium">{cinema.name}</span>
          </div>

          <Link
            href="/cinemas"
            className="text-xs font-medium text-slate-300 hover:text-amber-300 transition-colors"
          >
            ← Semua Bioskop
          </Link>
        </div>
      </div>

      <CinemaDetailClient
        cinema={{
          slug: cinema.slug,
          name: cinema.name,
          brand: cinema.brand,
          city: cinema.city,
          address: cinema.address,
          mapUrl: cinema.mapUrl,
        }}
        showtimes={formattedShowtimes}
        movies={movies}
      />
    </main>
  );
}