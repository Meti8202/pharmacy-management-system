"use client"

import { Suspense } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Pill, Package, AlertTriangle, XCircle, Clock, DollarSign,
  ShoppingCart, Users, Activity, ArrowRight,
} from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"

// mock data

const stats = [
  {
    title: "Total Medicines",
    value: "1,248",
    subtitle: "across 24 categories",
    icon: Pill,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Available Stock",
    value: "15,430",
    subtitle: "units in sellable batches",
    icon: Package,
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    title: "Low-Stock Items",
    value: "24",
    subtitle: "below minimum threshold",
    icon: AlertTriangle,
    color: "text-yellow-600",
    bg: "bg-yellow-50",
    action: "View alerts",
  },
  {
    title: "Expired Items",
    value: "3",
    subtitle: "blocked from sale",
    icon: XCircle,
    color: "text-red-600",
    bg: "bg-red-50",
  },
  {
    title: "Near Expiry",
    value: "18",
    subtitle: "within 90 days",
    icon: Clock,
    color: "text-orange-600",
    bg: "bg-orange-50",
    action: "Review batches",
  },
  {
    title: "Today's Sales",
    value: "ETB 12,450",
    subtitle: "42 transactions",
    icon: DollarSign,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Today's Purchases",
    value: "ETB 45,000",
    subtitle: "3 orders received",
    icon: ShoppingCart,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
  {
    title: "Active Suppliers",
    value: "32",
    subtitle: "12 with pending orders",
    icon: Users,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
]

const salesData = [
  { day: "Mon", sales: 4000 },
  { day: "Tue", sales: 3000 },
  { day: "Wed", sales: 5000 },
  { day: "Thu", sales: 2780 },
  { day: "Fri", sales: 1890 },
  { day: "Sat", sales: 2390 },
  { day: "Sun", sales: 3490 },
]

const lowStockData = [
  { name: "Amoxicillin 500mg", inStock: 12, minimum: 50, status: "Low" },
  { name: "Paracetamol 500mg", inStock: 0, minimum: 100, status: "Out" },
  { name: "Metformin 850mg", inStock: 5, minimum: 30, status: "Low" },
  { name: "Omeprazole 20mg", inStock: 8, minimum: 40, status: "Low" },
]

const expiringData = [
  { name: "Ibuprofen 400mg", batch: "B-2023-09", qty: 45, expiry: "Dec 15, 2026" },
  { name: "Cetirizine 10mg", batch: "B-2023-11", qty: 120, expiry: "Jan 05, 2027" },
  { name: "Azithromycin 250mg", batch: "B-2023-08", qty: 28, expiry: "Dec 20, 2026" },
]

const recentActivity = [
  { time: "10:45 AM", type: "Sale", reference: "RCP-1042", user: "Cashier A", amount: "ETB 450" },
  { time: "10:30 AM", type: "Received", reference: "PO-088", user: "Stockkeeper B", amount: "ETB 45,000" },
  { time: "09:15 AM", type: "Alert", reference: "ALR-241", user: "System", amount: "—" },
  { time: "09:00 AM", type: "Login", reference: "—", user: "Admin User", amount: "—" },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Welcome back. Here is your pharmacy overview for today.
      </p>

      {/* stat cards */}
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
              <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
              {stat.action && (
                <Button variant="link" size="sm" className="p-0 h-auto text-xs mt-2">
                  {stat.action}
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* sales chart & recent activity */}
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentActivity.map((activity, i) => (
                  <TableRow key={i}>
                    <TableCell className="text-xs whitespace-nowrap">{activity.time}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {activity.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{activity.reference}</TableCell>
                    <TableCell className="text-sm">{activity.user}</TableCell>
                    <TableCell className="text-right text-sm font-medium">{activity.amount}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* alert tables */}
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
                  <TableHead>In Stock</TableHead>
                  <TableHead>Minimum</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lowStockData.map((item) => (
                  <TableRow key={item.name}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.inStock}</TableCell>
                    <TableCell>{item.minimum}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={item.status === "Out" ? "destructive" : "secondary"}>
                        {item.status}
                      </Badge>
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
                  <TableHead>Batch</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead className="text-right">Expiry</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expiringData.map((item) => (
                  <TableRow key={item.name}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="font-mono text-xs">{item.batch}</TableCell>
                    <TableCell>{item.qty}</TableCell>
                    <TableCell className="text-right text-sm">{item.expiry}</TableCell>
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