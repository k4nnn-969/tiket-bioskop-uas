"use client";

import { useState } from "react";
import type { Showtime } from "@/lib/booking-types";
import { formatRupiah } from "@/components/booking-header";

const rows = ["A", "B", "C", "D", "E", "F", "G", "H"];

export function SeatSelection({
  showtime, selectedSeats, error, onToggleSeat, onContinue, loading,
}: {
  showtime: Showtime;
  selectedSeats: string[];
  error: string;
  onToggleSeat: (seat: string) => void;
  onContinue: () => void;
  loading: boolean;
}) {
  const [noticeVisible, setNoticeVisible] = useState(true);
  const total = selectedSeats.length * showtime.ticketPrice;
  const sortedSeats = selectedSeats.slice().sort((first, second) =>
    first[0].localeCompare(second[0]) || Number(first.slice(1)) - Number(second.slice(1)),
  );
  return (
    <>
      <p className="section-kicker">Langkah 1 dari 3</p>
      <h2 className="section-title">Pilih tempat duduk</h2>
      <p className="section-subtitle">Pilih hingga 6 kursi untuk pengalaman menonton terbaik.</p>
      {noticeVisible && (
        <div className="seat-notice" role="note">
          <span className="seat-notice-icon" aria-hidden="true">!</span>
          <span>Anak usia 2 tahun ke atas wajib membeli tiket.</span>
          <button type="button" aria-label="Tutup informasi" onClick={() => setNoticeVisible(false)}>×</button>
        </div>
      )}
      <section className="surface seat-card" aria-label="Denah kursi bioskop">
        <div className="seat-card-header">
          <div><strong>{showtime.studio}</strong><span>{showtime.cinema}</span></div>
          <span className="seat-price">{formatRupiah(showtime.ticketPrice)} / kursi</span>
        </div>
        <div className="legend" aria-label="Legenda kursi">
          <span className="legend-item"><i className="legend-swatch" />Tersedia</span>
          <span className="legend-item"><i className="legend-swatch occupied" />Terjual</span>
          <span className="legend-item"><i className="legend-swatch selected" />Pilihanmu</span>
        </div>
        {loading ? <div className="seat-skeleton" aria-label="Memuat kursi" /> : (
          <>
            <div className="seat-map-viewport" aria-label="Kursi, geser ke samping jika diperlukan">
              <div className="seat-map">
                {rows.map((row) => (
                  <div className="seat-row" key={row}>
                    <span className="row-letter">{row}</span>
                    {Array.from({ length: 12 }, (_, index) => {
                      const seat = `${row}${index + 1}`;
                      const occupied = showtime.occupiedSeats.includes(seat);
                      const selected = selectedSeats.includes(seat);
                      return (
                        <span className="seat-slot" key={seat}>
                          {index === 6 && <span className="aisle" aria-hidden="true" />}
                          <button
                            type="button"
                            className={`seat ${occupied ? "occupied" : ""} ${selected ? "selected" : ""}`}
                            aria-label={`Kursi ${seat}${occupied ? ", terjual" : selected ? ", dipilih" : ", tersedia"}`}
                            aria-pressed={selected}
                            disabled={occupied || (!selected && selectedSeats.length >= 6)}
                            onClick={() => onToggleSeat(seat)}
                          >
                            {index + 1}
                          </button>
                        </span>
                      );
                    })}
                    <span className="row-letter">{row}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="screen-under-map">LAYAR BIOSKOP</div>
          </>
        )}
      </section>
      {error && <div className="notice" role="alert">{error}</div>}
      <div className="bottom-bar">
        <div className="bottom-inner">
          <div className="seat-bottom-summary">
            <div className="seat-summary-block">
              <span>TOTAL HARGA</span>
              <strong>{formatRupiah(total)}</strong>
            </div>
            <div className="seat-summary-block seat-summary-selected">
              <span>TEMPAT DUDUK</span>
              {sortedSeats.length ? (
                <div className="selected-seat-chips">
                  {sortedSeats.map((seat) => <span key={seat}>{seat}</span>)}
                </div>
              ) : <small>Belum dipilih</small>}
            </div>
          </div>
          <button
            type="button"
            className="primary-button seat-continue-button"
            disabled={!selectedSeats.length || loading}
            onClick={onContinue}
          >
            RINGKASAN ORDER ({selectedSeats.length})
          </button>
        </div>
      </div>
      <p className="footer-note">Maksimal 6 kursi per transaksi. Kursi yang telah terisi tidak dapat dipilih.</p>
    </>
  );
}
