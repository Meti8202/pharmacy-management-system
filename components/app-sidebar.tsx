"use client"

import Link from "next/link"
import {
     Sidebar,
     SidebarContent,
     SidebarFooter,
     SidebarGroup,
     SidebarGroupContent,
     SidebarGroupLabel,
     SidebarMenu,
     SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
     DropdownMenu,
     DropdownMenuContent,
     DropdownMenuItem,
     DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
     LayoutDashboard, Pill, Package, CalendarClock, AlertTriangle,
     Users, FileText, Truck, ShoppingCart, BarChart3, LogOut, Settings, ChevronUp,
} from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

const items = [
     { title: "Dashboard", url: "/", icon: LayoutDashboard },
     { title: "Medicines", url: "/medicines", icon: Pill },
     { title: "Inventory", url: "/inventory", icon: Package },
     { title: "Batches & Expiry", url: "/batches-expiry", icon: CalendarClock },
     { title: "Stock Alerts", url: "/alerts", icon: AlertTriangle },
     { title: "Suppliers", url: "/suppliers", icon: Users },
     { title: "Purchase Orders", url: "/purchase-orders", icon: FileText },
     { title: "Receiving", url: "/receiving", icon: Truck },
     { title: "Point of Sale", url: "/point-of-sale", icon: ShoppingCart },
     { title: "Reports", url: "/reports", icon: BarChart3 },
]

export function AppSidebar() {
     return (
          <Sidebar className="border-r-0">
               <SidebarContent>
                    <SidebarGroup>
                         <SidebarGroupLabel className="text-lg font-bold text-sidebar-primary-foreground mb-2 px-2">
                              PharmaSys
                         </SidebarGroupLabel>
                         <SidebarGroupContent>
                              <SidebarMenu>
                                   {items.map((item) => (
                                        <SidebarMenuItem key={item.title}>
                                             <Link
                                                  href={item.url}
                                                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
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

               <SidebarFooter>
                    <div className="flex items-center gap-3 p-2 border-t border-sidebar-border">
                         <Avatar className="h-9 w-9">
                              <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-sm">
                                   AU
                              </AvatarFallback>
                         </Avatar>
                         <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-sidebar-foreground truncate">Admin User</p>
                              <Badge variant="secondary" className="text-xs mt-0.5 bg-sidebar-accent text-sidebar-accent-foreground border-0">
                                   Admin
                              </Badge>
                         </div>
                         <DropdownMenu>
                              <DropdownMenuTrigger className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-sidebar-accent text-sidebar-foreground outline-none">
                                   <ChevronUp className="h-4 w-4" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent side="top" align="end" className="w-48">
                                   <DropdownMenuItem><Settings className="mr-2 h-4 w-4" /> Settings</DropdownMenuItem>
                                   <DropdownMenuItem><LogOut className="mr-2 h-4 w-4" /> Log out</DropdownMenuItem>
                              </DropdownMenuContent>
                         </DropdownMenu>
                    </div>
               </SidebarFooter>
          </Sidebar>
     )
}