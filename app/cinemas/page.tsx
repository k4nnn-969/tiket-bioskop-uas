import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import CinemaExplorer from "@/components/CinemaExplorer";

export const dynamic = "force-dynamic";

export default async function CinemasPage() {
  const [cinemas, showtimes, movies, seatCounts] = await Promise.all([
    prisma.cinema.findMany({ orderBy: { name: "asc" } }),
    prisma.showtime.findMany({
      orderBy: [{ showDate: "asc" }, { showTime: "asc" }],
    }),
    prisma.movie.findMany(),
    prisma.bookedSeat.groupBy({
      by: ["showtimeId"],
      _count: { id: true },
    }),
  ]);

  const bookedMap: Record<string, number> = {};
  for (const row of seatCounts) {
    bookedMap[row.showtimeId] = row._count.id;
  }

  const formattedShowtimes = showtimes.map((s) => ({
    id: s.id,
    cinemaId: s.cinemaId,
    cinema: s.cinema,
    movieId: s.movieId,
    movieTitle: s.movieTitle,
    rating: s.rating,
    studio: s.studio,
    studioType: s.studioType,
    showDate: s.showDate,
    showTime: s.showTime,
    ticketPrice: s.ticketPrice,
    totalSeats: s.totalSeats,
    bookedCount: bookedMap[s.id] || 0,
  }));

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 [color-scheme:light]">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
        <CinemaExplorer
          cinemas={cinemas}
          showtimes={formattedShowtimes}
          movies={movies}
        />
      </main>
      <SiteFooter />
    </div>
  );
}