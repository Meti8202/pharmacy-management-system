"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { FileText, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"

const PAGE_TITLES: Record<string, string> = {
     "/": "Dashboard",
     "/medicines": "Medicines",
     "/inventory": "Inventory",
     "/batches-expiry": "Batches & Expiry",
     "/alerts": "Stock Alerts",
     "/suppliers": "Suppliers",
     "/purchase-orders": "Purchase Orders",
     "/receiving": "Receiving",
     "/point-of-sale": "Point of Sale",
     "/reports": "Reports",
}

export function Topbar() {
     const pathname = usePathname()
     const title = PAGE_TITLES[pathname] || "Page"

     const [today, setToday] = useState("")

     useEffect(() => {
          setToday(
               new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
               })
          )
     }, [])

     return (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
               <div>
                    <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
                    <p className="text-sm text-muted-foreground mt-1 min-h-5">
                         {today}
                    </p>
               </div>
               <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                         <FileText className="mr-2 h-4 w-4" />
                         New purchase order
                    </Button>
                    <Button size="sm">
                         <ShoppingCart className="mr-2 h-4 w-4" />
                         Open POS
                    </Button>
               </div>
          </div>
     )
}