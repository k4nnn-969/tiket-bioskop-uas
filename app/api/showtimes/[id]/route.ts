import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jakartaDateStart, showtimeTimestamp } from "@/lib/showtime-time";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  try {
    const showtime = id === "default"
      ? (await prisma.showtime.findMany({
          where: { showDate: { gte: jakartaDateStart() } },
          orderBy: [{ showDate: "asc" }, { showTime: "asc" }],
          include: { bookedSeats: { select: { seatNumber: true } } },
        })).find((item) => showtimeTimestamp(item.showDate, item.showTime) > Date.now())
      : await prisma.showtime.findUnique({
          where: { id },
          include: { bookedSeats: { select: { seatNumber: true } } },
        });

    if (!showtime) return NextResponse.json({ error: "Jadwal tidak ditemukan. Jalankan prisma db seed terlebih dahulu." }, { status: 404 });
    const { bookedSeats, ...details } = showtime;
    return NextResponse.json(
      { ...details, occupiedSeats: bookedSeats.map(({ seatNumber }) => seatNumber) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Failed to load showtime:", error);
    return NextResponse.json({ error: "Jadwal tidak dapat dimuat. Periksa koneksi database." }, { status: 500 });
  }
}
