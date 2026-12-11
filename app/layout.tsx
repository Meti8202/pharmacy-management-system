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
      <body className="min-h-full bg-slate-50 text-slate-900">
        <PharmacyProvider>
          <div className="flex min-h-screen flex-col md:flex-row">
            <Suspense fallback={<div className="md:w-64" />}>
              <Sidebar />
            </Suspense>
            <main className="flex-1 p-6 md:p-8">{children}</main>
          </div>
        </PharmacyProvider>
      </body>
    </html>
  );
}
