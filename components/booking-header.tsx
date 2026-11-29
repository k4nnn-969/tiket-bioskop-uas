import type { Showtime } from "@/lib/booking-types";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

const steps = ["Pilih Kursi", "Ringkasan", "Pembayaran"];
type HeaderShowtime = Pick<Showtime, "movieTitle" | "rating" | "cinema" | "studio" | "showDate" | "showTime">;

export function BookingHeader({
  currentStep, showtime, movieTitle,
}: {
  currentStep: number;
  showtime: HeaderShowtime | null;
  movieTitle?: string | null;
}) {
  return (
    <header className="booking-header">
      <div className="header-inner">
        <div className="booking-context">
          <Link href="/#sedang-tayang" className="booking-back">
            <ChevronLeft size={16} strokeWidth={2.2} />
            <span>Pilih film</span>
          </Link>
          <span className="booking-context-label">PEMESANAN TIKET</span>
        </div>
<<<<<<< HEAD
        <nav className="booking-feature-links" aria-label="Fitur lainnya">
          <Link href="/promotions">Promotions</Link>
          <Link href="/coming-soon">Coming Soon</Link>
          <Link href="/login">Login lokal</Link>
          <Link href="/profile">Profile</Link>
          <Link href="/eticket">E-Ticket</Link>
          <Link href="/history">History</Link>
        </nav>
=======
>>>>>>> origin/main
        <div className="film-heading">
          <div>
            <h1>{showtime?.movieTitle ?? movieTitle ?? "Pemesanan Tiket"}</h1>
            <p>{showtime ? `${showtime.cinema} · ${showtime.studio}` : "Pilih kota dan bioskop"}<br />
              {showtime ? `${formatShowDate(showtime.showDate)} · ${showtime.showTime} WIB` : "Pilih tanggal dan jam tayang"}
            </p>
          </div>
          {showtime && <span className="rating-badge">{showtime.rating}</span>}
        </div>
      </div>
      <nav className="stepper" aria-label="Tahapan pemesanan">
        {steps.map((label, index) => {
          const number = index + 1;
          const done = number < currentStep;
          return (
            <div key={label} style={{ display: "contents" }}>
              {index > 0 && <span className="step-line" aria-hidden="true" />}
              <div className={`step ${number === currentStep ? "active" : ""} ${done ? "done" : ""}`} aria-current={number === currentStep ? "step" : undefined}>
                <span className="step-dot">{done ? "✓" : number}</span>{label}
              </div>
            </div>
          );
        })}
      </nav>
    </header>
  );
}

export function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);
}

export function formatShowDate(value: string) {
  return new Date(`${value.slice(0, 10)}T00:00:00+07:00`).toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
}
