
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { AlertTriangle, Clock, XCircle, Eye, ShoppingCart } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { medicines, batches } from "@/lib/mock-data"
import {
     getDaysUntilExpiry,
     getEffectiveBatchStatus,
     getAvailableBatches,
} from "@/lib/inventory-utils"

// Format date-only strings without shifting the displayed calendar day.
function formatDate(dateString: string): string {
     const [year, month, day] = dateString.split("-").map(Number)

     if (!year || !month || !day) {
          return "Invalid date"
     }

     const date = new Date(year, month - 1, day)

     // Reject dates that JavaScript would otherwise normalize.
     if (
          date.getFullYear() !== year ||
          date.getMonth() !== month - 1 ||
          date.getDate() !== day
     ) {
          return "Invalid date"
     }

     return date.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
     })
}

export default function StockAlertsPage() {
     const router = useRouter()
     const [activeTab, setActiveTab] = useState("low-stock")
     const [today, setToday] = useState<Date | null>(null)

     // Initialize the date on the client.
     useEffect(() => {
          setToday(new Date())
     }, [])

     if (!today) {
          return (
               <div className="flex items-center justify-center min-h-100">
                    <p className="text-muted-foreground">Loading alerts...</p>
               </div>
          )
     }

     // Calculate available stock using the shared inventory utility.
     const stockLevels = medicines.map(medicine => {
          const medicineBatches = batches[medicine.id] || []
          const availableBatches = getAvailableBatches(medicineBatches, today)

          const totalStock = availableBatches.reduce(
               (sum, batch) => sum + batch.quantity,
               0
          )

          let status: "out" | "low" | "ok"

          if (totalStock === 0) {
               status = "out"
          } else if (totalStock <= medicine.minimumStockLevel) {
               status = "low"
          } else {
               status = "ok"
          }

          return { ...medicine, totalStock, status }
     })

     // Build expiry alerts using the same status rules as the other inventory pages.
     const allBatches: Array<{
          medicineId: string
          medicineName: string
          batchNumber: string
          expiryDate: string
          quantity: number
          daysUntilExpiry: number | null
          status: "expired" | "near-expiry" | "ok"
     }> = []

     medicines.forEach(medicine => {
          const medicineBatches = batches[medicine.id] || []

          medicineBatches.forEach(batch => {
               // Empty batches do not need expiry alerts.
               if (batch.quantity <= 0) {
                    return
               }

               const batchStatus = getEffectiveBatchStatus(batch, today)
               const daysUntilExpiry = getDaysUntilExpiry(batch.expiryDate, today)

               let status: "expired" | "near-expiry" | "ok"

               if (batchStatus === "expired") {
                    status = "expired"
               } else if (batchStatus === "near-expiry") {
                    status = "near-expiry"
               } else {
                    status = "ok"
               }

               allBatches.push({
                    medicineId: medicine.id,
                    medicineName: `${medicine.brandName} ${medicine.strength}${medicine.strengthUnit}`,
                    batchNumber: batch.batchNumber,
                    expiryDate: batch.expiryDate,
                    quantity: batch.quantity,
                    daysUntilExpiry,
                    status,
               })
          })
     })

     const outOfStock = stockLevels.filter(m => m.status === "out")
     const lowStock = stockLevels.filter(m => m.status === "low")
     const expiredBatches = allBatches.filter(b => b.status === "expired")
     const nearExpiryBatches = allBatches.filter(b => b.status === "near-expiry")

     return (
          <div className="space-y-6">
               <p className="text-muted-foreground">
                    Monitor stock levels and expiry dates. Take action on items that need attention.
               </p>

               <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
                    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab("out-of-stock")}>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
                              <XCircle className="h-4 w-4 text-destructive" />
                         </CardHeader>
                         <CardContent>
                              <div className="text-2xl font-bold text-destructive">{outOfStock.length}</div>
                              <p className="text-xs text-muted-foreground">medicines</p>
                         </CardContent>
                    </Card>

                    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab("low-stock")}>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
                              <AlertTriangle className="h-4 w-4 text-warning" />
                         </CardHeader>
                         <CardContent>
                              <div className="text-2xl font-bold text-warning">{lowStock.length}</div>
                              <p className="text-xs text-muted-foreground">medicines</p>
                         </CardContent>
                    </Card>

                    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab("expired")}>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">Expired</CardTitle>
                              <XCircle className="h-4 w-4 text-destructive" />
                         </CardHeader>
                         <CardContent>
                              <div className="text-2xl font-bold text-destructive">{expiredBatches.length}</div>
                              <p className="text-xs text-muted-foreground">batches</p>
                         </CardContent>
                    </Card>

                    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab("near-expiry")}>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">Near Expiry</CardTitle>
                              <Clock className="h-4 w-4 text-warning" />
                         </CardHeader>
                         <CardContent>
                              <div className="text-2xl font-bold text-warning">{nearExpiryBatches.length}</div>
                              <p className="text-xs text-muted-foreground">within 60 days</p>
                         </CardContent>
                    </Card>
               </div>

               <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                    <TabsList className="grid w-full grid-cols-4">
                         <TabsTrigger value="low-stock">Low Stock ({lowStock.length})</TabsTrigger>
                         <TabsTrigger value="out-of-stock">Out of Stock ({outOfStock.length})</TabsTrigger>
                         <TabsTrigger value="near-expiry">Near Expiry ({nearExpiryBatches.length})</TabsTrigger>
                         <TabsTrigger value="expired">Expired ({expiredBatches.length})</TabsTrigger>
                    </TabsList>

                    <TabsContent value="low-stock" className="space-y-4">
                         <Card>
                              <CardHeader>
                                   <CardTitle>Low Stock Medicines</CardTitle>
                                   <CardDescription>
                                        These medicines are below their minimum stock level and need reordering.
                                   </CardDescription>
                              </CardHeader>
                              <CardContent>
                                   {lowStock.length === 0 ? (
                                        <p className="text-center py-8 text-muted-foreground">
                                             No low stock alerts. All medicines are above minimum levels.
                                        </p>
                                   ) : (
                                        <Table>
                                             <TableHeader>
                                                  <TableRow>
                                                       <TableHead>Medicine</TableHead>
                                                       <TableHead>Category</TableHead>
                                                       <TableHead className="text-right">Current Stock</TableHead>
                                                       <TableHead className="text-right">Minimum Level</TableHead>
                                                       <TableHead className="text-right">Shortage</TableHead>
                                                       <TableHead className="text-right">Actions</TableHead>
                                                  </TableRow>
                                             </TableHeader>
                                             <TableBody>
                                                  {lowStock.map(medicine => (
                                                       <TableRow key={medicine.id}>
                                                            <TableCell className="font-medium">
                                                                 {medicine.brandName} {medicine.strength}{medicine.strengthUnit}
                                                            </TableCell>
                                                            <TableCell>
                                                                 <Badge variant="outline">{medicine.category}</Badge>
                                                            </TableCell>
                                                            <TableCell className="text-right font-semibold text-warning">
                                                                 {medicine.totalStock}
                                                            </TableCell>
                                                            <TableCell className="text-right text-muted-foreground">
                                                                 {medicine.minimumStockLevel}
                                                            </TableCell>
                                                            <TableCell className="text-right text-destructive font-medium">
                                                                 -{medicine.minimumStockLevel - medicine.totalStock}
                                                            </TableCell>
                                                            <TableCell className="text-right">
                                                                 <div className="flex justify-end gap-2">
                                                                      <Button variant="ghost" size="sm" onClick={() => router.push(`/medicines/${medicine.id}`)}>
                                                                           <Eye className="h-4 w-4" />
                                                                      </Button>
                                                                      <Button variant="outline" size="sm" onClick={() => router.push("/purchase-orders")}>
                                                                           <ShoppingCart className="mr-1 h-3 w-3" />
                                                                           Reorder
                                                                      </Button>
                                                                 </div>
                                                            </TableCell>
                                                       </TableRow>
                                                  ))}
                                             </TableBody>
                                        </Table>
                                   )}
                              </CardContent>
                         </Card>
                    </TabsContent>

                    <TabsContent value="out-of-stock" className="space-y-4">
                         <Card>
                              <CardHeader>
                                   <CardTitle>Out of Stock Medicines</CardTitle>
                                   <CardDescription>
                                        These medicines have zero stock and are unavailable for sale.
                                   </CardDescription>
                              </CardHeader>
                              <CardContent>
                                   {outOfStock.length === 0 ? (
                                        <p className="text-center py-8 text-muted-foreground">
                                             All medicines are in stock.
                                        </p>
                                   ) : (
                                        <Table>
                                             <TableHeader>
                                                  <TableRow>
                                                       <TableHead>Medicine</TableHead>
                                                       <TableHead>Category</TableHead>
                                                       <TableHead>Manufacturer</TableHead>
                                                       <TableHead className="text-right">Minimum Level</TableHead>
                                                       <TableHead className="text-right">Actions</TableHead>
                                                  </TableRow>
                                             </TableHeader>
                                             <TableBody>
                                                  {outOfStock.map(medicine => (
                                                       <TableRow key={medicine.id}>
                                                            <TableCell className="font-medium">
                                                                 {medicine.brandName} {medicine.strength}{medicine.strengthUnit}
                                                            </TableCell>
                                                            <TableCell>
                                                                 <Badge variant="outline">{medicine.category}</Badge>
                                                            </TableCell>
                                                            <TableCell className="text-muted-foreground">
                                                                 {medicine.manufacturer}
                                                            </TableCell>
                                                            <TableCell className="text-right">
                                                                 {medicine.minimumStockLevel}
                                                            </TableCell>
                                                            <TableCell className="text-right">
                                                                 <div className="flex justify-end gap-2">
                                                                      <Button variant="ghost" size="sm" onClick={() => router.push(`/medicines/${medicine.id}`)}>
                                                                           <Eye className="h-4 w-4" />
                                                                      </Button>
                                                                      <Button variant="destructive" size="sm" onClick={() => router.push("/purchase-orders")}>
                                                                           <ShoppingCart className="mr-1 h-3 w-3" />
                                                                           Urgent Reorder
                                                                      </Button>
                                                                 </div>
                                                            </TableCell>
                                                       </TableRow>
                                                  ))}
                                             </TableBody>
                                        </Table>
                                   )}
                              </CardContent>
                         </Card>
                    </TabsContent>

                    <TabsContent value="near-expiry" className="space-y-4">
                         <Card>
                              <CardHeader>
                                   <CardTitle>Near Expiry Batches</CardTitle>
                                   <CardDescription>
                                        These batches will expire within 60 days. Review and consider returning to supplier or discounting.
                                   </CardDescription>
                              </CardHeader>
                              <CardContent>
                                   {nearExpiryBatches.length === 0 ? (
                                        <p className="text-center py-8 text-muted-foreground">
                                             No batches expiring within 60 days.
                                        </p>
                                   ) : (
                                        <Table>
                                             <TableHeader>
                                                  <TableRow>
                                                       <TableHead>Medicine</TableHead>
                                                       <TableHead>Batch Number</TableHead>
                                                       <TableHead>Expiry Date</TableHead>
                                                       <TableHead className="text-right">Days Left</TableHead>
                                                       <TableHead className="text-right">Quantity</TableHead>
                                                       <TableHead className="text-right">Actions</TableHead>
                                                  </TableRow>
                                             </TableHeader>
                                             <TableBody>
                                                  {[...nearExpiryBatches]
                                                       .sort((a, b) => (a.daysUntilExpiry ?? Infinity) - (b.daysUntilExpiry ?? Infinity))
                                                       .map(batch => (
                                                            <TableRow key={batch.batchNumber}>
                                                                 <TableCell className="font-medium">{batch.medicineName}</TableCell>
                                                                 <TableCell className="font-mono text-sm">{batch.batchNumber}</TableCell>
                                                                 <TableCell>{formatDate(batch.expiryDate)}</TableCell>
                                                                 <TableCell className="text-right">
                                                                      <Badge variant="warning">{batch.daysUntilExpiry} days</Badge>
                                                                 </TableCell>
                                                                 <TableCell className="text-right font-medium">{batch.quantity}</TableCell>
                                                                 <TableCell className="text-right">
                                                                      <Button variant="ghost" size="sm" onClick={() => router.push(`/medicines/${batch.medicineId}`)}>
                                                                           <Eye className="h-4 w-4" />
                                                                      </Button>
                                                                 </TableCell>
                                                            </TableRow>
                                                       ))}
                                             </TableBody>
                                        </Table>
                                   )}
                              </CardContent>
                         </Card>
                    </TabsContent>

                    <TabsContent value="expired" className="space-y-4">
                         <Card>
                              <CardHeader>
                                   <CardTitle>Expired Batches</CardTitle>
                                   <CardDescription>
                                        These batches have expired and are blocked from sale. Remove from inventory.
                                   </CardDescription>
                              </CardHeader>
                              <CardContent>
                                   {expiredBatches.length === 0 ? (
                                        <p className="text-center py-8 text-muted-foreground">
                                             No expired batches. All batches are within expiry dates.
                                        </p>
                                   ) : (
                                        <Table>
                                             <TableHeader>
                                                  <TableRow>
                                                       <TableHead>Medicine</TableHead>
                                                       <TableHead>Batch Number</TableHead>
                                                       <TableHead>Expired On</TableHead>
                                                       <TableHead className="text-right">Expiry Status</TableHead>
                                                       <TableHead className="text-right">Quantity</TableHead>
                                                       <TableHead className="text-right">Actions</TableHead>
                                                  </TableRow>
                                             </TableHeader>
                                             <TableBody>
                                                  {expiredBatches.map(batch => (
                                                       <TableRow key={batch.batchNumber} className="opacity-75">
                                                            <TableCell className="font-medium">{batch.medicineName}</TableCell>
                                                            <TableCell className="font-mono text-sm">{batch.batchNumber}</TableCell>
                                                            <TableCell>{formatDate(batch.expiryDate)}</TableCell>
                                                            <TableCell className="text-right">
                                                                 <Badge variant="destructive">
                                                                      {batch.daysUntilExpiry === null
                                                                           ? "Invalid date"
                                                                           : batch.daysUntilExpiry < 0
                                                                                ? `${Math.abs(batch.daysUntilExpiry)} days ago`
                                                                                : "Marked expired"}
                                                                 </Badge>
                                                            </TableCell>
                                                            <TableCell className="text-right font-medium text-destructive">
                                                                 {batch.quantity} (blocked)
                                                            </TableCell>
                                                            <TableCell className="text-right">
                                                                 <Button variant="ghost" size="sm" onClick={() => router.push(`/medicines/${batch.medicineId}`)}>
                                                                      <Eye className="h-4 w-4" />
                                                                 </Button>
                                                            </TableCell>
                                                       </TableRow>
                                                  ))}
                                             </TableBody>
                                        </Table>
                                   )}
                              </CardContent>
                         </Card>
                    </TabsContent>
               </Tabs>
          </div>
     )
}
