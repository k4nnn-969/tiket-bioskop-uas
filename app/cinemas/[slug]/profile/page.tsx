import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const dynamic = "force-dynamic";

interface CinemaProfilePageProps {
  params: Promise<{ slug: string }>;
}

const FACILITY_ICONS: Record<string, string> = {
  "Dolby Atmos": "🔊",
  IMAX: "🎬",
  "The Premiere": "🛋️",
  "XXI Cafe": "☕",
  Musholla: "🕌",
  "Wheelchair Access": "♿",
};

function getDetailedLocation(name: string, address: string, city: string) {
  const text = `${name} ${address} ${city}`.toLowerCase();
  if (city === "Jakarta") {
    if (
      text.includes("barat") ||
      text.includes("central park") ||
      text.includes("puri") ||
      text.includes("taman anggrek")
    ) {
      return "Jakarta Barat, DKI Jakarta";
    }
    if (
      text.includes("selatan") ||
      text.includes("gandaria") ||
      text.includes("pondok indah") ||
      text.includes("kasablanka") ||
      text.includes("blok m")
    ) {
      return "Jakarta Selatan, DKI Jakarta";
    }
    if (
      text.includes("pusat") ||
      text.includes("thamrin") ||
      text.includes("senayan") ||
      text.includes("sudirman")
    ) {
      return "Jakarta Pusat, DKI Jakarta";
    }
    if (
      text.includes("utara") ||
      text.includes("kelapa gading") ||
      text.includes("pik") ||
      text.includes("pluit")
    ) {
      return "Jakarta Utara, DKI Jakarta";
    }
    if (text.includes("timur") || text.includes("cakung") || text.includes("bassura")) {
      return "Jakarta Timur, DKI Jakarta";
    }
    return "Jakarta Pusat, DKI Jakarta";
  }
  if (city === "Tangerang") return "Tangerang, Banten";
  if (["Bogor", "Depok", "Bekasi"].includes(city)) return `${city}, Jawa Barat`;
  return city;
}

export default async function CinemaProfilePage({ params }: CinemaProfilePageProps) {
  const { slug } = await params;

  const cinema = await prisma.cinema.findUnique({
    where: { slug },
  });

  if (!cinema) {
    notFound();
  }

  const facilities: string[] = (() => {
    try {
      return JSON.parse(cinema.facilities || "[]");
    } catch {
      return [];
    }
  })();

  const studioList = cinema.studioTypes
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const detailedLocation = getDetailedLocation(
    cinema.name,
    cinema.address,
    cinema.city
  );

  const mapsLink =
    cinema.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${cinema.name} ${cinema.address}`
    )}`;

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 [color-scheme:light]">
      <SiteHeader />

      <main className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6 space-y-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Link href="/cinemas" className="hover:text-[#1a56db] transition-colors">
            ← Kembali ke Daftar Bioskop
          </Link>
          <span>/</span>
          <span className="text-slate-800">{cinema.name}</span>
        </div>

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f1f3d] via-[#152c56] to-[#1a3a75] p-7 sm:p-9 text-white shadow-lg">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-400/15 blur-2xl" />

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950">
                  {cinema.brand}
                </span>
                <span className="rounded-lg border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100">
                  📍 {detailedLocation}
                </span>
                <span className="rounded-lg border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100">
                  🎬 {cinema.totalStudios} Studio
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white">
                {cinema.name}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-blue-100/90">
                {cinema.address}
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row md:flex-col">
              <Link
                href="/cinemas"
                style={{ color: "#0f172a" }}
                className="rounded-xl bg-amber-400 px-5 py-2.5 text-center text-xs font-extrabold hover:bg-amber-300 transition-colors"
              >
                Lihat Jadwal Tayang
              </Link>
              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#ffffff" }}
                className="rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-center text-xs font-bold hover:bg-white/20 transition-colors"
              >
                Buka Google Maps ↗
              </a>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="md:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <h2 className="text-base font-extrabold text-slate-900">
              Informasi Operasional
            </h2>

            <div className="space-y-4 text-sm">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Wilayah & Lokasi
                </p>
                <p className="mt-1 font-bold text-slate-900">📍 {detailedLocation}</p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Jam Operasional
                </p>
                <p className="mt-1 font-bold text-slate-900">
                  🕒 {cinema.operatingHours || "10:00 - 23:45 WIB"}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Kontak Layanan
                </p>
                <p className="mt-1 font-bold text-slate-900">
                  📞 {cinema.phone || "(021) 1500-210"}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Tipe Studio Tersedia
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {studioList.map((st) => (
                    <span
                      key={st}
                      className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#1a56db]"
                    >
                      {st}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Fasilitas & Kenyamanan
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Fasilitas publik dan audio-visual yang tersedia di cabang ini.
              </p>
            </div>

            {facilities.length === 0 ? (
              <p className="text-sm text-slate-500">
                Fasilitas standar bioskop tersedia di lokasi ini.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {facilities.map((fac) => (
                  <div
                    key={fac}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg">
                      {FACILITY_ICONS[fac] || "✨"}
                    </span>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">{fac}</p>
                      <p className="text-[11px] text-slate-500">Tersedia di lokasi</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-xs leading-relaxed text-slate-700">
              <strong className="text-[#1a56db]">Catatan Pengunjung:</strong> Pintu studio
              dibuka 15 menit sebelum jam tayang dimulai. Gunakan e-ticket pada aplikasi
              untuk pemindaian langsung di pintu masuk studio.
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}