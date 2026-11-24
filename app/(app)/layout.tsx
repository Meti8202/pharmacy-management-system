import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Topbar } from "@/components/topbar"

export default function AppLayout({
     children,
}: {
     children: React.ReactNode
}) {
     return (
          <SidebarProvider>
               <AppSidebar />
               <main className="flex-1 w-full min-h-screen p-6 bg-gray-50">
                    <Topbar />
                    {children}
               </main>
          </SidebarProvider>
     )
}