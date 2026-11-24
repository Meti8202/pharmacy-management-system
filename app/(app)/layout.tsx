import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";

export default function AppLayout({
     children,
}: {
     children: React.ReactNode;
}) {
     return (
          <SidebarProvider>
               <AppSidebar />
               <main className="flex-1 w-full min-h-screen p-6 bg-gray-50">
                    {children}
               </main>
          </SidebarProvider>
     );
}