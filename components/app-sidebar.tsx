"use client"

import Link from "next/link"
import {
     Sidebar,
     SidebarContent,
     SidebarGroup,
     SidebarGroupContent,
     SidebarGroupLabel,
     SidebarMenu,
     SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
     LayoutDashboard,
     Pill,
     Package,
     CalendarClock,
     AlertTriangle,
     Users,
     FileText,
     Truck,
     ShoppingCart,
     BarChart3
} from "lucide-react"

const items = [
     { title: "Dashboard", url: "/", icon: LayoutDashboard },
     { title: "Medicines", url: "/medicines", icon: Pill },
     { title: "Inventory", url: "/inventory", icon: Package },
     { title: "Batches & Expiry", url: "/batches-expiry", icon: CalendarClock },
     { title: "Stock Alerts", url: "/alerts", icon: AlertTriangle },
     { title: "Suppliers", url: "/suppliers", icon: Users },
     { title: "Purchase Orders", url: "/purchase-orders", icon: FileText },
     { title: "Receiving", url: "/receiving", icon: Truck },
     { title: "Point of Sale", url: "/pos", icon: ShoppingCart },
     { title: "Reports", url: "/reports", icon: BarChart3 },
]

export function AppSidebar() {
     return (
          <Sidebar>
               <SidebarContent className="bg-cyan-950 text-background">
                    <SidebarGroup>
                         <SidebarGroupLabel className="text-lg font-bold text-background mb-2 px-2">
                              PharmaSys
                         </SidebarGroupLabel>
                         <SidebarGroupContent>
                              <SidebarMenu>
                                   {items.map((item) => (
                                        <SidebarMenuItem key={item.title}>
                                             <Link
                                                  href={item.url}
                                                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                                             >
                                                  <item.icon className="h-4 w-4" />
                                                  <span>{item.title}</span>
                                             </Link>
                                        </SidebarMenuItem>
                                   ))}
                              </SidebarMenu>
                         </SidebarGroupContent>
                    </SidebarGroup>
               </SidebarContent>
          </Sidebar>
     )
}