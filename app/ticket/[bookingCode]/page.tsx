"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { formatRupiah, formatShowDate } from "@/components/booking-header";
import type { BookingResponse, PaidBooking } from "@/lib/booking-types";
import { TixLogo } from "@/components/tix-logo";

export default function TicketPage({ params }: { params: Promise<{ bookingCode: string }> }) {
  const [ticket, setTicket] = useState<PaidBooking | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    params.then(({ bookingCode }) => fetch(`/api/bookings/${encodeURIComponent(bookingCode)}`, { cache: "no-store" }))
      .then(async (response) => {
        const result = (await response.json()) as BookingResponse;
        if (!response.ok || "error" in result) throw new Error("error" in result ? result.error : "E-Ticket tidak dapat dimuat.");
        if (active) setTicket(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "E-Ticket tidak dapat dimuat.");
      });
    return () => { active = false; };
  }, [params]);

  if (error) return <main className="ticket-page"><section className="surface loading-card" role="alert">{error}</section></main>;
  if (!ticket) return <main className="ticket-page"><section className="surface loading-card">Memuat E-Ticket…</section></main>;

  return (
    <main className="ticket-page">
      <article className="surface ticket-card e-ticket">
        <header className="ticket-brand"><TixLogo compact /><span>PAID</span></header>
        <div className="ticket-top">
          <p className="ticket-film">E-TICKET</p>
          <h1 className="ticket-title">{ticket.showtime.movieTitle}</h1>
          <p className="ticket-cinema">{ticket.showtime.cinema} · {ticket.showtime.studio}</p>
          <QRCodeSVG value={ticket.bookingCode} size={112} level="M" className="ticket-qr" />
          <div className="passkey">{ticket.bookingCode}</div>
          <div className="passkey-caption">KODE BOOKING</div>
        </div>
        <div className="ticket-perforation" />
        <div className="ticket-details">
          <div><span className="detail-label">TANGGAL</span><strong className="detail-value">{formatShowDate(ticket.showtime.showDate)}</strong></div>
          <div><span className="detail-label">JAM</span><strong className="detail-value">{ticket.showtime.showTime} WIB</strong></div>
          <div><span className="detail-label">KURSI</span><strong className="detail-value seat-values">{ticket.seats.slice().sort().join(", ")}</strong></div>
          <div><span className="detail-label">METODE</span><strong className="detail-value">{ticket.paymentMethod}</strong></div>
        </div>
        <div className="amount-list"><div className="amount-line total"><span>Total dibayar</span><strong>{formatRupiah(ticket.totalAmount)}</strong></div></div>
      </article>
      <div className="ticket-actions">
        <button type="button" className="primary-button" onClick={() => window.print()}>CETAK TIKET</button>
        <button type="button" className="secondary-button" onClick={() => { window.location.href = "/"; }}>KEMBALI KE BERANDA</button>
      </div>
    </main>
  );
}
