import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";

const geistSans = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pharmacy Management System",
  description: "Frontend for Pharmacy Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.className} antialiased bg-gray-50`}>
        <SidebarProvider>
          <AppSidebar />
          <main className="flex-1 p-6 w-full min-h-screen">
            {children}
          </main>
        </SidebarProvider>
      </body>
    </html>
  );
}