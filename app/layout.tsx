import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Providers } from './providers'

const geistSans = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pharmacy Management System",
  description: "Prime Digital Solution PLC — pharmacy inventory, purchasing and POS",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.className} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}