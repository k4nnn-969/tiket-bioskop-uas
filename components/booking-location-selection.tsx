"use client";

import { useEffect, useState } from "react";
import { formatShowDate } from "@/components/booking-header";
import { cinemasByCity, isCinemaCity, type CinemaCity } from "@/lib/cinema-locations";
import type { Showtime } from "@/lib/booking-types";
import { showtimeTimestamp } from "@/lib/showtime-time";

export function BookingLocationSelection({
  city,
  selectedCinema,
  movieTitle,
  showtimes,
  selectedShowtime,
  loadingShowtimes,
  error,
  onChangeCity,
  onChangeCinema,
  onSelectShowtime,
}: {
  city: CinemaCity;
  selectedCinema: string | null;
  movieTitle: string;
  showtimes: Showtime[];
  selectedShowtime: Showtime | null;
  loadingShowtimes: boolean;
  error: string;
  onChangeCity: (city: CinemaCity) => void;
  onChangeCinema: (cinema: string) => void;
  onSelectShowtime: (showtimeId: string | null) => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const [dateOverride, setDateOverride] = useState<string | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(interval);
  }, []);

  const upcomingShowtimes = showtimes.filter((item) => showtimeTimestamp(item.showDate, item.showTime) > now);
  const dates = [...new Set(upcomingShowtimes.map((item) => item.showDate.slice(0, 10)))];
  const selectedDate = selectedShowtime?.showDate.slice(0, 10)
    ?? (dateOverride && dates.includes(dateOverride) ? dateOverride : dates[0] ?? "");
  const dateShowtimes = upcomingShowtimes.filter((item) => item.showDate.slice(0, 10) === selectedDate);

  return (
    <section className="booking-location surface" aria-label="Pilih kota dan bioskop">
      <div className="booking-location-heading">
        <strong>PILIH LOKASI BIOSKOP</strong>
        <span>{movieTitle}</span>
      </div>
      <div className="booking-location-fields">
        <label>
          <span>KOTA</span>
          <select
            value={city}
            onChange={(event) => {
              const nextCity = event.target.value;
              if (isCinemaCity(nextCity)) onChangeCity(nextCity);
            }}
          >
            {Object.keys(cinemasByCity).map((cityName) => (
              <option key={cityName} value={cityName}>{cityName}</option>
            ))}
          </select>
        </label>
        <label>
          <span>BIOSKOP</span>
          <select
            value={selectedCinema ?? ""}
            onChange={(event) => onChangeCinema(event.target.value)}
          >
            <option value="">Pilih bioskop</option>
            {cinemasByCity[city].map((cinema) => (
              <option key={cinema} value={cinema}>{cinema}</option>
            ))}
          </select>
        </label>
      </div>

      {selectedCinema && (
        <div className="booking-showtimes">
          <div className="showtime-picker-heading">
            <strong>TANGGAL & JAM TAYANG</strong>
            <span>Waktu Jakarta (WIB)</span>
          </div>
          {loadingShowtimes ? (
            <div className="showtime-loading">Memuat jadwal untuk {selectedCinema}…</div>
          ) : dates.length > 0 ? (
            <>
              <div className="showtime-date-list">
                {dates.map((date) => (
                  <button
                    type="button"
                    key={date}
                    className={`showtime-date ${date === selectedDate ? "active" : ""}`}
                    aria-pressed={date === selectedDate}
                    onClick={() => {
                      setDateOverride(date);
                      if (selectedShowtime?.showDate.slice(0, 10) !== date) onSelectShowtime(null);
                    }}
                  >
                    {formatShowDate(date).replace(/^\S+,\s*/, "").replace(/\s+\d{4}$/, "")}
                  </button>
                ))}
              </div>
              <div className="showtime-time-list">
                {dateShowtimes.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={`showtime-time ${item.id === selectedShowtime?.id ? "active" : ""}`}
                    aria-pressed={item.id === selectedShowtime?.id}
                    onClick={() => onSelectShowtime(item.id)}
                  >
                    {item.showTime}
                  </button>
                ))}
              </div>
              {!selectedShowtime && <p className="showtime-hint">Pilih jam tayang untuk menampilkan denah kursi.</p>}
            </>
          ) : (
            <div className="showtime-loading" role="status">Belum ada jadwal mendatang untuk bioskop ini.</div>
          )}
        </div>
      )}
      {error && <div className="notice" role="alert">{error}</div>}
    </section>
  );
}
