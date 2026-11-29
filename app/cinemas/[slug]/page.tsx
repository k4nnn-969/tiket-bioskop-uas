import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import CinemaDetailClient from "./CinemaDetailClient";

export const dynamic = "force-dynamic";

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
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 [color-scheme:light]">
      <SiteHeader />

      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 pt-6 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Link href="/cinemas" className="hover:text-[#1a56db] transition-colors">
            Bioskop
          </Link>
          <span>/</span>
          <span className="text-slate-800">{cinema.name}</span>
        </div>

        <Link
          href="/cinemas"
          className="text-xs font-bold text-[#1a56db] hover:underline"
        >
          ← Semua Bioskop
        </Link>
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

      <SiteFooter />
    </div>
  );
}