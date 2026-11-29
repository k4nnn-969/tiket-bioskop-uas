import { PrismaClient } from "@prisma/client";
import { cinemasByCity } from "../lib/cinema-locations";
import { jakartaDateStart } from "../lib/showtime-time";

const prisma = new PrismaClient();

async function main() {
  const movies = [
    { slug: "resident-evil", title: "Resident Evil" },
    { slug: "forgotten-island", title: "Forgotten Island" },
    { slug: "fall-2-deadpoint", title: "Fall 2: Deadpoint" },
    { slug: "digger", title: "Digger" },
    { slug: "interstellar", title: "Interstellar" },
  ];
  const showTimes = ["12:30", "15:30", "19:30", "22:00"];
  const firstShowDate = jakartaDateStart();
  const locations = Object.values(cinemasByCity).flat();

  for (const movie of movies) {
    for (const cinema of locations) {
      const cinemaSlug = cinema.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      for (let dayOffset = 0; dayOffset < 14; dayOffset += 1) {
        const showDate = new Date(firstShowDate);
        showDate.setUTCDate(showDate.getUTCDate() + dayOffset);
        const dateKey = showDate.toISOString().slice(0, 10);

        for (const showTime of showTimes) {
          const timeKey = showTime.replace(":", "");
          const id = `showtime-${movie.slug}-${cinemaSlug}-${dateKey}-${timeKey}`;
          await prisma.showtime.upsert({
            where: { id },
            update: {},
            create: {
              id,
              movieTitle: movie.title,
              rating: "R13+",
              cinema,
              studio: "Studio 2",
              showDate,
              showTime,
              ticketPrice: 50000,
              adminFee: 4000,
            },
          });
        }
      }
    }
  }

  const showtime = await prisma.showtime.upsert({
    where: { id: "showtime-default" },
    update: {},
    create: {
      id: "showtime-default",
      movieTitle: "Interstellar",
      rating: "R13+",
      cinema: "PLAZA SENAYAN XXI",
      studio: "Studio 2",
      showDate: new Date("2026-12-12T00:00:00.000Z"),
      showTime: "19:30",
      ticketPrice: 50000,
      adminFee: 4000,
    },
  });

  const sampleBooking = await prisma.booking.upsert({
    where: { bookingCode: "120001" },
    update: {},
    create: {
      id: "booking-seed",
      bookingCode: "120001",
      showtimeId: showtime.id,
      paymentMethod: "DANA",
      totalAmount: 162000,
      status: "PAID",
    },
  });

  const sampleSeatNumbers = ["A3", "A5", "B4", "C7", "D2", "F8"];
  const existingSeats = await prisma.bookedSeat.findMany({
    where: { showtimeId: showtime.id, seatNumber: { in: sampleSeatNumbers } },
    select: { seatNumber: true },
  });
  const existingSeatNumbers = new Set(existingSeats.map(({ seatNumber }) => seatNumber));
  const missingSeats = sampleSeatNumbers.filter((seatNumber) => !existingSeatNumbers.has(seatNumber));
  if (missingSeats.length > 0) {
    await prisma.bookedSeat.createMany({
      data: missingSeats.map((seatNumber) => ({
      seatNumber,
      showtimeId: showtime.id,
      bookingId: sampleBooking.id,
      })),
    });
  }
}

main()
  .catch((error: unknown) => {
    console.error("Prisma seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
