"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard", icon: "▦" },
  { href: "/medicines", label: "Medicines", icon: "💊" },
  { href: "/categories", label: "Categories", icon: "🗂" },
  { href: "/suppliers", label: "Suppliers", icon: "🏢" },
  { href: "/purchases", label: "Purchase Orders", icon: "📄" },
  { href: "/receiving", label: "Stock Receiving", icon: "📦" },
  { href: "/returns", label: "Supplier Returns", icon: "↩" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 border-b border-slate-200 bg-white md:w-64 md:border-r md:border-b-0">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-lg font-bold text-white">
          +
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">Pharmacy MS</p>
          <p className="text-xs text-slate-500">Procurement module</p>
        </div>
      </div>
      <nav className="flex flex-wrap gap-1 px-3 pb-4 md:flex-col">
        {links.map((l) => {
          const active =
            l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-emerald-50 font-semibold text-emerald-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span className="w-4 text-center">{l.icon}</span>
              {l.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
