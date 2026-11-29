"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  getLocalUser,
  logoutLocalUser,
  type LocalUserSummary,
} from "@/lib/local-auth";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Movies", href: "/movies" },
  { label: "Showtimes", href: "/showtimes" },
  { label: "Cinemas", href: "/cinemas" },
  { label: "Promotions", href: "/promotions" },
  { label: "Coming Soon", href: "/coming-soon" },
];

const HEADER_LOCATIONS = [
  { label: "Jakarta", province: "DKI Jakarta" },
  { label: "All Jabodetabek", province: "Semua Provinsi" },
  { label: "Bogor", province: "Jawa Barat" },
  { label: "Depok", province: "Jawa Barat" },
  { label: "Bekasi", province: "Jawa Barat" },
  { label: "Tangerang", province: "Banten" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [selectedLoc, setSelectedLoc] = useState("Jakarta");
  const [openLocMenu, setOpenLocMenu] = useState(false);
  const [currentUser, setCurrentUser] = useState<LocalUserSummary | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("tixid_header_location");
      if (saved) {
        queueMicrotask(() => setSelectedLoc(saved));
      } else {
        localStorage.setItem("tixid_header_location", "Jakarta");
      }
    } catch {
      // ignore
    }

    const syncAuth = () => {
      try {
        setCurrentUser(getLocalUser());
      } catch {
        setCurrentUser(null);
      }
    };

    queueMicrotask(syncAuth);
    window.addEventListener("tix-auth-change", syncAuth);
    return () => window.removeEventListener("tix-auth-change", syncAuth);
  }, []);

  const handleLogout = () => {
    logoutLocalUser();
  };

  const handleSelectLocation = (locLabel: string, province: string) => {
    setSelectedLoc(locLabel);
    setOpenLocMenu(false);
    try {
      localStorage.setItem("tixid_header_location", locLabel);
      localStorage.setItem("tixid_header_province", province);
      window.dispatchEvent(
        new CustomEvent("tixid-location-change", {
          detail: { location: locLabel, province },
        })
      );
    } catch {
      // ignore
    }
  };

  return (
    <header
      className={`${jakarta.className} sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur [color-scheme:light]`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          {/* Logo TIX ID persis gaya navy & petir emas */}
          <Link
            href="/"
            className="inline-flex items-center select-none"
            style={{
              fontWeight: 800,
              fontSize: "1.6rem",
              letterSpacing: "-0.03em",
              color: "#0b1d3a",
              lineHeight: 1,
            }}
          >
            <span>TIX</span>
            <svg
              viewBox="0 0 24 24"
              className="mx-0.5 h-6 w-5 shrink-0"
              style={{ fill: "#f5a623" }}
              aria-hidden="true"
            >
              <path d="M13.5 1.5L4.5 14h6.2l-1.2 8.5L19.5 10h-6.2l.2-8.5z" />
            </svg>
            <span>ID</span>
          </Link>

          {/* Menu Navigasi */}
          <nav className="hidden lg:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  style={{
                    color: isActive ? "#1a56db" : "#475569",
                    fontWeight: 700,
                  }}
                  className="text-[14px] tracking-tight transition-colors hover:text-[#1a56db]"
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Kanan: Lokasi & Sign In */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenLocMenu((prev) => !prev)}
              style={{ color: "#0f172a", fontWeight: 700 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs hover:border-blue-300 hover:bg-blue-50/60 transition-colors"
            >
              <span className="text-[#1a56db]">📍</span>
              <span>{selectedLoc}</span>
              <span className="text-[10px] text-slate-400">▼</span>
            </button>

            {openLocMenu && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl z-50">
                {HEADER_LOCATIONS.map((loc) => (
                  <button
                    key={loc.label}
                    type="button"
                    onClick={() => handleSelectLocation(loc.label, loc.province)}
                    style={{
                      color: selectedLoc === loc.label ? "#1a56db" : "#334155",
                      fontWeight: selectedLoc === loc.label ? 700 : 600,
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                      selectedLoc === loc.label
                        ? "bg-blue-50"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <span>{loc.label}</span>
                    {selectedLoc === loc.label && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {currentUser ? (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                title={currentUser.email}
                className="max-w-32 truncate rounded-xl border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-[#1a56db]"
              >
                {currentUser.name}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:border-red-300 hover:text-red-600"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              style={{ color: "#0f172a", fontWeight: 700 }}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs hover:border-[#1a56db] hover:text-[#1a56db] transition-colors"
            >
              Sign In / Register
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default SiteHeader;