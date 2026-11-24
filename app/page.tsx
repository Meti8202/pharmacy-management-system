"use client"

import { Suspense } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Pill, Package, AlertTriangle, XCircle, Clock, DollarSign,
  ShoppingCart, Users, Activity
} from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"


const stats = [
  { title: "Total Medicines", value: "1,245", icon: Pill, color: "text-blue-600", bg: "bg-blue-50" },
  { title: "Available Stock", value: "15,430", icon: Package, color: "text-green-600", bg: "bg-green-50" },
  { title: "Low-Stock Items", value: "24", icon: AlertTriangle, color: "text-yellow-600", bg: "bg-yellow-50" },
  { title: "Expired Items", value: "3", icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
  { title: "Near Expiry", value: "18", icon: Clock, color: "text-orange-600", bg: "bg-orange-50" },
  { title: "Today's Sales", value: "ETB 12,450", icon: DollarSign, color: "text-emerald-600", bg: "bg-emerald-50" },
  { title: "Today's Purchases", value: "ETB 45,000", icon: ShoppingCart, color: "text-indigo-600", bg: "bg-indigo-50" },
  { title: "Active Suppliers", value: "32", icon: Users, color: "text-purple-600", bg: "bg-purple-50" },
]

const salesData = [
  { day: "Mon", sales: 4000 }, { day: "Tue", sales: 3000 }, { day: "Wed", sales: 5000 },
  { day: "Thu", sales: 2780 }, { day: "Fri", sales: 1890 }, { day: "Sat", sales: 2390 }, { day: "Sun", sales: 3490 },
]

const lowStockData = [
  { name: "Amoxicillin 500mg", category: "Antibiotics", stock: 12, status: "Low" },
  { name: "Paracetamol 500mg", category: "Analgesics", stock: 0, status: "Out" },
  { name: "Metformin 850mg", category: "Antidiabetics", stock: 5, status: "Low" },
  { name: "Omeprazole 20mg", category: "Antacids", stock: 8, status: "Low" },
]

const expiringData = [
  { name: "Ibuprofen 400mg", batch: "B-2023-09", expiry: "Dec 15, 2026", daysLeft: 20 },
  { name: "Cetirizine 10mg", batch: "B-2023-11", expiry: "Jan 05, 2027", daysLeft: 41 },
  { name: "Azithromycin 250mg", batch: "B-2023-08", expiry: "Dec 20, 2026", daysLeft: 25 },
]

const recentActivity = [
  { time: "10:45 AM", action: "Sale completed", details: "Receipt #1042 - ETB 450", type: "sale" },
  { time: "10:30 AM", action: "Stock received", details: "PO #88 from PharmaCorp", type: "receive" },
  { time: "09:15 AM", action: "Low stock alert", details: "Paracetamol 500mg is out of stock", type: "alert" },
  { time: "09:00 AM", action: "User login", details: "Admin User logged in", type: "system" },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back. Here is your pharmacy overview for today.</p>
      </div>

      {/*Stat Cards */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`${stat.bg} p-2 rounded-md`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/*Sales Chart & Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Sales Overview</CardTitle>
            <CardDescription>Total sales for the last 7 days</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <Suspense fallback={<div className="h-[250px] w-full flex items-center justify-center text-muted-foreground">Loading chart...</div>}>
              <ChartContainer config={{ sales: { label: "Sales", color: "hsl(var(--primary))" } }} className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="day" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `ETB ${value}`} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </Suspense>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest system events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted shrink-0">
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 space-y-1 min-w-0">
                    <p className="text-sm font-medium leading-none truncate">{activity.action}</p>
                    <p className="text-sm text-muted-foreground truncate">{activity.details}</p>
                  </div>
                  <p className="text-xs text-muted-foreground whitespace-nowrap shrink-0">{activity.time}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/*Alert Tables */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              Low-Stock Medicines
            </CardTitle>
            <CardDescription>Items that need reordering</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Medicine</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lowStockData.map((item) => (
                  <TableRow key={item.name}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.stock}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={item.status === "Out" ? "destructive" : "secondary"}>{item.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-600" />
              Expiring Soon
            </CardTitle>
            <CardDescription>Items expiring within 90 days</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Medicine</TableHead>
                  <TableHead>Expiry Date</TableHead>
                  <TableHead className="text-right">Days Left</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expiringData.map((item) => (
                  <TableRow key={item.name}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.expiry}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={item.daysLeft <= 30 ? "destructive" : "outline"}>{item.daysLeft} days</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}