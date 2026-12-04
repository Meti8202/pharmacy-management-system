"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarClock, AlertTriangle, XCircle, CheckCircle2, Eye } from "lucide-react"
import { medicines, batches } from "@/lib/mock-data"

function getDaysUntilExpiry(expiryDate: string, today: Date): number {
     const expiry = new Date(expiryDate)
     const diffTime = expiry.getTime() - today.getTime()
     return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

export default function BatchesExpiryPage() {
     const router = useRouter()
     const [today, setToday] = useState<Date | null>(null)
     const [activeTab, setActiveTab] = useState("all")

     useEffect(() => {
          setToday(new Date())
     }, [])

     if (!today) {
          return (
               <div className="flex items-center justify-center min-h-100">
                    <p className="text-muted-foreground">Loading batches...</p>
               </div>
          )
     }

     const allBatches = medicines.flatMap(medicine => {
          const medicineBatches = batches[medicine.id] || []
          return medicineBatches.map(batch => {
               const daysUntilExpiry = getDaysUntilExpiry(batch.expiryDate, today)
               let status: "sellable" | "near-expiry" | "expired"

               if (daysUntilExpiry < 0 || batch.status === "expired") {
                    status = "expired"
               } else if (daysUntilExpiry <= 60) {
                    status = "near-expiry"
               } else {
                    status = "sellable"
               }

               return {
                    ...batch,
                    medicineId: medicine.id,
                    medicineName: `${medicine.brandName} ${medicine.strength}${medicine.strengthUnit}`,
                    daysUntilExpiry,
                    status,
               }
          })
     })

     const sellableBatches = allBatches.filter(b => b.status === "sellable")
     const nearExpiryBatches = allBatches.filter(b => b.status === "near-expiry")
     const expiredBatches = allBatches.filter(b => b.status === "expired")

     return (
          <div className="space-y-6">
               <p className="text-muted-foreground">
                    Every batch carries its own lot number, quantity and expiry date.
               </p>

               {/* Stats Cards */}
               <div className="grid gap-4 grid-cols-2 md:grid-cols-3">
                    <Card>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">Sellable batches</CardTitle>
                              <CheckCircle2 className="h-4 w-4 text-success" />
                         </CardHeader>
                         <CardContent>
                              <div className="text-2xl font-bold text-success">{sellableBatches.length}</div>
                         </CardContent>
                    </Card>

                    <Card>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">Expiring within 60 days</CardTitle>
                              <AlertTriangle className="h-4 w-4 text-warning" />
                         </CardHeader>
                         <CardContent>
                              <div className="text-2xl font-bold text-warning">{nearExpiryBatches.length}</div>
                         </CardContent>
                    </Card>

                    <Card>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">Expired, blocked from sale</CardTitle>
                              <XCircle className="h-4 w-4 text-destructive" />
                         </CardHeader>
                         <CardContent>
                              <div className="text-2xl font-bold text-destructive">{expiredBatches.length}</div>
                         </CardContent>
                    </Card>
               </div>

               {/* Tabs */}
               <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                    <TabsList className="grid w-full grid-cols-3">
                         <TabsTrigger value="all">All Batches ({allBatches.length})</TabsTrigger>
                         <TabsTrigger value="near-expiry">Near Expiry ({nearExpiryBatches.length})</TabsTrigger>
                         <TabsTrigger value="expired">Expired ({expiredBatches.length})</TabsTrigger>
                    </TabsList>

                    <TabsContent value="all" className="space-y-4">
                         <Card>
                              <CardHeader>
                                   <CardTitle>All Batches</CardTitle>
                                   <CardDescription>Sorted by expiry date (FEFO - First Expiry First Out)</CardDescription>
                              </CardHeader>
                              <CardContent>
                                   <div className="rounded-md border">
                                        <Table>
                                             <TableHeader>
                                                  <TableRow className="bg-muted/50">
                                                       <TableHead className="font-semibold">Medicine</TableHead>
                                                       <TableHead className="font-semibold">Batch/Lot</TableHead>
                                                       <TableHead className="font-semibold text-right">Quantity</TableHead>
                                                       <TableHead className="font-semibold">Expiry Date</TableHead>
                                                       <TableHead className="font-semibold text-right">Days Left</TableHead>
                                                       <TableHead className="font-semibold">Status</TableHead>
                                                       <TableHead className="font-semibold text-right">Actions</TableHead>
                                                  </TableRow>
                                             </TableHeader>
                                             <TableBody>
                                                  {allBatches
                                                       .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime())
                                                       .map((batch) => (
                                                            <TableRow key={batch.batchNumber} className={batch.status === "expired" ? "opacity-60" : ""}>
                                                                 <TableCell className="font-medium">{batch.medicineName}</TableCell>
                                                                 <TableCell className="font-mono text-sm">{batch.batchNumber}</TableCell>
                                                                 <TableCell className="text-right font-medium">
                                                                      {batch.quantity} {batch.status === "expired" && <span className="text-xs text-muted-foreground">(blocked)</span>}
                                                                 </TableCell>
                                                                 <TableCell>
                                                                      {new Date(batch.expiryDate).toLocaleDateString("en-US", {
                                                                           year: "numeric",
                                                                           month: "short",
                                                                           day: "numeric",
                                                                      })}
                                                                 </TableCell>
                                                                 <TableCell className="text-right">
                                                                      <Badge variant={batch.status === "expired" ? "destructive" : batch.status === "near-expiry" ? "warning" : "success"}>
                                                                           {batch.daysUntilExpiry < 0 ? `${Math.abs(batch.daysUntilExpiry)} days ago` : `${batch.daysUntilExpiry} days`}
                                                                      </Badge>
                                                                 </TableCell>
                                                                 <TableCell>
                                                                      <Badge variant={batch.status === "expired" ? "destructive" : batch.status === "near-expiry" ? "warning" : "success"}>
                                                                           {batch.status === "expired" ? "Expired" : batch.status === "near-expiry" ? "Near expiry" : "Sellable"}
                                                                      </Badge>
                                                                 </TableCell>
                                                                 <TableCell className="text-right">
                                                                      <Button
                                                                           variant="ghost"
                                                                           size="sm"
                                                                           onClick={() => router.push(`/medicines/${batch.medicineId}`)}
                                                                      >
                                                                           <Eye className="h-4 w-4" />
                                                                      </Button>
                                                                 </TableCell>
                                                            </TableRow>
                                                       ))}
                                             </TableBody>
                                        </Table>
                                   </div>
                              </CardContent>
                         </Card>
                    </TabsContent>

                    <TabsContent value="near-expiry" className="space-y-4">
                         <Card>
                              <CardHeader>
                                   <CardTitle>Near Expiry Batches</CardTitle>
                                   <CardDescription>These batches will expire within 60 days. Review and consider returning to supplier or discounting.</CardDescription>
                              </CardHeader>
                              <CardContent>
                                   {nearExpiryBatches.length === 0 ? (
                                        <p className="text-center py-8 text-muted-foreground">No batches expiring within 60 days.</p>
                                   ) : (
                                        <div className="rounded-md border">
                                             <Table>
                                                  <TableHeader>
                                                       <TableRow className="bg-muted/50">
                                                            <TableHead className="font-semibold">Medicine</TableHead>
                                                            <TableHead className="font-semibold">Batch/Lot</TableHead>
                                                            <TableHead className="font-semibold text-right">Quantity</TableHead>
                                                            <TableHead className="font-semibold">Expiry Date</TableHead>
                                                            <TableHead className="font-semibold text-right">Days Left</TableHead>
                                                            <TableHead className="font-semibold text-right">Actions</TableHead>
                                                       </TableRow>
                                                  </TableHeader>
                                                  <TableBody>
                                                       {nearExpiryBatches
                                                            .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)
                                                            .map((batch) => (
                                                                 <TableRow key={batch.batchNumber}>
                                                                      <TableCell className="font-medium">{batch.medicineName}</TableCell>
                                                                      <TableCell className="font-mono text-sm">{batch.batchNumber}</TableCell>
                                                                      <TableCell className="text-right font-medium">{batch.quantity}</TableCell>
                                                                      <TableCell>
                                                                           {new Date(batch.expiryDate).toLocaleDateString("en-US", {
                                                                                year: "numeric",
                                                                                month: "short",
                                                                                day: "numeric",
                                                                           })}
                                                                      </TableCell>
                                                                      <TableCell className="text-right">
                                                                           <Badge variant="warning">{batch.daysUntilExpiry} days</Badge>
                                                                      </TableCell>
                                                                      <TableCell className="text-right">
                                                                           <Button
                                                                                variant="ghost"
                                                                                size="sm"
                                                                                onClick={() => router.push(`/medicines/${batch.medicineId}`)}
                                                                           >
                                                                                <Eye className="h-4 w-4" />
                                                                           </Button>
                                                                      </TableCell>
                                                                 </TableRow>
                                                            ))}
                                                  </TableBody>
                                             </Table>
                                        </div>
                                   )}
                              </CardContent>
                         </Card>
                    </TabsContent>

                    <TabsContent value="expired" className="space-y-4">
                         <Card>
                              <CardHeader>
                                   <CardTitle>Expired Batches</CardTitle>
                                   <CardDescription>These batches have expired and are blocked from sale. Remove from inventory.</CardDescription>
                              </CardHeader>
                              <CardContent>
                                   {expiredBatches.length === 0 ? (
                                        <p className="text-center py-8 text-muted-foreground">No expired batches. All batches are within expiry dates.</p>
                                   ) : (
                                        <div className="rounded-md border">
                                             <Table>
                                                  <TableHeader>
                                                       <TableRow className="bg-muted/50">
                                                            <TableHead className="font-semibold">Medicine</TableHead>
                                                            <TableHead className="font-semibold">Batch/Lot</TableHead>
                                                            <TableHead className="font-semibold text-right">Quantity</TableHead>
                                                            <TableHead className="font-semibold">Expired On</TableHead>
                                                            <TableHead className="font-semibold text-right">Days Expired</TableHead>
                                                            <TableHead className="font-semibold text-right">Actions</TableHead>
                                                       </TableRow>
                                                  </TableHeader>
                                                  <TableBody>
                                                       {expiredBatches.map((batch) => (
                                                            <TableRow key={batch.batchNumber} className="opacity-75">
                                                                 <TableCell className="font-medium">{batch.medicineName}</TableCell>
                                                                 <TableCell className="font-mono text-sm">{batch.batchNumber}</TableCell>
                                                                 <TableCell className="text-right font-medium text-destructive">{batch.quantity} (blocked)</TableCell>
                                                                 <TableCell>
                                                                      {new Date(batch.expiryDate).toLocaleDateString("en-US", {
                                                                           year: "numeric",
                                                                           month: "short",
                                                                           day: "numeric",
                                                                      })}
                                                                 </TableCell>
                                                                 <TableCell className="text-right">
                                                                      <Badge variant="destructive">{Math.abs(batch.daysUntilExpiry)} days ago</Badge>
                                                                 </TableCell>
                                                                 <TableCell className="text-right">
                                                                      <Button
                                                                           variant="ghost"
                                                                           size="sm"
                                                                           onClick={() => router.push(`/medicines/${batch.medicineId}`)}
                                                                      >
                                                                           <Eye className="h-4 w-4" />
                                                                      </Button>
                                                                 </TableCell>
                                                            </TableRow>
                                                       ))}
                                                  </TableBody>
                                             </Table>
                                        </div>
                                   )}
                              </CardContent>
                         </Card>
                    </TabsContent>
               </Tabs>

               <Card className="border-destructive/50 bg-destructive/5">
                    <CardHeader>
                         <CardTitle className="text-destructive">Expired Stock Rules</CardTitle>
                    </CardHeader>
                    <CardContent>
                         <p className="text-sm text-muted-foreground">
                              Expired batches are marked unavailable and cannot be added to a sale. Removing them requires quantity, reason and user and is saved to the audit log.
                         </p>
                    </CardContent>
               </Card>
          </div>
     )
}