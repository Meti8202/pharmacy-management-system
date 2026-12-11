import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { PharmacyProvider } from "@/lib/store";
import Sidebar from "./components/Sidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pharmacy Management System",
  description: "Medicines, suppliers, purchasing and stock receiving modules",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f5f6f8] text-slate-900">
        <PharmacyProvider>
          <div className="flex min-h-screen flex-col md:flex-row">
            <Suspense
              fallback={
                <div className="hidden bg-slate-900 md:block md:w-72" />
              }
            >
              <Sidebar />
            </Suspense>
            <main className="min-w-0 flex-1">
              <div className="mx-auto w-full max-w-7xl px-5 py-7 md:px-9 md:py-10">
                {children}
              </div>
            </main>
          </div>
        </PharmacyProvider>
      </body>
    </html>
  );
}
