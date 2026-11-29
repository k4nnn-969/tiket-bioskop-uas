import { randomInt } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { showtimeTimestamp } from "@/lib/showtime-time";

export const runtime = "nodejs";

const bookingSchema = z.object({
  showtimeId: z.string().min(1),
  selectedSeats: z.array(z.string().regex(/^[A-H](1[0-2]|[1-9])$/)).min(1).max(6).refine(
    (seats) => new Set(seats).size === seats.length,
    "Kursi tidak boleh dipilih dua kali.",
  ),
  paymentMethod: z.enum(["DANA", "DANA Kartu"]),
});

function getPrismaError(error: unknown): { code: string; target?: unknown } | null {
  if (typeof error !== "object" || error === null || !("code" in error) || typeof error.code !== "string") return null;
  const meta = "meta" in error && typeof error.meta === "object" && error.meta !== null ? error.meta : undefined;
  const target = meta && "target" in meta ? meta.target : undefined;
  return { code: error.code, target };
}

function isBookingCodeCollision(error: unknown) {
  const prismaError = getPrismaError(error);
  if (!prismaError || prismaError.code !== "P2002") return false;
  return Array.isArray(prismaError.target)
    ? prismaError.target.includes("bookingCode")
    : String(prismaError.target).includes("bookingCode");
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }
  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Jadwal, kursi, atau metode pembayaran tidak valid." }, { status: 400 });
  const { showtimeId, selectedSeats, paymentMethod } = parsed.data;

  try {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const bookingCode = randomInt(100000, 1000000).toString();
      try {
        const result = await prisma.$transaction(async (transaction: Prisma.TransactionClient) => {
          const showtime = await transaction.showtime.findUnique({
            where: { id: showtimeId },
            include: { bookedSeats: { where: { seatNumber: { in: selectedSeats } }, select: { seatNumber: true } } },
          });
          if (!showtime) throw new Error("SHOWTIME_NOT_FOUND");
          if (showtimeTimestamp(showtime.showDate, showtime.showTime) <= Date.now()) {
            throw new Error("SHOWTIME_PASSED");
          }
          if (showtime.bookedSeats.length > 0) throw new Error("SEAT_TAKEN");

          const totalAmount = selectedSeats.length * (showtime.ticketPrice + showtime.adminFee);
          const created = await transaction.booking.create({
            data: {
              bookingCode,
              showtimeId,
              paymentMethod,
              totalAmount,
              status: "PAID",
            },
          });
          await transaction.bookedSeat.createMany({
            data: selectedSeats.map((seatNumber) => ({ seatNumber, showtimeId, bookingId: created.id })),
          });
          return {
            booking: created,
            showtime: {
              id: showtime.id,
              movieTitle: showtime.movieTitle,
              rating: showtime.rating,
              cinema: showtime.cinema,
              studio: showtime.studio,
              showDate: showtime.showDate,
              showTime: showtime.showTime,
              ticketPrice: showtime.ticketPrice,
              adminFee: showtime.adminFee,
            },
          };
        });

        return NextResponse.json({ ...result.booking, showtime: result.showtime, seats: selectedSeats }, { status: 200 });
      } catch (error) {
        if (error instanceof Error && error.message === "SHOWTIME_NOT_FOUND") {
          return NextResponse.json({ error: "Jadwal tayang tidak ditemukan." }, { status: 404 });
        }
        if (error instanceof Error && error.message === "SHOWTIME_PASSED") {
          return NextResponse.json({ error: "Jadwal tayang ini sudah lewat. Pilih jadwal lain." }, { status: 410 });
        }
        if (error instanceof Error && error.message === "SEAT_TAKEN") {
          return NextResponse.json({ error: "Kursi baru saja dipesan orang lain. Perbarui pilihan kursi dan coba lagi." }, { status: 409 });
        }
        if (isBookingCodeCollision(error)) continue;
        if (getPrismaError(error)?.code === "P2002") {
          return NextResponse.json({ error: "Kursi baru saja dipesan orang lain. Perbarui pilihan kursi dan coba lagi." }, { status: 409 });
        }
        throw error;
      }
    }
    console.error("Could not generate a unique booking code after five attempts.");
    return NextResponse.json({ error: "Kode booking gagal dibuat. Silakan coba kembali." }, { status: 503 });
  } catch (error) {
    console.error("Failed to create booking:", error);
    return NextResponse.json({ error: "Pemesanan gagal disimpan. Periksa koneksi database." }, { status: 500 });
  }
}
