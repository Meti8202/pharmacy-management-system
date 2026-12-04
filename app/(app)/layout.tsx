// app/(app)/layout.tsx
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Topbar } from "@/components/topbar"
import { Suspense } from "react"

export default function AppLayout({
     children,
}: {
     children: React.ReactNode
}) {
     return (
          <SidebarProvider>
               <AppSidebar />
               <main className="flex-1 w-full min-h-screen p-6 bg-gray-50">
                    <Suspense fallback={<div className="h-10 w-full bg-muted/50 animate-pulse rounded-md mb-6" />}>
                         <Topbar />
                    </Suspense>
                    {children}
               </main>
          </SidebarProvider>
     )
}