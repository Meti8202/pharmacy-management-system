"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type IconName =
  | "dashboard"
  | "pill"
  | "tag"
  | "building"
  | "file"
  | "box"
  | "undo";

const paths: Record<IconName, string[]> = {
  dashboard: [
    "M3 3h7v7H3z",
    "M14 3h7v7h-7z",
    "M14 14h7v7h-7z",
    "M3 14h7v7H3z",
  ],
  pill: ["M10.5 20.5l-7-7a5 5 0 017-7l7 7a5 5 0 01-7 7z", "M8.5 8.5l7 7"],
  tag: [
    "M12.6 2.6A2 2 0 0011.2 2H4a2 2 0 00-2 2v7.2a2 2 0 00.6 1.4l8.7 8.7a2.4 2.4 0 003.4 0l6.6-6.6a2.4 2.4 0 000-3.4z",
    "M7.5 7.5h.01",
  ],
  building: [
    "M4 22V4a2 2 0 012-2h12a2 2 0 012 2v18",
    "M9 22v-4h6v4",
    "M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01",
  ],
  file: [
    "M15 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V7z",
    "M14 2v4a2 2 0 002 2h4",
    "M8 13h8M8 17h8",
  ],
  box: [
    "M21 8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z",
    "M3.3 7l8.7 5 8.7-5",
    "M12 22V12",
  ],
  undo: ["M9 14L4 9l5-5", "M4 9h10.5a5.5 5.5 0 010 11H11"],
};

function Icon({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-[18px] w-[18px] shrink-0"
    >
      {paths[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

const links: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Dashboard", icon: "dashboard" },
  { href: "/medicines", label: "Medicines", icon: "pill" },
  { href: "/categories", label: "Categories", icon: "tag" },
  { href: "/suppliers", label: "Suppliers", icon: "building" },
  { href: "/purchases", label: "Purchase Orders", icon: "file" },
  { href: "/receiving", label: "Stock Receiving", icon: "box" },
  { href: "/returns", label: "Supplier Returns", icon: "undo" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-slate-800 bg-slate-900 md:sticky md:top-0 md:h-screen md:w-72 md:border-r md:border-b-0">
      <div className="flex items-center gap-3 px-5 py-5 md:px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-xl font-bold text-slate-900 shadow-lg shadow-emerald-900/40">
          +
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-white">Pharmacy MS</p>
          <p className="text-[11px] uppercase tracking-[0.14em] text-emerald-400/80">
            Procurement
          </p>
        </div>
      </div>

      <nav className="flex flex-wrap gap-1 px-3 pb-4 md:flex-col md:gap-0.5 md:px-4">
        {links.map((l) => {
          const active =
            l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                active
                  ? "bg-white/10 font-semibold text-white shadow-inner shadow-white/5"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
              }`}
            >
              {active && (
                <span className="absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-emerald-400" />
              )}
              <Icon name={l.icon} />
              {l.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden border-t border-white/5 px-6 py-5 md:block">
        <p className="text-[11px] leading-5 text-slate-500">
          Demo data is stored in this browser.
        </p>
      </div>
    </aside>
  );
}
