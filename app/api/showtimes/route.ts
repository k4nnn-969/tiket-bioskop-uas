import { NextResponse } from "next/server";
import { cinemasByCity, isCinemaCity } from "@/lib/cinema-locations";
import { prisma } from "@/lib/prisma";
import { jakartaDateStart, showtimeTimestamp } from "@/lib/showtime-time";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const movieTitle = searchParams.get("movie")?.trim();
  const city = searchParams.get("city")?.trim() ?? "";
  const cinema = searchParams.get("cinema")?.trim() ?? "";
  if (!movieTitle || !isCinemaCity(city) || !cinemasByCity[city].some((candidate) => candidate === cinema)) {
    return NextResponse.json({ error: "Film, kota, atau bioskop tidak valid." }, { status: 400 });
  }

  try {
    const showtimes = await prisma.showtime.findMany({
      where: { movieTitle, cinema, showDate: { gte: jakartaDateStart() } },
      include: { bookedSeats: { select: { seatNumber: true } } },
      orderBy: [{ showDate: "asc" }, { showTime: "asc" }],
    });
    const upcoming = showtimes.filter((showtime) => showtimeTimestamp(showtime.showDate, showtime.showTime) > Date.now());
    if (!upcoming.length) {
      return NextResponse.json({ error: `Jadwal ${movieTitle} di ${cinema} belum tersedia.` }, { status: 404 });
    }

    return NextResponse.json(
      {
        showtimes: upcoming.map(({ bookedSeats, ...showtime }) => ({
          ...showtime,
          occupiedSeats: bookedSeats.map(({ seatNumber }) => seatNumber),
        })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Failed to load movie showtimes:", error);
    return NextResponse.json({ error: "Jadwal film tidak dapat dimuat. Periksa koneksi database." }, { status: 500 });
  }
}
