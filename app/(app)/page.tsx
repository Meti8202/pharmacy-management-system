"use client"

import { Suspense } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Pill, Package, AlertTriangle, XCircle, Clock, DollarSign,
  ShoppingCart, Users, ArrowRight,
} from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"

const stats = [
  { title: "Total Medicines", value: "1,248", subtitle: "across 24 categories", icon: Pill },
  { title: "Available Stock", value: "86,420", subtitle: "units in sellable batches", icon: Package },
  { title: "Low-stock medicines", value: "37", subtitle: "below minimum threshold", icon: AlertTriangle, action: "View alerts" },
  { title: "Expired medicines", value: "6", subtitle: "blocked from sale", icon: XCircle },
  { title: "Near-expiry (60 days)", value: "19", subtitle: "requires review", icon: Clock, action: "Review batches" },
  { title: "Today's sales", value: "ETB 48,250", subtitle: "64 transactions", icon: DollarSign },
  { title: "Today's purchases", value: "ETB 120,900", subtitle: "2 deliveries received", icon: ShoppingCart },
]

const salesData = [
  { day: "Wed", sales: 42 }, { day: "Thu", sales: 38 }, { day: "Fri", sales: 55 },
  { day: "Sat", sales: 28 }, { day: "Sun", sales: 19 }, { day: "Mon", sales: 64 }, { day: "Tue", sales: 48 },
]

const lowStockData = [
  { name: "Amoxicillin 500mg Capsule", inStock: 42, minimum: 100, status: "Low" },
  { name: "Paracetamol 500mg Tablet", inStock: 120, minimum: 400, status: "Low" },
  { name: "Insulin Glargine 100IU/mL", inStock: 0, minimum: 20, status: "Out of stock" },
  { name: "Salbutamol Inhaler 100mcg", inStock: 9, minimum: 25, status: "Low" },
]

const expiringData = [
  { name: "Ibuprofen 400mg Tablet", batch: "IB-2411", qty: 180, expiry: "Dec 02, 2026" },
  { name: "Cetirizine 10mg Tablet", batch: "CT-2408", qty: 96, expiry: "Dec 28, 2026" },
  { name: "Omeprazole 20mg Capsule", batch: "OM-2409", qty: 240, expiry: "Jan 10, 2027" },
  { name: "Metformin 500mg Tablet", batch: "MF-2410", qty: 310, expiry: "Jan 21, 2027" },
]

const recentActivity = [
  { time: "08:12", type: "Sale", reference: "RCPT-004812", user: "Pharmacist", amount: "ETB 640.00" },
  { time: "08:05", type: "Stock received", reference: "PO-00231", user: "Stockkeeper", amount: "ETB 82,400.00" },
  { time: "07:48", type: "Adjustment", reference: "ADJ-00057 (damaged)", user: "Admin", amount: "-4 units" },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* stat cards */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-muted">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <div className="bg-muted p-2 rounded-md">
                <stat.icon className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
              {stat.action && (
                <Button variant="link" size="sm" className="p-0 h-auto text-xs text-primary mt-2 hover:text-primary/80">
                  {stat.action} <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* chart & activity */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 border-muted">
          <CardHeader>
            <CardTitle>Sales, last 7 days</CardTitle>
            <CardDescription>ETB thousands</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <Suspense fallback={<div className="h-[250px] w-full flex items-center justify-center text-muted-foreground">Loading...</div>}>
              <ChartContainer config={{ sales: { label: "Sales", color: "var(--primary)" } }} className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="sales" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </Suspense>
          </CardContent>
        </Card>

        <Card className="col-span-3 border-muted">
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-muted">
                  <TableHead className="text-muted-foreground">TIME</TableHead>
                  <TableHead className="text-muted-foreground">TYPE</TableHead>
                  <TableHead className="text-muted-foreground">REFERENCE</TableHead>
                  <TableHead className="text-muted-foreground">USER</TableHead>
                  <TableHead className="text-right text-muted-foreground">AMOUNT</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentActivity.map((activity, i) => (
                  <TableRow key={i} className="border-muted">
                    <TableCell className="text-xs font-mono">{activity.time}</TableCell>
                    <TableCell className="text-sm">{activity.type}</TableCell>
                    <TableCell className="text-sm font-mono text-muted-foreground">{activity.reference}</TableCell>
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
        <Card className="border-muted">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-primary" />
                Low-stock medicines
              </CardTitle>
              <CardDescription>Items that need reordering</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-primary">View all</Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-muted">
                  <TableHead className="text-muted-foreground">MEDICINE</TableHead>
                  <TableHead className="text-muted-foreground">IN STOCK</TableHead>
                  <TableHead className="text-muted-foreground">MINIMUM</TableHead>
                  <TableHead className="text-right text-muted-foreground">STATUS</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lowStockData.map((item) => (
                  <TableRow key={item.name} className="border-muted">
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.inStock}</TableCell>
                    <TableCell>{item.minimum}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={item.status === "Out of stock" ? "destructive" : "secondary"} className="font-normal">
                        {item.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border-muted">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                Expiring soon
              </CardTitle>
              <CardDescription>Items expiring within 60 days</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-primary">View all</Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-muted">
                  <TableHead className="text-muted-foreground">MEDICINE</TableHead>
                  <TableHead className="text-muted-foreground">BATCH</TableHead>
                  <TableHead className="text-muted-foreground">QTY</TableHead>
                  <TableHead className="text-right text-muted-foreground">EXPIRY</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expiringData.map((item) => (
                  <TableRow key={item.name} className="border-muted">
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