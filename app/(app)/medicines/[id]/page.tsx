"use client"

import { Suspense, useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import {
     ArrowLeft,
     Edit,
     Package,
     AlertTriangle,
     CheckCircle2,
     Loader2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
     Card,
     CardContent,
     CardDescription,
     CardHeader,
     CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
     Table,
     TableBody,
     TableCell,
     TableHead,
     TableHeader,
     TableRow,
} from "@/components/ui/table"

import { useMedicine } from "@/hooks/use-medicines"
import { useBatchesByMedicine } from "@/hooks/use-batches"
import { getBatchesByMedicineId } from "@/lib/mock-data"

import {
     getDaysUntilExpiry,
     getAvailableBatches,
     getEffectiveBatchStatus,
     getExpiredStock,
     sortBatchesByFEFO,
} from "@/lib/inventory-utils"

function MedicineDetailsContent() {
     const params = useParams<{ id: string }>()
     const id = params.id
     const router = useRouter()

     const { medicine, isLoading: medLoading } = useMedicine(id)

     const { batches: apiBatches, isLoading: batchLoading } =
          useBatchesByMedicine(id)

     const batches =
          apiBatches && apiBatches.length > 0
               ? apiBatches
               : getBatchesByMedicineId(id)

     const isLoading = medLoading || batchLoading

     const [today, setToday] = useState<Date | null>(null)

     useEffect(() => {
          setToday(new Date())
     }, [])

     if (isLoading || !today) {
          return (
               <div className="flex items-center justify-center min-h-100">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
               </div>
          )
     }

     if (!medicine) {
          return (
               <div className="flex items-center justify-center min-h-100">
                    <div className="text-center">
                         <h2 className="text-2xl font-bold mb-2">
                              Medicine not found
                         </h2>

                         <p className="text-muted-foreground mb-4">
                              The medicine you're looking for doesn't exist.
                         </p>

                         <Button onClick={() => router.push("/medicines")}>
                              Back to medicines
                         </Button>
                    </div>
               </div>
          )
     }

     // Calculate the number of days until expiry using the shared utility.
     function getExpiryStatus(expiryDate: string): {
          label: string
          variant: "success" | "warning" | "destructive"
     } {
          const days = getDaysUntilExpiry(expiryDate, today!)

          if (days === null || days < 0) {
               return {
                    label: "Expired",
                    variant: "destructive",
               }
          }

          if (days <= 60) {
               return {
                    label: `Expires in ${days} days`,
                    variant: "warning",
               }
          }

          return {
               label: `${days} days left`,
               variant: "success",
          }
     }

     // Only valid, non-empty batches contribute to available stock.
     const activeBatches = getAvailableBatches(batches, today)

     const totalStock = activeBatches.reduce(
          (sum, batch) => sum + batch.quantity,
          0
     )

     // Calculate the quantity that is expired and blocked from sale.
     const expiredStock = getExpiredStock(batches, today)

     // Sort sellable batches first using FEFO, followed by expired and empty batches.
     const sortedBatches = [
          ...sortBatchesByFEFO(activeBatches),

          ...sortBatchesByFEFO(
               batches.filter(
                    (batch) =>
                         getEffectiveBatchStatus(batch, today) === "expired"
               )
          ),

          ...sortBatchesByFEFO(
               batches.filter(
                    (batch) =>
                         getEffectiveBatchStatus(batch, today) === "empty"
               )
          ),
     ]

     const nearestExpiryBatch = sortBatchesByFEFO(activeBatches)[0]

     const stockStatus =
          totalStock === 0
               ? {
                    label: "Out of stock",
                    variant: "destructive" as const,
               }
               : totalStock <= medicine.minimumStockLevel
                    ? {
                         label: "Low stock",
                         variant: "warning" as const,
                    }
                    : nearestExpiryBatch &&
                         getEffectiveBatchStatus(nearestExpiryBatch, today) === "near-expiry"
                         ? {
                              label: "Expiry soon",
                              variant: "warning" as const,
                         }
                         : {
                              label: "In stock",
                              variant: "success" as const,
                         }

     return (
          <div className="space-y-6 max-w-6xl mx-auto">
               <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                         <Button
                              variant="outline"
                              size="icon"
                              onClick={() => router.back()}
                         >
                              <ArrowLeft className="h-4 w-4" />
                         </Button>

                         <div>
                              <h1 className="text-3xl font-bold tracking-tight">
                                   {medicine.brandName} {medicine.strength}
                                   {medicine.strengthUnit}
                              </h1>

                              <p className="text-muted-foreground">
                                   {medicine.genericName} • {medicine.category}
                              </p>
                         </div>
                    </div>

                    <Button
                         onClick={() => router.push(`/medicines/${id}/edit`)}
                    >
                         <Edit className="mr-2 h-4 w-4" />
                         Edit medicine
                    </Button>
               </div>

               {/* Stock summary cards */}
               <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">
                                   Total Stock
                              </CardTitle>

                              <Package className="h-4 w-4 text-muted-foreground" />
                         </CardHeader>

                         <CardContent>
                              <div className="text-2xl font-bold">
                                   {totalStock}
                              </div>

                              <p className="text-xs text-muted-foreground">
                                   units available
                              </p>
                         </CardContent>
                    </Card>

                    <Card>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">
                                   Active Batches
                              </CardTitle>

                              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                         </CardHeader>

                         <CardContent>
                              <div className="text-2xl font-bold">
                                   {activeBatches.length}
                              </div>

                              <p className="text-xs text-muted-foreground">
                                   sellable batches
                              </p>
                         </CardContent>
                    </Card>

                    <Card>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">
                                   Expired Stock
                              </CardTitle>

                              <AlertTriangle className="h-4 w-4 text-destructive" />
                         </CardHeader>

                         <CardContent>
                              <div className="text-2xl font-bold text-destructive">
                                   {expiredStock}
                              </div>

                              <p className="text-xs text-muted-foreground">
                                   blocked from sale
                              </p>
                         </CardContent>
                    </Card>

                    <Card>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">
                                   Status
                              </CardTitle>
                         </CardHeader>

                         <CardContent>
                              <Badge
                                   variant={stockStatus.variant}
                                   className="text-sm"
                              >
                                   {stockStatus.label}
                              </Badge>

                              <p className="text-xs text-muted-foreground mt-2">
                                   Min: {medicine.minimumStockLevel} units
                              </p>
                         </CardContent>
                    </Card>
               </div>

               {/* Medicine tabs */}
               <Tabs defaultValue="batches" className="space-y-4">
                    <TabsList>
                         <TabsTrigger value="batches">
                              Batches & Expiry
                         </TabsTrigger>

                         <TabsTrigger value="details">
                              Medicine Details
                         </TabsTrigger>
                    </TabsList>

                    {/* Batches and expiry tab */}
                    <TabsContent value="batches" className="space-y-4">
                         <Card>
                              <CardHeader>
                                   <CardTitle>Batch Inventory</CardTitle>

                                   <CardDescription>
                                        Batches are sorted by expiry date
                                        (FEFO - First Expiry First Out).
                                        Expired batches are blocked from sale.
                                   </CardDescription>
                              </CardHeader>

                              <CardContent>
                                   {sortedBatches.length === 0 ? (
                                        <p className="text-center py-8 text-muted-foreground">
                                             No batches found for this medicine.
                                        </p>
                                   ) : (
                                        <Table>
                                             <TableHeader>
                                                  <TableRow>
                                                       <TableHead>
                                                            Batch Number
                                                       </TableHead>

                                                       <TableHead>
                                                            Expiry Date
                                                       </TableHead>

                                                       <TableHead>
                                                            Status
                                                       </TableHead>

                                                       <TableHead className="text-right">
                                                            Quantity
                                                       </TableHead>

                                                       <TableHead>
                                                            Received Date
                                                       </TableHead>

                                                       <TableHead>
                                                            Supplier
                                                       </TableHead>
                                                  </TableRow>
                                             </TableHeader>

                                             <TableBody>
                                                  {sortedBatches.map((batch) => {
                                                       const effectiveStatus =
                                                            getEffectiveBatchStatus(
                                                                 batch,
                                                                 today
                                                            )

                                                       const expiryStatus =
                                                            effectiveStatus === "empty"
                                                                 ? {
                                                                      label: "Empty",
                                                                      variant: "destructive" as const,
                                                                 }
                                                                 : effectiveStatus === "expired"
                                                                      ? {
                                                                           label: "Expired",
                                                                           variant: "destructive" as const,
                                                                      }
                                                                      : getExpiryStatus(
                                                                           batch.expiryDate
                                                                      )

                                                       const isExpired =
                                                            effectiveStatus === "expired"

                                                       return (
                                                            <TableRow
                                                                 key={batch.batchNumber}
                                                                 className={
                                                                      isExpired
                                                                           ? "opacity-60"
                                                                           : ""
                                                                 }
                                                            >
                                                                 <TableCell className="font-mono text-sm font-medium">
                                                                      {batch.batchNumber}
                                                                 </TableCell>

                                                                 <TableCell>
                                                                      {new Date(
                                                                           `${batch.expiryDate}T00:00:00`
                                                                      ).toLocaleDateString(
                                                                           "en-US",
                                                                           {
                                                                                year: "numeric",
                                                                                month: "short",
                                                                                day: "numeric",
                                                                           }
                                                                      )}
                                                                 </TableCell>

                                                                 <TableCell>
                                                                      <Badge
                                                                           variant={
                                                                                expiryStatus.variant
                                                                           }
                                                                      >
                                                                           {expiryStatus.label}
                                                                      </Badge>
                                                                 </TableCell>

                                                                 <TableCell className="text-right font-medium">
                                                                      {batch.quantity}{" "}

                                                                      {isExpired && (
                                                                           <span className="text-xs text-muted-foreground">
                                                                                (blocked)
                                                                           </span>
                                                                      )}
                                                                 </TableCell>

                                                                 <TableCell className="text-sm text-muted-foreground">
                                                                      {new Date(
                                                                           `${batch.receivedDate}T00:00:00`
                                                                      ).toLocaleDateString(
                                                                           "en-US",
                                                                           {
                                                                                year: "numeric",
                                                                                month: "short",
                                                                                day: "numeric",
                                                                           }
                                                                      )}
                                                                 </TableCell>

                                                                 <TableCell className="text-sm">
                                                                      {batch.supplier}
                                                                 </TableCell>
                                                            </TableRow>
                                                       )
                                                  })}
                                             </TableBody>
                                        </Table>
                                   )}
                              </CardContent>
                         </Card>
                    </TabsContent>

                    {/* Medicine information tab */}
                    <TabsContent value="details" className="space-y-4">
                         <Card>
                              <CardHeader>
                                   <CardTitle>Medicine Information</CardTitle>

                                   <CardDescription>
                                        Master data for this medicine.
                                   </CardDescription>
                              </CardHeader>

                              <CardContent className="space-y-6">
                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                             <p className="text-sm font-medium text-muted-foreground">
                                                  Brand Name
                                             </p>

                                             <p className="text-base font-semibold">
                                                  {medicine.brandName}
                                             </p>
                                        </div>

                                        <div>
                                             <p className="text-sm font-medium text-muted-foreground">
                                                  Generic Name
                                             </p>

                                             <p className="text-base">
                                                  {medicine.genericName}
                                             </p>
                                        </div>

                                        <div>
                                             <p className="text-sm font-medium text-muted-foreground">
                                                  Category
                                             </p>

                                             <p className="text-base">
                                                  {medicine.category}
                                             </p>
                                        </div>

                                        <div>
                                             <p className="text-sm font-medium text-muted-foreground">
                                                  Dosage Form
                                             </p>

                                             <p className="text-base">
                                                  {medicine.dosageForm}
                                             </p>
                                        </div>

                                        <div>
                                             <p className="text-sm font-medium text-muted-foreground">
                                                  Strength
                                             </p>

                                             <p className="text-base">
                                                  {medicine.strength}{" "}
                                                  {medicine.strengthUnit}
                                             </p>
                                        </div>

                                        <div>
                                             <p className="text-sm font-medium text-muted-foreground">
                                                  Packaging Unit
                                             </p>

                                             <p className="text-base">
                                                  {medicine.packagingUnit}
                                             </p>
                                        </div>

                                        <div>
                                             <p className="text-sm font-medium text-muted-foreground">
                                                  Manufacturer
                                             </p>

                                             <p className="text-base">
                                                  {medicine.manufacturer}
                                             </p>
                                        </div>

                                        <div>
                                             <p className="text-sm font-medium text-muted-foreground">
                                                  Barcode
                                             </p>

                                             <p className="text-base font-mono">
                                                  {medicine.barcode || "—"}
                                             </p>
                                        </div>
                                   </div>

                                   <div className="border-t pt-4">
                                        <h3 className="text-sm font-semibold mb-3">
                                             Pricing
                                        </h3>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                             <div>
                                                  <p className="text-sm font-medium text-muted-foreground">
                                                       Purchase Price
                                                  </p>

                                                  <p className="text-base font-semibold">
                                                       ETB{" "}
                                                       {medicine.purchasePrice.toFixed(2)}
                                                  </p>
                                             </div>

                                             <div>
                                                  <p className="text-sm font-medium text-muted-foreground">
                                                       Selling Price
                                                  </p>

                                                  <p className="text-base font-semibold">
                                                       ETB{" "}
                                                       {medicine.sellingPrice.toFixed(2)}
                                                  </p>
                                             </div>

                                             <div>
                                                  <p className="text-sm font-medium text-muted-foreground">
                                                       Minimum Stock Level
                                                  </p>

                                                  <p className="text-base font-semibold">
                                                       {medicine.minimumStockLevel} units
                                                  </p>
                                             </div>
                                        </div>
                                   </div>

                                   {medicine.description && (
                                        <div className="border-t pt-4">
                                             <h3 className="text-sm font-semibold mb-2">
                                                  Description
                                             </h3>

                                             <p className="text-sm text-muted-foreground">
                                                  {medicine.description}
                                             </p>
                                        </div>
                                   )}

                                   <div className="border-t pt-4">
                                        <p className="text-xs text-muted-foreground">
                                             Registered on{" "}
                                             {new Date(
                                                  medicine.createdAt
                                             ).toLocaleDateString("en-US", {
                                                  year: "numeric",
                                                  month: "long",
                                                  day: "numeric",
                                             })}
                                        </p>
                                   </div>
                              </CardContent>
                         </Card>
                    </TabsContent>
               </Tabs>
          </div>
     )
}

export default function MedicineDetailsPage() {
     return (
          <Suspense
               fallback={
                    <div className="flex items-center justify-center min-h-100">
                         <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
               }
          >
               <MedicineDetailsContent />
          </Suspense>
     )
}
