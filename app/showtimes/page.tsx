import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import ShowtimesExplorer from "./ShowtimesExplorer";

export const dynamic = "force-dynamic";

export default async function ShowtimesPage() {
  const [movies, showtimes, cinemas, seatCounts] = await Promise.all([
    prisma.movie.findMany({ orderBy: { title: "asc" } }),
    prisma.showtime.findMany({
      orderBy: [{ showDate: "asc" }, { showTime: "asc" }],
    }),
    prisma.cinema.findMany(),
    prisma.bookedSeat.groupBy({
      by: ["showtimeId"],
      _count: { id: true },
    }),
  ]);

  const bookedMap: Record<string, number> = {};
  for (const row of seatCounts) {
    bookedMap[row.showtimeId] = row._count.id;
  }

  const cinemaMap: Record<string, { slug: string; city: string; address: string }> = {};
  for (const c of cinemas) {
    cinemaMap[c.id] = { slug: c.slug, city: c.city, address: c.address };
    cinemaMap[c.name] = { slug: c.slug, city: c.city, address: c.address };
  }

  const formattedShowtimes = showtimes.map((s) => {
    const cInfo =
      (s.cinemaId && cinemaMap[s.cinemaId]) ||
      cinemaMap[s.cinema] || { slug: "", city: "Jakarta", address: "" };

    return {
      id: s.id,
      movieId: s.movieId,
      movieTitle: s.movieTitle,
      rating: s.rating,
      cinema: s.cinema,
      cinemaSlug: cInfo.slug,
      city: cInfo.city,
      address: cInfo.address,
      studioType: s.studioType,
      showDate: s.showDate,
      showTime: s.showTime,
      ticketPrice: s.ticketPrice,
      totalSeats: s.totalSeats,
      bookedCount: bookedMap[s.id] || 0,
    };
  });

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 [color-scheme:light]">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
        <ShowtimesExplorer movies={movies} showtimes={formattedShowtimes} />
      </main>
      <SiteFooter />
    </div>
  );
}