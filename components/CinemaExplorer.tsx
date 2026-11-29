"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import MovieDetailModal, { MovieModalData } from "@/components/MovieDetailModal";

export interface ExplorerCinema {
  id: string;
  slug: string;
  name: string;
  brand: string;
  city: string;
  address: string;
  studioTypes: string;
  totalStudios: number;
  operatingHours?: string;
  phone?: string | null;
  facilities?: string;
  mapUrl?: string | null;
}

export interface ExplorerShowtime {
  id: string;
  cinemaId: string | null;
  cinema: string;
  movieId: string | null;
  movieTitle: string;
  rating: string;
  studio: string;
  studioType: string;
  showDate: string;
  showTime: string;
  ticketPrice: number;
  totalSeats: number;
  bookedCount: number;
}

export interface ExplorerMovie {
  id: string;
  slug: string;
  title: string;
  genre: string;
  durationMin: number;
  rating: string;
  posterUrl: string;
  synopsis: string;
}

interface CinemaExplorerProps {
  cinemas: ExplorerCinema[];
  showtimes: ExplorerShowtime[];
  movies: ExplorerMovie[];
}

const PROVINCES = ["Semua", "DKI Jakarta", "Jawa Barat", "Banten"];

const AREA_BY_PROVINCE: Record<string, string[]> = {
  "Semua": [
    "Semua",
    "Jakarta Pusat",
    "Jakarta Selatan",
    "Jakarta Barat",
    "Jakarta Utara",
    "Jakarta Timur",
    "Bogor",
    "Depok",
    "Bekasi",
    "Tangerang",
  ],
  "DKI Jakarta": [
    "Semua",
    "Jakarta Pusat",
    "Jakarta Selatan",
    "Jakarta Barat",
    "Jakarta Utara",
    "Jakarta Timur",
  ],
  "Jawa Barat": ["Semua", "Bogor", "Depok", "Bekasi"],
  Banten: ["Semua", "Tangerang"],
};

const STUDIO_BRANDS = ["Semua", "XXI", "IMAX", "Premiere", "CGV"];

const FACILITY_OPTIONS = [
  { key: "Dolby Atmos", emoji: "🔊" },
  { key: "XXI Cafe", emoji: "☕" },
  { key: "Musholla", emoji: "🕌" },
  { key: "Wheelchair Access", emoji: "♿" },
];

const FAVORITES_KEY = "tixid_favorite_cinemas";

function inferAreaAndProvince(cinema: ExplorerCinema) {
  const text = `${cinema.name} ${cinema.address} ${cinema.city}`.toLowerCase();

  if (cinema.city === "Jakarta") {
    if (
      text.includes("pusat") ||
      text.includes("thamrin") ||
      text.includes("senayan") ||
      text.includes("sudirman")
    ) {
      return { province: "DKI Jakarta", area: "Jakarta Pusat" };
    }
    if (
      text.includes("selatan") ||
      text.includes("gandaria") ||
      text.includes("pondok indah") ||
      text.includes("kasablanka") ||
      text.includes("blok m")
    ) {
      return { province: "DKI Jakarta", area: "Jakarta Selatan" };
    }
    if (
      text.includes("barat") ||
      text.includes("central park") ||
      text.includes("puri") ||
      text.includes("taman anggrek")
    ) {
      return { province: "DKI Jakarta", area: "Jakarta Barat" };
    }
    if (
      text.includes("utara") ||
      text.includes("kelapa gading") ||
      text.includes("pik") ||
      text.includes("pluit")
    ) {
      return { province: "DKI Jakarta", area: "Jakarta Utara" };
    }
    if (text.includes("timur") || text.includes("cakung") || text.includes("bassura")) {
      return { province: "DKI Jakarta", area: "Jakarta Timur" };
    }
    return { province: "DKI Jakarta", area: "Jakarta Pusat" };
  }

  if (cinema.city === "Tangerang") {
    return { province: "Banten", area: "Tangerang" };
  }

  if (["Bogor", "Depok", "Bekasi"].includes(cinema.city)) {
    return { province: "Jawa Barat", area: cinema.city };
  }

  return { province: "DKI Jakarta", area: cinema.city };
}

function formatDateTab(dateStr: string) {
  const date = new Date(`${dateStr}T00:00:00`);
  const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return {
    dayName: days[date.getDay()],
    dayNum: String(date.getDate()),
    monthName: months[date.getMonth()],
  };
}

export default function CinemaExplorer({
  cinemas,
  showtimes,
  movies,
}: CinemaExplorerProps) {
  const [selectedProvince, setSelectedProvince] = useState("DKI Jakarta");
  const [selectedArea, setSelectedArea] = useState("Semua");
  const [search, setSearch] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("Semua");
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [activeCinemaSlug, setActiveCinemaSlug] = useState<string>("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [copiedShare, setCopiedShare] = useState(false);

  const availableDates = useMemo(
    () => Array.from(new Set(showtimes.map((s) => s.showDate))).sort(),
    [showtimes]
  );
  const [selectedDate, setSelectedDate] = useState(availableDates[0] || "");
  const [timeSlotFilter, setTimeSlotFilter] = useState<"ALL" | "SIANG" | "SORE" | "MALAM">("ALL");
  const [activeModalMovie, setActiveModalMovie] = useState<MovieModalData | null>(null);

  useEffect(() => {
    const syncFromHeader = () => {
      try {
        const headerLoc = localStorage.getItem("tixid_header_location") || "Jakarta";
        if (headerLoc === "Jakarta") {
          setSelectedProvince("DKI Jakarta");
          setSelectedArea("Semua");
        } else if (headerLoc === "All Jabodetabek") {
          setSelectedProvince("Semua Provinsi");
          setSelectedArea("Semua");
        } else if (["Bogor", "Depok", "Bekasi"].includes(headerLoc)) {
          setSelectedProvince("Jawa Barat");
          setSelectedArea(headerLoc);
        } else if (headerLoc === "Tangerang") {
          setSelectedProvince("Banten");
          setSelectedArea("Tangerang");
        } else {
          setSelectedProvince("Semua Provinsi");
          setSelectedArea("Semua");
        }
      } catch {
        // ignore
      }
    };

    syncFromHeader();
    window.addEventListener("tixid-location-change", syncFromHeader);
    return () => window.removeEventListener("tixid-location-change", syncFromHeader);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      if (saved) setFavorites(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  const toggleFavorite = (slug: string) => {
    setFavorites((prev) => {
      const updated = prev.includes(slug)
        ? prev.filter((item) => item !== slug)
        : [...prev, slug];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const toggleFacility = (facility: string) => {
    setSelectedFacilities((prev) =>
      prev.includes(facility) ? prev.filter((f) => f !== facility) : [...prev, facility]
    );
  };

  const filteredCinemas = useMemo(() => {
    return cinemas
      .filter((cinema) => {
        const { province, area } = inferAreaAndProvince(cinema);
        const matchProvince =
          selectedProvince === "Semua Provinsi" || province === selectedProvince;
        const matchArea = selectedArea === "Semua" || area === selectedArea;

        const matchSearch =
          cinema.name.toLowerCase().includes(search.toLowerCase()) ||
          cinema.address.toLowerCase().includes(search.toLowerCase()) ||
          cinema.city.toLowerCase().includes(search.toLowerCase());

        const matchBrand =
          selectedBrand === "Semua" ||
          cinema.brand.toLowerCase().includes(selectedBrand.toLowerCase()) ||
          cinema.studioTypes.toLowerCase().includes(selectedBrand.toLowerCase());

        const parsedFacilities: string[] = (() => {
          try {
            return JSON.parse(cinema.facilities || "[]");
          } catch {
            return [];
          }
        })();

        const matchFacilities = selectedFacilities.every(
          (fac) =>
            parsedFacilities.some((pf) => pf.toLowerCase().includes(fac.toLowerCase())) ||
            cinema.studioTypes.toLowerCase().includes(fac.toLowerCase())
        );

        return matchProvince && matchArea && matchSearch && matchBrand && matchFacilities;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [
    cinemas,
    selectedProvince,
    selectedArea,
    search,
    selectedBrand,
    selectedFacilities,
  ]);

  useEffect(() => {
    if (filteredCinemas.length === 0) {
      setActiveCinemaSlug("");
      return;
    }
    const stillExists = filteredCinemas.some((c) => c.slug === activeCinemaSlug);
    if (!stillExists) {
      setActiveCinemaSlug(filteredCinemas[0].slug);
    }
  }, [filteredCinemas, activeCinemaSlug]);

  const currentCinema = useMemo(
    () => filteredCinemas.find((c) => c.slug === activeCinemaSlug) || filteredCinemas[0],
    [filteredCinemas, activeCinemaSlug]
  );

  const currentFacilities = useMemo(() => {
    if (!currentCinema?.facilities) return [];
    try {
      return JSON.parse(currentCinema.facilities) as string[];
    } catch {
      return [];
    }
  }, [currentCinema]);

  const movieMap = useMemo(() => {
    const map: Record<string, ExplorerMovie> = {};
    for (const m of movies) {
      map[m.id] = m;
      map[m.title] = m;
    }
    return map;
  }, [movies]);

  const groupedMovies = useMemo(() => {
    if (!currentCinema) return [];

    const filteredSlots = showtimes.filter((s) => {
      const matchCinema =
        s.cinemaId === currentCinema.id || s.cinema === currentCinema.name;
      const matchDate = s.showDate === selectedDate;

      const hour = parseInt(s.showTime.split(":")[0] || "12", 10);
      const matchTime =
        timeSlotFilter === "ALL" ||
        (timeSlotFilter === "SIANG" && hour < 15) ||
        (timeSlotFilter === "SORE" && hour >= 15 && hour <= 18) ||
        (timeSlotFilter === "MALAM" && hour > 18);

      return matchCinema && matchDate && matchTime;
    });

    const groups: Record<
      string,
      { meta: ExplorerMovie | null; title: string; rating: string; slots: ExplorerShowtime[] }
    > = {};

    for (const slot of filteredSlots) {
      const key = slot.movieId || slot.movieTitle;
      if (!groups[key]) {
        groups[key] = {
          meta: (slot.movieId && movieMap[slot.movieId]) || movieMap[slot.movieTitle] || null,
          title: slot.movieTitle,
          rating: slot.rating,
          slots: [],
        };
      }
      groups[key].slots.push(slot);
    }

    return Object.values(groups).map((g) => ({
      ...g,
      slots: g.slots.sort((a, b) => a.showTime.localeCompare(b.showTime)),
    }));
  }, [currentCinema, showtimes, selectedDate, timeSlotFilter, movieMap]);

  const handleShareMaps = async () => {
    if (!currentCinema) return;
    const shareLink =
      currentCinema.mapUrl ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${currentCinema.name} ${currentCinema.address}`
      )}`;

    try {
      await navigator.clipboard.writeText(shareLink);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      window.open(shareLink, "_blank", "noopener,noreferrer");
    }
  };

  const areasForSelectedProvince =
  AREA_BY_PROVINCE[selectedProvince] ||
  AREA_BY_PROVINCE["Semua Provinsi"] ||
  ["Semua"];

  const isCurrentFav = currentCinema ? favorites.includes(currentCinema.slug) : false;
    const currentAreaLabel = currentCinema ? inferAreaAndProvince(currentCinema).area : "";

  return (
    <div className="space-y-5 text-slate-900">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#1a56db]">
              🗺️ Filter Wilayah • {filteredCinemas.length} lokasi tersedia
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
              Jelajahi Bioskop & Jadwal Tayang
            </h1>
          </div>

          <div className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
            {PROVINCES.map((prov) => {
              const active = selectedProvince === prov;
              return (
                <button
                  key={prov}
                  type="button"
                  onClick={() => {
                    setSelectedProvince(prov);
                    setSelectedArea("Semua");
                  }}
                  style={{ color: active ? "#ffffff" : "#1e293b" }}
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-all ${
                    active
                      ? "bg-[#0f1f3d] shadow-sm"
                      : "hover:bg-white/80"
                  }`}
                >
                  {prov}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <span className="text-xs font-bold text-slate-500 mr-1">Area:</span>
          {areasForSelectedProvince.map((area) => {
            const active = selectedArea === area;
            return (
              <button
                key={area}
                type="button"
                onClick={() => setSelectedArea(area)}
                style={{ color: active ? "#ffffff" : "#1e293b" }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? "bg-[#1a56db] shadow-sm"
                    : "border border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50/50"
                }`}
              >
                {area}
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Pilih Bioskop</h2>
              <p className="text-xs text-slate-500">
                Menampilkan {filteredCinemas.length} cabang
              </p>
            </div>

            <Link
              href="/showtimes"
              style={{ color: "#1a56db" }}
              className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-3.5 py-1.5 text-xs font-extrabold hover:bg-blue-100 transition-all"
            >
              <span>More</span>
              <span>→</span>
            </Link>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama mal atau bioskop..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-[#1a56db] focus:bg-white focus:outline-none"
          />

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Studio & Jaringan
            </label>
            <div className="flex flex-wrap gap-1.5">
              {STUDIO_BRANDS.map((brand) => {
                const active = selectedBrand === brand;
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => setSelectedBrand(brand)}
                    style={{ color: active ? "#ffffff" : "#1e293b" }}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                      active
                        ? "bg-[#1a56db]"
                        : "border border-slate-200 bg-slate-50 hover:bg-slate-100"
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Fasilitas
            </label>
            <div className="flex flex-wrap gap-1.5">
              {FACILITY_OPTIONS.map((fac) => {
                const active = selectedFacilities.includes(fac.key);
                return (
                  <button
                    key={fac.key}
                    type="button"
                    onClick={() => toggleFacility(fac.key)}
                    style={{ color: active ? "#1a56db" : "#1e293b" }}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold transition-all ${
                      active
                        ? "border-[#1a56db] bg-blue-50"
                        : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                    }`}
                  >
                    <span>{fac.emoji}</span>
                    <span>{fac.key}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {filteredCinemas.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                Tidak ada bioskop yang cocok dengan filter.
              </div>
            ) : (
              filteredCinemas.map((cinema) => {
                const isSelected = currentCinema?.slug === cinema.slug;
                const isFav = favorites.includes(cinema.slug);

                return (
                  <div
                    key={cinema.id}
                    onClick={() => setActiveCinemaSlug(cinema.slug)}
                    className={`cursor-pointer rounded-xl border p-3 transition-all ${
                      isSelected
                        ? "border-[#1a56db] bg-blue-50/70 ring-1 ring-[#1a56db]"
                        : "border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(cinema.slug);
                          }}
                          title={isFav ? "Hapus dari favorit" : "Tambah ke favorit"}
                          style={{ color: isFav ? "#ffffff" : "#94a3b8" }}
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs transition-colors ${
                            isFav
                              ? "border-rose-400 bg-rose-500"
                              : "border-slate-200 bg-slate-50 hover:border-rose-300"
                          }`}
                        >
                          {isFav ? "♥" : "♡"}
                        </button>

                        <div className="min-w-0">
                          <p className="truncate text-xs font-extrabold text-slate-900">
                            {cinema.name}
                          </p>
                          <p className="text-[11px] font-medium text-slate-500">
                            {cinema.city} • {cinema.totalStudios} Studio
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-extrabold text-slate-700">
                        {cinema.brand}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        <section className="lg:col-span-8 space-y-4">
          {currentCinema && (
            <>
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f1f3d] via-[#152c56] to-[#1a3a75] p-6 text-white shadow-lg">
                <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-amber-400/15 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-14 left-1/3 h-40 w-40 rounded-full bg-blue-400/15 blur-2xl" />

                <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-amber-400 px-2.5 py-0.5 text-xs font-extrabold text-slate-950 shadow-sm">
                        {currentCinema.brand}
                      </span>
                      <span className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-blue-100">
                        🎬 {currentCinema.totalStudios} Studio
                      </span>
                      <span className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-blue-100">
                        📍 {currentAreaLabel}
                      </span>
                    </div>

                    <h2 className="text-2xl font-extrabold tracking-tight text-white">
                      {currentCinema.name}
                    </h2>
                    <p className="max-w-2xl text-xs leading-relaxed text-blue-100/90">
                      {currentCinema.address}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleShareMaps}
                      style={{ color: "#ffffff" }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold backdrop-blur-sm hover:bg-white/20 transition-colors"
                    >
                      <span>🔗</span>
                      <span>{copiedShare ? "Link Maps Disalin!" : "Bagikan"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(currentCinema.slug)}
                      style={{ color: "#ffffff" }}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition-all ${
                        isCurrentFav
                          ? "border-rose-400 bg-rose-500 shadow-md shadow-rose-500/30"
                          : "border-white/25 bg-white/5 hover:bg-white/15"
                      }`}
                    >
                      <span>{isCurrentFav ? "♥" : "♡"}</span>
                      <span>Favorit</span>
                    </button>
                  </div>
                </div>

                {currentFacilities.length > 0 && (
                  <div className="relative mt-4 flex flex-wrap gap-2">
                    {currentFacilities.map((fac) => (
                      <span
                        key={fac}
                        className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/95 backdrop-blur-sm"
                      >
                        ✓ {fac}
                      </span>
                    ))}
                  </div>
                )}

                <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-xs">
                  <div className="flex flex-wrap items-center gap-4 text-blue-100">
                    <span>🕒 {currentCinema.operatingHours || "10:00 - 23:45 WIB"}</span>
                    {currentCinema.phone && <span>📞 {currentCinema.phone}</span>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/cinemas/${currentCinema.slug}/profile`}
                      style={{ color: "#ffffff" }}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold hover:bg-white/20 transition-colors"
                    >
                      <span>🏢</span>
                      <span>Profil Bioskop</span>
                    </Link>
                    {currentCinema.mapUrl && (
                      <a
                        href={currentCinema.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#0f172a" }}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-extrabold hover:bg-amber-300 transition-colors"
                      >
                        <span>Buka Google Maps</span>
                        <span>↗</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Pilih Tanggal Tayang
                </h3>

                <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
                  {availableDates.map((d, idx) => {
                    const { dayName, dayNum, monthName } = formatDateTab(d);
                    const active = d === selectedDate;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSelectedDate(d)}
                        style={{ color: active ? "#ffffff" : "#1e293b" }}
                        className={`rounded-xl border py-2.5 text-center transition-all ${
                          active
                            ? "border-[#1a56db] bg-[#1a56db] shadow-sm"
                            : "border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-white"
                        }`}
                      >
                        <div className="text-[11px] font-semibold opacity-80">
                          {idx === 0 ? "Hari Ini" : dayName}
                        </div>
                        <div className="text-base font-extrabold leading-tight">{dayNum}</div>
                        <div className="text-[11px] opacity-80">{monthName}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  {[
                    { label: "Semua", value: "ALL" as const },
                    { label: "Siang (<15:00)", value: "SIANG" as const },
                    { label: "Sore (15–18)", value: "SORE" as const },
                    { label: "Malam (>18:00)", value: "MALAM" as const },
                  ].map((slot) => {
                    const active = timeSlotFilter === slot.value;
                    return (
                      <button
                        key={slot.value}
                        type="button"
                        onClick={() => setTimeSlotFilter(slot.value)}
                        style={{ color: active ? "#ffffff" : "#1e293b" }}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                          active
                            ? "bg-[#0f1f3d]"
                            : "bg-slate-100 hover:bg-slate-200"
                        }`}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {groupedMovies.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                  Tidak ada jadwal tayang pada sesi jam ini. Coba pilih{" "}
                  <strong>Semua</strong>.
                </div>
              ) : (
                <div className="space-y-4">
                  {groupedMovies.map((group) => {
                    const poster = group.meta?.posterUrl || "/img/Resident_Evil.webp";
                    const genre = group.meta?.genre || "Feature Film";
                    const duration = group.meta?.durationMin || 115;
                    const synopsis =
                      group.meta?.synopsis || "Saksikan penayangannya di layar lebar.";
                    const ticketPrice = group.slots[0]?.ticketPrice || 50000;

                    const openModal = () =>
                      setActiveModalMovie({
                        id: group.meta?.id,
                        slug: group.meta?.slug,
                        title: group.title,
                        genre,
                        durationMin: duration,
                        rating: group.rating,
                        posterUrl: poster,
                        synopsis,
                      });

                    const currentAreaLabel = currentCinema
                    ? inferAreaAndProvince(currentCinema).area
                    : "";

                    return (
                      <div
                        key={group.title}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                      >
                        <div className="flex flex-col gap-5 sm:flex-row">
                          <button
                            type="button"
                            onClick={openModal}
                            className="h-44 w-32 shrink-0 overflow-hidden rounded-xl border border-slate-200 focus:outline-none"
                          >
                            <img
                              src={poster}
                              alt={group.title}
                              className="h-full w-full object-cover hover:scale-105 transition-transform"
                            />
                          </button>

                          <div className="flex-1 space-y-4">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <button
                                  type="button"
                                  onClick={openModal}
                                  style={{ color: "#0f172a" }}
                                  className="text-left text-lg font-extrabold hover:text-[#1a56db] transition-colors"
                                >
                                  {group.title}
                                </button>
                                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                                  <span className="rounded bg-amber-100 px-1.5 py-0.5 font-bold text-amber-800">
                                    ★ 9.0
                                  </span>
                                  <span className="rounded bg-rose-100 px-1.5 py-0.5 font-bold text-rose-700">
                                    {group.rating}
                                  </span>
                                  <span>
                                    {genre} • {duration} Menit
                                  </span>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={openModal}
                                style={{ color: "#1e293b" }}
                                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold hover:border-[#1a56db] hover:bg-blue-50 transition-colors"
                              >
                                Sinopsis & Ulasan
                              </button>
                            </div>

                            <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                              <span className="font-bold text-slate-800">
                                {group.slots[0]?.studioType === "IMAX"
                                  ? "IMAX 2D"
                                  : group.slots[0]?.studioType === "PREMIERE"
                                  ? "The Premiere"
                                  : "Regular 2D"}
                              </span>
                              <span className="font-extrabold text-rose-600">
                                Rp {ticketPrice.toLocaleString("id-ID")}{" "}
                                <span className="font-normal text-slate-500">/ tiket</span>
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                              {group.slots.map((slot) => {
                                const remaining = Math.max(
                                  0,
                                  slot.totalSeats - slot.bookedCount
                                );
                                const isSoldOut = remaining === 0;

                                if (isSoldOut) {
                                  return (
                                    <div
                                      key={slot.id}
                                      className="cursor-not-allowed rounded-xl border border-rose-200 bg-rose-50/80 px-3 py-2.5 text-center opacity-75"
                                    >
                                      <div className="text-sm font-extrabold text-slate-400 line-through">
                                        {slot.showTime}
                                      </div>
                                      <div className="mt-0.5 text-[10px] font-bold uppercase text-rose-600">
                                        Closed • Habis
                                      </div>
                                    </div>
                                  );
                                }

                                return (
                                  <Link
                                    key={slot.id}
                                    href={`/booking?showtimeId=${slot.id}`}
                                    className="group rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center transition-all hover:border-[#1a56db] hover:bg-blue-50/40"
                                  >
                                    <div className="text-sm font-extrabold text-slate-900 group-hover:text-[#1a56db]">
                                      {slot.showTime}
                                    </div>
                                    <div className="text-[11px] text-slate-500">
                                      {slot.studio}
                                    </div>
                                    <div className="mt-1 text-[10px] font-bold text-emerald-600">
                                      Sisa {remaining} kursi
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <MovieDetailModal
        movie={activeModalMovie}
        onClose={() => setActiveModalMovie(null)}
      />
    </div>
  );
}