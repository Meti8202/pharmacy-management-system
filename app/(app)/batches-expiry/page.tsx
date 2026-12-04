"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
     Card,
     CardContent,
     CardDescription,
     CardHeader,
     CardTitle,
} from "@/components/ui/card"
import {
     Table,
     TableBody,
     TableCell,
     TableHead,
     TableHeader,
     TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
     Dialog,
     DialogContent,
     DialogDescription,
     DialogFooter,
     DialogHeader,
     DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
     CalendarClock,
     AlertTriangle,
     XCircle,
     CheckCircle2,
     Eye,
     Plus,
     Pencil,
} from "lucide-react"
import { medicines, batches, type Batch } from "@/lib/mock-data"

type BatchStatus = "sellable" | "near-expiry" | "expired" | "empty"

interface BatchRow extends Batch {
     medicineId: string
     medicineName: string
     daysUntilExpiry: number
     displayStatus: BatchStatus
}

interface BatchForm {
     medicineId: string
     batchNumber: string
     expiryDate: string
     quantity: string
     receivedDate: string
     supplier: string
}

const emptyForm: BatchForm = {
     medicineId: "",
     batchNumber: "",
     expiryDate: "",
     quantity: "",
     receivedDate: "",
     supplier: "",
}

function getDaysUntilExpiry(expiryDate: string, today: Date): number {
     const [year, month, day] = expiryDate.split("-").map(Number)
     const expiry = Date.UTC(year, month - 1, day)

     const todayUtc = Date.UTC(
          today.getFullYear(),
          today.getMonth(),
          today.getDate()
     )

     return Math.ceil((expiry - todayUtc) / (1000 * 60 * 60 * 24))
}

function getBatchStatus(
     daysUntilExpiry: number,
     quantity: number,
     storedStatus: Batch["status"]
): BatchStatus {
     if (quantity <= 0) return "empty"

     if (daysUntilExpiry < 0 || storedStatus === "expired") {
          return "expired"
     }

     if (daysUntilExpiry <= 60) {
          return "near-expiry"
     }

     return "sellable"
}

export default function BatchesExpiryPage() {
     const router = useRouter()

     const [today, setToday] = useState<Date | null>(null)
     const [activeTab, setActiveTab] = useState("all")
     const [dialogOpen, setDialogOpen] = useState(false)
     const [form, setForm] = useState<BatchForm>(emptyForm)
     const [editingBatch, setEditingBatch] = useState<{
          medicineId: string
          batchNumber: string
     } | null>(null)
     const [error, setError] = useState("")
     const [refreshKey, setRefreshKey] = useState(0)

     useEffect(() => {
          setToday(new Date())
     }, [])

     const allBatches: BatchRow[] = today
          ? medicines.flatMap(medicine => {
               const medicineBatches = batches[medicine.id] || []

               return medicineBatches.map(batch => {
                    const daysUntilExpiry = getDaysUntilExpiry(
                         batch.expiryDate,
                         today
                    )

                    return {
                         ...batch,
                         medicineId: medicine.id,
                         medicineName: `${medicine.brandName} ${medicine.strength}${medicine.strengthUnit}`,
                         daysUntilExpiry,
                         displayStatus: getBatchStatus(
                              daysUntilExpiry,
                              batch.quantity,
                              batch.status
                         ),
                    }
               })
          })
          : []

     const sellableBatches = allBatches.filter(
          batch => batch.displayStatus === "sellable"
     )

     const nearExpiryBatches = allBatches.filter(
          batch => batch.displayStatus === "near-expiry"
     )

     const expiredBatches = allBatches.filter(
          batch => batch.displayStatus === "expired"
     )

     const openAddDialog = () => {
          setEditingBatch(null)
          setForm({
               ...emptyForm,
               medicineId: medicines[0]?.id || "",
               receivedDate: new Date().toISOString().split("T")[0],
          })
          setError("")
          setDialogOpen(true)
     }

     const openEditDialog = (batch: BatchRow) => {
          setEditingBatch({
               medicineId: batch.medicineId,
               batchNumber: batch.batchNumber,
          })

          setForm({
               medicineId: batch.medicineId,
               batchNumber: batch.batchNumber,
               expiryDate: batch.expiryDate,
               quantity: String(batch.quantity),
               receivedDate: batch.receivedDate,
               supplier: batch.supplier,
          })

          setError("")
          setDialogOpen(true)
     }

     const handleSaveBatch = () => {
          const {
               medicineId,
               batchNumber,
               expiryDate,
               quantity,
               receivedDate,
               supplier,
          } = form

          if (
               !medicineId ||
               !batchNumber.trim() ||
               !expiryDate ||
               !quantity.trim() ||
               !receivedDate ||
               !supplier.trim()
          ) {
               setError("Please fill in all fields.")
               return
          }

          const parsedQuantity = Number(quantity)

          if (
               !Number.isSafeInteger(parsedQuantity) ||
               parsedQuantity < 0
          ) {
               setError("Quantity must be a whole number greater than or equal to zero.")
               return
          }

          if (new Date(expiryDate) <= new Date(receivedDate)) {
               setError("Expiry date must be later than the received date.")
               return
          }

          const duplicateExists = Object.entries(batches).some(
               ([medId, medicineBatches]) =>
                    medicineBatches.some(batch => {
                         const isCurrentBatch =
                              editingBatch?.medicineId === medId &&
                              editingBatch.batchNumber === batch.batchNumber

                         return (
                              !isCurrentBatch &&
                              batch.batchNumber.trim().toLowerCase() ===
                              batchNumber.trim().toLowerCase()
                         )
                    })
          )

          if (duplicateExists) {
               setError("A batch with this batch number already exists.")
               return
          }

          const daysUntilExpiry = getDaysUntilExpiry(
               expiryDate,
               new Date()
          )

          const status: Batch["status"] =
               parsedQuantity === 0
                    ? "empty"
                    : daysUntilExpiry < 0
                         ? "expired"
                         : "active"

          const updatedBatch: Batch = {
               batchNumber: batchNumber.trim(),
               expiryDate,
               quantity: parsedQuantity,
               receivedDate,
               supplier: supplier.trim(),
               status,
          }

          if (editingBatch) {
               const originalBatches = batches[editingBatch.medicineId] || []

               const originalIndex = originalBatches.findIndex(
                    batch =>
                         batch.batchNumber === editingBatch.batchNumber
               )

               if (originalIndex === -1) {
                    setError("The batch could not be found.")
                    return
               }

               originalBatches.splice(originalIndex, 1)

               if (editingBatch.medicineId !== medicineId) {
                    batches[editingBatch.medicineId] = originalBatches
               }
          }

          if (!batches[medicineId]) {
               batches[medicineId] = []
          }

          batches[medicineId].push(updatedBatch)

          setDialogOpen(false)
          setForm(emptyForm)
          setEditingBatch(null)
          setError("")
          setToday(new Date())
          setRefreshKey(previous => previous + 1)
     }

     if (!today) {
          return (
               <div className="flex items-center justify-center min-h-100">
                    <p className="text-muted-foreground">Loading batches...</p>
               </div>
          )
     }

     const renderBatchActions = (batch: BatchRow) => (
          <div className="flex justify-end gap-1">
               <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditDialog(batch)}
                    title="Edit batch"
               >
                    <Pencil className="h-4 w-4" />
               </Button>

               <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push(`/medicines/${batch.medicineId}`)}
                    title="View medicine"
               >
                    <Eye className="h-4 w-4" />
               </Button>
          </div>
     )

     const formatDate = (date: string) =>
          new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
               year: "numeric",
               month: "short",
               day: "numeric",
          })

     return (
          <div className="space-y-6">
               <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-muted-foreground">
                         Every batch carries its own lot number, quantity and expiry date.
                    </p>

                    <Button onClick={openAddDialog}>
                         <Plus className="mr-2 h-4 w-4" />
                         Add Batch
                    </Button>
               </div>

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
               <div className="space-y-4">
                    <div className="grid w-full grid-cols-3 rounded-lg bg-muted p-1">
                         {[
                              { value: "all", label: `All Batches (${allBatches.length})` },
                              { value: "near-expiry", label: `Near Expiry (${nearExpiryBatches.length})` },
                              { value: "expired", label: `Expired (${expiredBatches.length})` },
                         ].map(tab => (
                              <Button
                                   key={tab.value}
                                   variant={activeTab === tab.value ? "secondary" : "ghost"}
                                   size="sm"
                                   onClick={() => setActiveTab(tab.value)}
                                   className="text-xs sm:text-sm"
                              >
                                   {tab.label}
                              </Button>
                         ))}
                    </div>

                    {activeTab === "all" && (
                         <Card>
                              <CardHeader>
                                   <CardTitle>All Batches</CardTitle>
                                   <CardDescription>
                                        Sorted by expiry date (FEFO - First Expiry First Out)
                                   </CardDescription>
                              </CardHeader>
                              <CardContent>
                                   <div className="rounded-md border overflow-x-auto">
                                        <Table>
                                             <TableHeader>
                                                  <TableRow className="bg-muted/50">
                                                       <TableHead>Medicine</TableHead>
                                                       <TableHead>Batch/Lot</TableHead>
                                                       <TableHead className="text-right">Quantity</TableHead>
                                                       <TableHead>Expiry Date</TableHead>
                                                       <TableHead className="text-right">Days Left</TableHead>
                                                       <TableHead>Status</TableHead>
                                                       <TableHead className="text-right">Actions</TableHead>
                                                  </TableRow>
                                             </TableHeader>
                                             <TableBody>
                                                  {[...allBatches]
                                                       .sort((a, b) =>
                                                            a.daysUntilExpiry - b.daysUntilExpiry
                                                       )
                                                       .map(batch => (
                                                            <TableRow
                                                                 key={`${batch.medicineId}-${batch.batchNumber}`}
                                                                 className={batch.displayStatus === "expired" ? "opacity-60" : ""}
                                                            >
                                                                 <TableCell className="font-medium">{batch.medicineName}</TableCell>
                                                                 <TableCell className="font-mono text-sm">{batch.batchNumber}</TableCell>
                                                                 <TableCell className="text-right font-medium">
                                                                      {batch.quantity}
                                                                      {batch.displayStatus === "expired" && (
                                                                           <span className="text-xs text-muted-foreground"> (blocked)</span>
                                                                      )}
                                                                 </TableCell>
                                                                 <TableCell>{formatDate(batch.expiryDate)}</TableCell>
                                                                 <TableCell className="text-right">
                                                                      <Badge
                                                                           variant={
                                                                                batch.displayStatus === "expired"
                                                                                     ? "destructive"
                                                                                     : batch.displayStatus === "near-expiry"
                                                                                          ? "warning"
                                                                                          : batch.displayStatus === "empty"
                                                                                               ? "secondary"
                                                                                               : "success"
                                                                           }
                                                                      >
                                                                           {batch.daysUntilExpiry < 0
                                                                                ? `${Math.abs(batch.daysUntilExpiry)} days ago`
                                                                                : `${batch.daysUntilExpiry} days`}
                                                                      </Badge>
                                                                 </TableCell>
                                                                 <TableCell>
                                                                      <Badge
                                                                           variant={
                                                                                batch.displayStatus === "expired"
                                                                                     ? "destructive"
                                                                                     : batch.displayStatus === "near-expiry"
                                                                                          ? "warning"
                                                                                          : batch.displayStatus === "empty"
                                                                                               ? "secondary"
                                                                                               : "success"
                                                                           }
                                                                      >
                                                                           {batch.displayStatus === "expired"
                                                                                ? "Expired"
                                                                                : batch.displayStatus === "near-expiry"
                                                                                     ? "Near expiry"
                                                                                     : batch.displayStatus === "empty"
                                                                                          ? "Empty"
                                                                                          : "Sellable"}
                                                                      </Badge>
                                                                 </TableCell>
                                                                 <TableCell className="text-right">
                                                                      {renderBatchActions(batch)}
                                                                 </TableCell>
                                                            </TableRow>
                                                       ))}
                                             </TableBody>
                                        </Table>
                                   </div>
                              </CardContent>
                         </Card>
                    )}

                    {activeTab === "near-expiry" && (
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
                                        <div className="rounded-md border overflow-x-auto">
                                             <Table>
                                                  <TableHeader>
                                                       <TableRow className="bg-muted/50">
                                                            <TableHead>Medicine</TableHead>
                                                            <TableHead>Batch/Lot</TableHead>
                                                            <TableHead className="text-right">Quantity</TableHead>
                                                            <TableHead>Expiry Date</TableHead>
                                                            <TableHead className="text-right">Days Left</TableHead>
                                                            <TableHead className="text-right">Actions</TableHead>
                                                       </TableRow>
                                                  </TableHeader>
                                                  <TableBody>
                                                       {[...nearExpiryBatches]
                                                            .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)
                                                            .map(batch => (
                                                                 <TableRow key={`${batch.medicineId}-${batch.batchNumber}`}>
                                                                      <TableCell className="font-medium">{batch.medicineName}</TableCell>
                                                                      <TableCell className="font-mono text-sm">{batch.batchNumber}</TableCell>
                                                                      <TableCell className="text-right font-medium">{batch.quantity}</TableCell>
                                                                      <TableCell>{formatDate(batch.expiryDate)}</TableCell>
                                                                      <TableCell className="text-right">
                                                                           <Badge variant="warning">{batch.daysUntilExpiry} days</Badge>
                                                                      </TableCell>
                                                                      <TableCell className="text-right">
                                                                           {renderBatchActions(batch)}
                                                                      </TableCell>
                                                                 </TableRow>
                                                            ))}
                                                  </TableBody>
                                             </Table>
                                        </div>
                                   )}
                              </CardContent>
                         </Card>
                    )}

                    {activeTab === "expired" && (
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
                                        <div className="rounded-md border overflow-x-auto">
                                             <Table>
                                                  <TableHeader>
                                                       <TableRow className="bg-muted/50">
                                                            <TableHead>Medicine</TableHead>
                                                            <TableHead>Batch/Lot</TableHead>
                                                            <TableHead className="text-right">Quantity</TableHead>
                                                            <TableHead>Expired On</TableHead>
                                                            <TableHead className="text-right">Days Expired</TableHead>
                                                            <TableHead className="text-right">Actions</TableHead>
                                                       </TableRow>
                                                  </TableHeader>
                                                  <TableBody>
                                                       {expiredBatches.map(batch => (
                                                            <TableRow
                                                                 key={`${batch.medicineId}-${batch.batchNumber}`}
                                                                 className="opacity-75"
                                                            >
                                                                 <TableCell className="font-medium">{batch.medicineName}</TableCell>
                                                                 <TableCell className="font-mono text-sm">{batch.batchNumber}</TableCell>
                                                                 <TableCell className="text-right font-medium text-destructive">
                                                                      {batch.quantity} (blocked)
                                                                 </TableCell>
                                                                 <TableCell>{formatDate(batch.expiryDate)}</TableCell>
                                                                 <TableCell className="text-right">
                                                                      <Badge variant="destructive">
                                                                           {Math.abs(batch.daysUntilExpiry)} days ago
                                                                      </Badge>
                                                                 </TableCell>
                                                                 <TableCell className="text-right">
                                                                      {renderBatchActions(batch)}
                                                                 </TableCell>
                                                            </TableRow>
                                                       ))}
                                                  </TableBody>
                                             </Table>
                                        </div>
                                   )}
                              </CardContent>
                         </Card>
                    )}
               </div>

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

               {/* Add / Edit Batch Dialog */}
               <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogContent className="sm:max-w-125 bg-background">
                         <DialogHeader>
                              <DialogTitle>
                                   {editingBatch ? "Edit Batch" : "Register New Batch"}
                              </DialogTitle>
                              <DialogDescription>
                                   {editingBatch
                                        ? "Update the details for this medicine batch."
                                        : "Enter the details of the new medicine batch."}
                              </DialogDescription>
                         </DialogHeader>

                         <div className="space-y-4 py-2">
                              <div className="space-y-2">
                                   <Label htmlFor="medicine">Medicine</Label>
                                   <select
                                        id="medicine"
                                        value={form.medicineId}
                                        onChange={event =>
                                             setForm({ ...form, medicineId: event.target.value })
                                        }
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                   >
                                        <option value="">Select medicine</option>
                                        {medicines.map(medicine => (
                                             <option key={medicine.id} value={medicine.id}>
                                                  {medicine.brandName} - {medicine.genericName}
                                             </option>
                                        ))}
                                   </select>
                              </div>

                              <div className="space-y-2">
                                   <Label htmlFor="batchNumber">Batch / Lot Number</Label>
                                   <Input
                                        id="batchNumber"
                                        value={form.batchNumber}
                                        onChange={event =>
                                             setForm({ ...form, batchNumber: event.target.value })
                                        }
                                        placeholder="e.g. AMX-2026-001"
                                   />
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                   <div className="space-y-2">
                                        <Label htmlFor="expiryDate">Expiry Date</Label>
                                        <Input
                                             id="expiryDate"
                                             type="date"
                                             value={form.expiryDate}
                                             onChange={event =>
                                                  setForm({ ...form, expiryDate: event.target.value })
                                             }
                                        />
                                   </div>

                                   <div className="space-y-2">
                                        <Label htmlFor="quantity">Quantity</Label>
                                        <Input
                                             id="quantity"
                                             type="number"
                                             min="0"
                                             step="1"
                                             value={form.quantity}
                                             onChange={event =>
                                                  setForm({ ...form, quantity: event.target.value })
                                             }
                                             placeholder="e.g. 200"
                                        />
                                   </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                   <div className="space-y-2">
                                        <Label htmlFor="receivedDate">Received Date</Label>
                                        <Input
                                             id="receivedDate"
                                             type="date"
                                             value={form.receivedDate}
                                             onChange={event =>
                                                  setForm({ ...form, receivedDate: event.target.value })
                                             }
                                        />
                                   </div>

                                   <div className="space-y-2">
                                        <Label htmlFor="supplier">Supplier</Label>
                                        <Input
                                             id="supplier"
                                             value={form.supplier}
                                             onChange={event =>
                                                  setForm({ ...form, supplier: event.target.value })
                                             }
                                             placeholder="Supplier name"
                                        />
                                   </div>
                              </div>

                              {error && (
                                   <p className="text-sm text-destructive">{error}</p>
                              )}
                         </div>

                         <DialogFooter>
                              <Button
                                   variant="outline"
                                   onClick={() => setDialogOpen(false)}
                              >
                                   Cancel
                              </Button>
                              <Button onClick={handleSaveBatch}>
                                   {editingBatch ? "Save Changes" : "Add Batch"}
                              </Button>
                         </DialogFooter>
                    </DialogContent>
               </Dialog>
          </div>
     )
}
