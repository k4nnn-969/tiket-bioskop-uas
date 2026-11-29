"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BookingHeader } from "@/components/booking-header";
import { BookingLocationSelection } from "@/components/booking-location-selection";
import { OrderSummary } from "@/components/order-summary";
import { PaymentSection } from "@/components/payment-section";
import { SeatSelection } from "@/components/seat-selection";
<<<<<<< HEAD
import { getLocalUser } from "@/lib/local-auth";
import { rememberBooking } from "@/lib/local-bookings";
import type { BookingResponse, PaidBooking, Showtime, ShowtimeResponse } from "@/lib/booking-types";
=======
import { SiteHeader } from "@/components/site-header";
import type { BookingResponse, PaidBooking, Showtime, ShowtimeResponse, ShowtimesResponse } from "@/lib/booking-types";
import { cinemasByCity, getCityForCinema, isCinemaCity, type CinemaCity } from "@/lib/cinema-locations";
import { showtimeTimestamp } from "@/lib/showtime-time";

function sameSeats(first: string[], second: string[]) {
  return first.length === second.length && first.every((seat) => second.includes(seat));
}
>>>>>>> origin/main

export default function BookingPage() {
  const [movieTitle, setMovieTitle] = useState<string | null>(null);
  const [city, setCity] = useState<CinemaCity>("Jakarta");
  const [selectedCinema, setSelectedCinema] = useState<string | null>(null);
  const [showtime, setShowtime] = useState<Showtime | null>(null);
  const [availableShowtimes, setAvailableShowtimes] = useState<Showtime[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("DANA");
  const [ticket, setTicket] = useState<PaidBooking | null>(null);
  const [loadingShowtime, setLoadingShowtime] = useState(true);
  const [loadingSchedules, setLoadingSchedules] = useState(false);
  const [loadingTicket, setLoadingTicket] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [paymentDeadline, setPaymentDeadline] = useState<number | null>(null);
  const scheduleRequestId = useRef(0);

  const loadSchedules = useCallback(async (title: string, selectedCity: CinemaCity, cinema: string) => {
    const requestId = ++scheduleRequestId.current;
    setLoadingSchedules(true);
    setError("");
    try {
      const params = new URLSearchParams({ movie: title, city: selectedCity, cinema });
      const response = await fetch(`/api/showtimes?${params.toString()}`, { cache: "no-store" });
      const result = (await response.json()) as ShowtimesResponse;
      if (!response.ok || "error" in result) {
        throw new Error("error" in result ? result.error : "Jadwal bioskop tidak dapat dimuat.");
      }
      if (requestId === scheduleRequestId.current) setAvailableShowtimes(result.showtimes);
      return result.showtimes;
    } catch (cause) {
      if (requestId === scheduleRequestId.current) {
        setAvailableShowtimes([]);
        setError(cause instanceof Error ? cause.message : "Jadwal bioskop tidak dapat dimuat.");
      }
      return [];
    } finally {
      if (requestId === scheduleRequestId.current) setLoadingSchedules(false);
    }
  }, []);

  const refreshShowtime = useCallback(async (showtimeId: string) => {
    const response = await fetch(`/api/showtimes/${encodeURIComponent(showtimeId)}`, { cache: "no-store" });
    const result = (await response.json()) as ShowtimeResponse | { error: string };
    if (!response.ok || "error" in result) {
      throw new Error("error" in result ? result.error : "Jadwal tidak dapat dimuat.");
    }
    setShowtime((current) => current?.id === result.id && sameSeats(current.occupiedSeats, result.occupiedSeats) ? current : result);
    setAvailableShowtimes((current) => {
      const previous = current.find((item) => item.id === result.id);
      if (previous && sameSeats(previous.occupiedSeats, result.occupiedSeats)) return current;
      return current.map((item) => item.id === result.id ? result : item);
    });
  }, []);

  useEffect(() => {
    let active = true;
    const searchParams = new URLSearchParams(window.location.search);
    const requestedMovie = searchParams.get("movie");
    const requestedCity = searchParams.get("city") ?? "Jakarta";
    const requestedCinema = searchParams.get("cinema");
    const requestedShowtimeId = searchParams.get("showtime");
    const ticketId = searchParams.get("ticket");

    async function initialize() {
      if (isCinemaCity(requestedCity)) setCity(requestedCity);
      if (requestedMovie) setMovieTitle(requestedMovie);

      if (ticketId) {
        setLoadingTicket(true);
        try {
          const response = await fetch(`/api/bookings/${encodeURIComponent(ticketId)}`, { cache: "no-store" });
          const result = (await response.json()) as BookingResponse;
          if (!response.ok || "error" in result) {
            throw new Error("error" in result ? result.error : "E-Ticket tidak dapat dimuat.");
          }
          if (active) {
            setTicket(result);
            setMovieTitle(result.showtime.movieTitle);
            setShowtime({ ...result.showtime, occupiedSeats: [] });
            setSelectedCinema(result.showtime.cinema);
            const ticketCity = getCityForCinema(result.showtime.cinema);
            if (ticketCity) setCity(ticketCity);
            setStep(3);
          }
        } finally {
          if (active) setLoadingTicket(false);
        }
        return;
      }

      if (requestedMovie) {
        if (
          isCinemaCity(requestedCity)
          && requestedCinema
          && cinemasByCity[requestedCity].some((cinema) => cinema === requestedCinema)
        ) {
          setSelectedCinema(requestedCinema);
          const schedules = await loadSchedules(requestedMovie, requestedCity, requestedCinema);
          if (active) setShowtime(schedules.find((item) => item.id === requestedShowtimeId) ?? null);
        }
        return;
      }

      const response = await fetch("/api/showtimes/default", { cache: "no-store" });
      const result = (await response.json()) as ShowtimeResponse | { error: string };
      if (!response.ok || "error" in result) {
        throw new Error("error" in result ? result.error : "Jadwal tidak dapat dimuat.");
      }
      if (active) {
        setMovieTitle(result.movieTitle);
        const defaultCity = getCityForCinema(result.cinema);
        if (defaultCity) setCity(defaultCity);
      }
    }

    initialize()
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Informasi pemesanan tidak dapat dimuat.");
      })
      .finally(() => {
        if (active) setLoadingShowtime(false);
      });

    return () => {
      active = false;
      scheduleRequestId.current += 1;
    };
  }, [loadSchedules]);

  const activeShowtimeId = showtime?.id;
  useEffect(() => {
    if (!activeShowtimeId || ticket) return;
    let active = true;
    const refresh = () => {
      refreshShowtime(activeShowtimeId).catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Ketersediaan kursi tidak dapat diperbarui.");
      });
    };
    const interval = window.setInterval(refresh, 5000);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, [activeShowtimeId, refreshShowtime, ticket]);

  const activeShowDate = showtime?.showDate;
  const activeShowTime = showtime?.showTime;
  useEffect(() => {
    if (!activeShowtimeId || !activeShowDate || !activeShowTime || ticket || step !== 1) return;
    const interval = window.setInterval(() => {
      if (showtimeTimestamp(activeShowDate, activeShowTime) > Date.now()) return;
      const nextShowtime = availableShowtimes.find((item) =>
        showtimeTimestamp(item.showDate, item.showTime) > Date.now(),
      );
      setShowtime(nextShowtime ?? null);
      setSelectedSeats([]);
      setPaymentDeadline(null);
      setError(nextShowtime
        ? "Jadwal yang dipilih telah lewat. Jadwal berikutnya sudah dipilih."
        : "Jadwal yang dipilih telah lewat. Pilih bioskop lain atau muat ulang jadwal.");
      if (nextShowtime) {
        const url = new URL(window.location.href);
        url.searchParams.set("showtime", nextShowtime.id);
        window.history.replaceState(null, "", url);
      }
    }, 15000);
    return () => window.clearInterval(interval);
  }, [activeShowDate, activeShowTime, activeShowtimeId, availableShowtimes, step, ticket]);

  function updateLocationUrl(nextCity: CinemaCity, cinema: string | null, nextShowtimeId?: string) {
    const url = new URL(window.location.href);
    if (movieTitle) url.searchParams.set("movie", movieTitle);
    else url.searchParams.delete("movie");
    url.searchParams.set("city", nextCity);
    if (cinema) url.searchParams.set("cinema", cinema);
    else url.searchParams.delete("cinema");
    if (nextShowtimeId) url.searchParams.set("showtime", nextShowtimeId);
    else url.searchParams.delete("showtime");
    url.searchParams.delete("ticket");
    window.history.replaceState(null, "", url);
  }

  function selectCity(nextCity: CinemaCity) {
    scheduleRequestId.current += 1;
    setCity(nextCity);
    setSelectedCinema(null);
    setShowtime(null);
    setAvailableShowtimes([]);
    setSelectedSeats([]);
    setLoadingSchedules(false);
    setPaymentDeadline(null);
    setError("");
    updateLocationUrl(nextCity, null);
  }

  function selectCinema(cinema: string) {
    const nextCinema = cinemasByCity[city].find((item) => item === cinema) ?? null;
    scheduleRequestId.current += 1;
    setSelectedCinema(nextCinema);
    setShowtime(null);
    setAvailableShowtimes([]);
    setSelectedSeats([]);
    setLoadingSchedules(false);
    setPaymentDeadline(null);
    setError("");
    updateLocationUrl(city, nextCinema);
    if (nextCinema && movieTitle) void loadSchedules(movieTitle, city, nextCinema);
  }

  function selectShowtime(showtimeId: string | null) {
    if (!showtimeId) {
      setShowtime(null);
      setSelectedSeats([]);
      setPaymentDeadline(null);
      updateLocationUrl(city, selectedCinema, undefined);
      return;
    }
    const nextShowtime = availableShowtimes.find((item) => item.id === showtimeId);
    if (
      !nextShowtime
      || showtimeTimestamp(nextShowtime.showDate, nextShowtime.showTime) <= Date.now()
      || nextShowtime.id === showtime?.id
    ) return;
    setShowtime(nextShowtime);
    setSelectedSeats([]);
    setPaymentDeadline(null);
    setError("");
    updateLocationUrl(city, selectedCinema, nextShowtime.id);
  }

  function toggleSeat(seat: string) {
    setError("");
    if (!selectedSeats.includes(seat) && selectedSeats.length >= 6) {
      setError("Maksimal 6 kursi dapat dipilih dalam satu transaksi.");
      return;
    }
    setSelectedSeats((seats) => {
      if (seats.includes(seat)) return seats.filter((item) => item !== seat);
      return [...seats, seat];
    });
  }

  function continueToPayment() {
    if (!selectedSeats.length) {
      setError("Pilih setidaknya satu kursi sebelum melanjutkan.");
      return;
    }
    setError("");
    setPaymentDeadline((deadline) => deadline ?? Date.now() + 5 * 60 * 1000);
    setStep(3);
  }

  async function pay() {
    if (!showtime || !selectedSeats.length || submitting) return;
    if (paymentDeadline !== null && Date.now() >= paymentDeadline) {
      setError("Waktu pembayaran telah habis. Kembali ke pemilihan kursi untuk memulai lagi.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const bookingUser = getLocalUser();
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showtimeId: showtime.id, selectedSeats, paymentMethod }),
      });
      const result = (await response.json()) as BookingResponse;
      if (!response.ok || "error" in result) {
        if (response.status === 409) {
          await refreshShowtime(showtime.id);
          setSelectedSeats([]);
          setPaymentDeadline(null);
          setStep(1);
        } else if (response.status === 410) {
          setShowtime(null);
          setSelectedSeats([]);
          setPaymentDeadline(null);
          setStep(1);
        }
        throw new Error("error" in result ? result.error : "Pembayaran tidak dapat diproses.");
      }
      setTicket(result);
      setStep(3);
<<<<<<< HEAD
      try {
        rememberBooking(result.id, bookingUser);
      } catch {
        setError("Pembayaran berhasil, tetapi riwayat lokal gagal disimpan. Simpan tautan atau kode tiket ini.");
      }
      window.history.replaceState(null, "", `/booking?ticket=${encodeURIComponent(result.id)}`);
      await refreshShowtime();
=======
      window.history.replaceState(null, "", `/booking?ticket=${encodeURIComponent(result.bookingCode)}`);
      await refreshShowtime(showtime.id);
>>>>>>> origin/main
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Pembayaran tidak dapat diproses.");
    } finally {
      setSubmitting(false);
    }
  }

  function startOver() {
    scheduleRequestId.current += 1;
    setSelectedSeats([]);
    setTicket(null);
    setSelectedCinema(null);
    setShowtime(null);
    setAvailableShowtimes([]);
    setStep(1);
    setError("");
    setPaymentDeadline(null);
    updateLocationUrl(city, null);
  }

  const activeShowtime = ticket?.showtime ?? showtime;
  const loading = loadingShowtime || loadingTicket;

  return (
    <>
      <SiteHeader />
      <div className="booking-shell min-h-screen">
        <div className="booking-container">
          <BookingHeader currentStep={step} showtime={activeShowtime} movieTitle={movieTitle} />
          <main className="page-content">
            {loading && <div className="surface loading-card"><div>Memuat informasi pemesanan…<div className="seat-skeleton" /></div></div>}
            {!loading && !movieTitle && !ticket && (
              <section className="surface loading-card" role="alert">{error || "Film tidak dapat dimuat."}</section>
            )}
            {!loading && movieTitle && step === 1 && !ticket && (
              <>
                <p className="section-kicker">Langkah 1 dari 3</p>
                <h2 className="section-title">Pilih bioskop dan jadwal</h2>
                <p className="section-subtitle">Pilih kota, bioskop, lalu jam tayang sebelum memilih tempat duduk.</p>
                <BookingLocationSelection
                  key={`${city}:${selectedCinema ?? "none"}`}
                  city={city}
                  selectedCinema={selectedCinema}
                  movieTitle={movieTitle}
                  showtimes={availableShowtimes}
                  selectedShowtime={showtime}
                  loadingShowtimes={loadingSchedules}
                  error={showtime ? "" : error}
                  onChangeCity={selectCity}
                  onChangeCinema={selectCinema}
                  onSelectShowtime={selectShowtime}
                />
                {showtime && (
                  <SeatSelection
                    showtime={showtime}
                    selectedSeats={selectedSeats}
                    error={error}
                    onToggleSeat={toggleSeat}
                    onContinue={() => { setError(""); setStep(2); }}
                    loading={false}
                  />
                )}
              </>
            )}
            {!loading && showtime && step === 2 && !ticket && (
              <OrderSummary
                showtime={showtime}
                selectedSeats={selectedSeats}
                error={error}
                onBack={() => {
                  setError("");
                  setPaymentDeadline(null);
                  setStep(1);
                }}
                onContinue={continueToPayment}
              />
            )}
            {!loading && showtime && step === 3 && (
              <PaymentSection
                showtime={showtime}
                selectedSeats={selectedSeats}
                paymentMethod={paymentMethod}
                deadlineAt={paymentDeadline}
                ticket={ticket}
                error={error}
                submitting={submitting}
                onChangeMethod={setPaymentMethod}
                onPay={pay}
                onBack={() => { setError(""); setStep(2); }}
                onStartOver={startOver}
              />
            )}
          </main>
        </div>
      </div>
    </>
  );
}
