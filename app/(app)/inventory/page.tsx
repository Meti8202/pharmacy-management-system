
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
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
import { Input } from "@/components/ui/input"
import {
     Select,
     SelectContent,
     SelectItem,
     SelectTrigger,
     SelectValue,
} from "@/components/ui/select"
import {
     Dialog,
     DialogContent,
     DialogDescription,
     DialogHeader,
     DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
     Package,
     Search,
     Filter,
     Download,
     Truck,
     Eye,
     Edit,
     AlertTriangle,
} from "lucide-react"
import {
     medicines,
     batches,
     type Medicine,
} from "@/lib/mock-data"
import {
     getAvailableBatches,
     getAvailableStock,
     getEffectiveBatchStatus,
     sortBatchesByFEFO,
} from "@/lib/inventory-utils"

interface StockAdjustmentRecord {
     id: string
     medicineId: string
     medicineName: string
     batchNumber: string
     previousQuantity: number
     newQuantity: number
     adjustmentAmount: number
     reason: string
     adjustedAt: string
}

function getInventoryData(today: Date, medicineList: Medicine[]) {
     return medicineList.map((medicine) => {
          const medicineBatches = batches[medicine.id] || []

          const availableBatches = getAvailableBatches(
               medicineBatches,
               today
          )

          const totalStock = getAvailableStock(
               medicineBatches,
               today
          )

          const batchCount = availableBatches.length

          const sortedAvailableBatches = sortBatchesByFEFO(
               availableBatches
          )

          const nearestExpiry = sortedAvailableBatches[0] || null

          const stockValue = totalStock * medicine.purchasePrice

          let status: "out" | "low" | "expiry-soon" | "in-stock"

          if (totalStock === 0) {
               status = "out"
          } else if (totalStock <= medicine.minimumStockLevel) {
               status = "low"
          } else if (
               nearestExpiry &&
               getEffectiveBatchStatus(nearestExpiry, today) === "near-expiry"
          ) {
               status = "expiry-soon"
          } else {
               status = "in-stock"
          }

          return {
               ...medicine,
               totalStock,
               batchCount,
               nearestExpiry: nearestExpiry?.expiryDate || null,
               stockValue,
               status,
          }
     })
}

const statusFilters = [
     "All statuses",
     "In stock",
     "Low stock",
     "Out of stock",
     "Expiry soon",
]

export default function InventoryPage() {
     const router = useRouter()

     const { data: inventoryMedicines = medicines } = useSWR<Medicine[]>(
          ["medicines", undefined],
          () => medicines,
          {
               fallbackData: medicines,
          }
     )

     const [searchTerm, setSearchTerm] = useState("")
     const [categoryFilter, setCategoryFilter] = useState("All categories")
     const [statusFilter, setStatusFilter] = useState("All statuses")

     const [adjustmentOpen, setAdjustmentOpen] = useState(false)
     const [selectedMedicine, setSelectedMedicine] = useState<string | null>(null)
     const [selectedBatchNumber, setSelectedBatchNumber] = useState("")
     const [adjustmentQuantity, setAdjustmentQuantity] = useState("")
     const [adjustmentReason, setAdjustmentReason] = useState("")
     const [adjustmentError, setAdjustmentError] = useState("")

     // Stores stock adjustment records during the current page session.
     const [adjustmentHistory, setAdjustmentHistory] = useState<
          StockAdjustmentRecord[]
     >([])

     const [today, setToday] = useState<Date | null>(null)

     useEffect(() => {
          setToday(new Date())
     }, [])

     if (!today) {
          return (
               <div className="flex items-center justify-center min-h-100">
                    <p className="text-muted-foreground">
                         Loading inventory...
                    </p>
               </div>
          )
     }

     const inventoryData = getInventoryData(today, inventoryMedicines)

     const categories = [
          "All categories",
          ...Array.from(
               new Set(
                    inventoryMedicines.map((medicine) => medicine.category)
               )
          ).sort((a, b) => a.localeCompare(b)),
     ]

     const filteredInventory = inventoryData.filter((item) => {
          const matchesSearch =
               item.brandName.toLowerCase().includes(searchTerm.toLowerCase()) ||
               item.genericName.toLowerCase().includes(searchTerm.toLowerCase()) ||
               item.id.toLowerCase().includes(searchTerm.toLowerCase())

          const matchesCategory =
               categoryFilter === "All categories" ||
               item.category === categoryFilter

          let matchesStatus = true

          if (statusFilter === "In stock") {
               matchesStatus = item.status === "in-stock"
          } else if (statusFilter === "Low stock") {
               matchesStatus = item.status === "low"
          } else if (statusFilter === "Out of stock") {
               matchesStatus = item.status === "out"
          } else if (statusFilter === "Expiry soon") {
               matchesStatus = item.status === "expiry-soon"
          }

          return matchesSearch && matchesCategory && matchesStatus
     })

     const totalMedicines = inventoryData.length

     const inStockCount = inventoryData.filter(
          (item) =>
               item.status === "in-stock" ||
               item.status === "expiry-soon"
     ).length

     const lowStockCount = inventoryData.filter(
          (item) => item.status === "low"
     ).length

     const outOfStockCount = inventoryData.filter(
          (item) => item.status === "out"
     ).length

     const totalStockValue = inventoryData.reduce(
          (sum, item) => sum + item.stockValue,
          0
     )

     function handleAdjust(medicineId: string) {
          const medicineBatches = batches[medicineId] || []

          setSelectedMedicine(medicineId)
          setSelectedBatchNumber(
               medicineBatches[0]?.batchNumber || ""
          )
          setAdjustmentQuantity("")
          setAdjustmentReason("")
          setAdjustmentError("")
          setAdjustmentOpen(true)
     }

     function handleSaveAdjustment() {
          if (!selectedMedicine) {
               setAdjustmentError("Please select a medicine.")
               return
          }

          if (!selectedBatchNumber) {
               setAdjustmentError("Please select a batch.")
               return
          }

          const quantity = Number(adjustmentQuantity)

          if (
               adjustmentQuantity.trim() === "" ||
               !Number.isSafeInteger(quantity) ||
               quantity === 0
          ) {
               setAdjustmentError(
                    "Enter a valid non-zero whole number."
               )
               return
          }

          if (!adjustmentReason.trim()) {
               setAdjustmentError(
                    "Please provide a reason for this adjustment."
               )
               return
          }

          const selectedBatch = (
               batches[selectedMedicine] || []
          ).find(
               (batch) => batch.batchNumber === selectedBatchNumber
          )

          if (!selectedBatch) {
               setAdjustmentError(
                    "The selected batch could not be found."
               )
               return
          }

          const previousQuantity = selectedBatch.quantity
          const updatedQuantity = previousQuantity + quantity

          if (updatedQuantity < 0) {
               setAdjustmentError(
                    "The adjustment cannot reduce stock below zero."
               )
               return
          }

          const medicine = inventoryMedicines.find(
               (item) => item.id === selectedMedicine
          )

          if (!medicine) {
               setAdjustmentError(
                    "The selected medicine could not be found."
               )
               return
          }

          // Create a history record before updating the batch.
          const adjustmentRecord: StockAdjustmentRecord = {
               id: `ADJ-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
               medicineId: selectedMedicine,
               medicineName: medicine.brandName,
               batchNumber: selectedBatchNumber,
               previousQuantity,
               newQuantity: updatedQuantity,
               adjustmentAmount: quantity,
               reason: adjustmentReason.trim(),
               adjustedAt: new Date().toISOString(),
          }

          // Update the batch quantity.
          selectedBatch.quantity = updatedQuantity

          if (selectedBatch.status !== "expired") {
               selectedBatch.status =
                    updatedQuantity === 0 ? "empty" : "active"
          }

          // Save the adjustment record in the current session.
          setAdjustmentHistory((previousHistory) => [
               adjustmentRecord,
               ...previousHistory,
          ])

          setToday(new Date())
          setAdjustmentOpen(false)
     }

     function handleExport() {
          const headers = [
               "Medicine ID",
               "Brand Name",
               "Generic Name",
               "Strength",
               "Dosage Form",
               "Category",
               "Total Stock",
               "Minimum Stock",
               "Batch Count",
               "Nearest Expiry",
               "Stock Value (ETB)",
               "Status",
          ]

          const escapeCsv = (value: string | number | null) => {
               let text = String(value ?? "")

               if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) {
                    text = `'${text}`
               }

               return `"${text.replace(/"/g, '""')}"`
          }

          const rows = filteredInventory.map((item) => [
               item.id,
               item.brandName,
               item.genericName,
               `${item.strength}${item.strengthUnit}`,
               item.dosageForm,
               item.category,
               item.totalStock,
               item.minimumStockLevel,
               item.batchCount,
               item.nearestExpiry || "None",
               item.stockValue,
               item.status === "in-stock"
                    ? "In stock"
                    : item.status === "low"
                         ? "Low stock"
                         : item.status === "out"
                              ? "Out of stock"
                              : "Expiry soon",
          ])

          const csvContent = [
               headers.map(escapeCsv).join(","),
               ...rows.map((row) =>
                    row.map(escapeCsv).join(",")
               ),
          ].join("\r\n")

          const blob = new Blob(
               ["\uFEFF", csvContent],
               { type: "text/csv;charset=utf-8;" }
          )

          const url = URL.createObjectURL(blob)
          const link = document.createElement("a")

          link.href = url
          link.download = `pharmacy-inventory-${new Date()
               .toISOString()
               .slice(0, 10)}.csv`

          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)

          URL.revokeObjectURL(url)
     }

     function getStatusBadge(status: string) {
          switch (status) {
               case "out":
                    return (
                         <Badge variant="destructive">
                              Out of stock
                         </Badge>
                    )

               case "low":
                    return (
                         <Badge variant="warning">
                              Low stock
                         </Badge>
                    )

               case "expiry-soon":
                    return (
                         <Badge variant="warning">
                              Expiry soon
                         </Badge>
                    )

               default:
                    return (
                         <Badge variant="success">
                              In stock
                         </Badge>
                    )
          }
     }

     return (
          <div className="space-y-6">
               <p className="text-muted-foreground">
                    Current stock per medicine, summed from its batches.
               </p>

               <div className="grid gap-4 grid-cols-2 md:grid-cols-5">
                    <Card>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">
                                   All medicines
                              </CardTitle>
                              <Package className="h-4 w-4 text-muted-foreground" />
                         </CardHeader>
                         <CardContent>
                              <div className="text-2xl font-bold">
                                   {totalMedicines}
                              </div>
                         </CardContent>
                    </Card>

                    <Card>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">
                                   In stock
                              </CardTitle>
                              <Package className="h-4 w-4 text-success" />
                         </CardHeader>
                         <CardContent>
                              <div className="text-2xl font-bold text-success">
                                   {inStockCount}
                              </div>
                         </CardContent>
                    </Card>

                    <Card>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">
                                   Low stock
                              </CardTitle>
                              <AlertTriangle className="h-4 w-4 text-warning" />
                         </CardHeader>
                         <CardContent>
                              <div className="text-2xl font-bold text-warning">
                                   {lowStockCount}
                              </div>
                         </CardContent>
                    </Card>

                    <Card>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">
                                   Out of stock
                              </CardTitle>
                              <AlertTriangle className="h-4 w-4 text-destructive" />
                         </CardHeader>
                         <CardContent>
                              <div className="text-2xl font-bold text-destructive">
                                   {outOfStockCount}
                              </div>
                         </CardContent>
                    </Card>

                    <Card>
                         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">
                                   Stock value (cost)
                              </CardTitle>
                              <Package className="h-4 w-4 text-muted-foreground" />
                         </CardHeader>
                         <CardContent>
                              <div className="text-2xl font-bold">
                                   ETB {(totalStockValue / 1000000).toFixed(1)}M
                              </div>
                         </CardContent>
                    </Card>
               </div>

               <div className="flex gap-2">
                    <Button variant="outline" onClick={handleExport}>
                         <Download className="mr-2 h-4 w-4" />
                         Export
                    </Button>

                    <Button onClick={() => router.push("/receiving")}>
                         <Truck className="mr-2 h-4 w-4" />
                         Receive stock
                    </Button>
               </div>

               <Card className="border-muted">
                    <CardHeader>
                         <div className="flex items-center justify-between">
                              <div>
                                   <CardTitle>Inventory</CardTitle>
                                   <CardDescription>
                                        {filteredInventory.length} of {totalMedicines} medicines
                                   </CardDescription>
                              </div>
                         </div>
                    </CardHeader>

                    <CardContent>
                         <div className="flex flex-col sm:flex-row gap-4 mb-6">
                              <div className="relative flex-1">
                                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                                   <Input
                                        placeholder="Search medicine..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-9"
                                   />
                              </div>

                              <Select
                                   value={categoryFilter}
                                   onValueChange={(value) =>
                                        setCategoryFilter(value ?? "All categories")
                                   }
                              >
                                   <SelectTrigger className="w-full sm:w-50">
                                        <Filter className="mr-2 h-4 w-4" />
                                        <SelectValue placeholder="Category" />
                                   </SelectTrigger>

                                   <SelectContent>
                                        {categories.map((category) => (
                                             <SelectItem
                                                  key={category}
                                                  value={category}
                                             >
                                                  {category}
                                             </SelectItem>
                                        ))}
                                   </SelectContent>
                              </Select>

                              <Select
                                   value={statusFilter}
                                   onValueChange={(value) =>
                                        setStatusFilter(value ?? "All statuses")
                                   }
                              >
                                   <SelectTrigger className="w-full sm:w-50">
                                        <SelectValue placeholder="Status" />
                                   </SelectTrigger>

                                   <SelectContent>
                                        {statusFilters.map((status) => (
                                             <SelectItem
                                                  key={status}
                                                  value={status}
                                             >
                                                  {status}
                                             </SelectItem>
                                        ))}
                                   </SelectContent>
                              </Select>
                         </div>

                         <div className="rounded-md border">
                              <Table>
                                   <TableHeader>
                                        <TableRow className="bg-muted/50">
                                             <TableHead className="font-semibold">
                                                  Medicine
                                             </TableHead>
                                             <TableHead className="font-semibold">
                                                  Category
                                             </TableHead>
                                             <TableHead className="font-semibold text-right">
                                                  Total Stock
                                             </TableHead>
                                             <TableHead className="font-semibold text-right">
                                                  Minimum
                                             </TableHead>
                                             <TableHead className="font-semibold text-right">
                                                  Batches
                                             </TableHead>
                                             <TableHead className="font-semibold">
                                                  Nearest Expiry
                                             </TableHead>
                                             <TableHead className="font-semibold text-right">
                                                  Stock Value
                                             </TableHead>
                                             <TableHead className="font-semibold text-center">
                                                  Status
                                             </TableHead>
                                             <TableHead className="font-semibold text-right">
                                                  Actions
                                             </TableHead>
                                        </TableRow>
                                   </TableHeader>

                                   <TableBody>
                                        {filteredInventory.length === 0 ? (
                                             <TableRow>
                                                  <TableCell
                                                       colSpan={9}
                                                       className="text-center py-8 text-muted-foreground"
                                                  >
                                                       No medicines found matching your criteria.
                                                  </TableCell>
                                             </TableRow>
                                        ) : (
                                             filteredInventory.map((item) => (
                                                  <TableRow key={item.id}>
                                                       <TableCell>
                                                            <div>
                                                                 <div className="font-medium">
                                                                      {item.brandName} {item.strength}
                                                                      {item.strengthUnit}
                                                                 </div>
                                                                 <div className="text-sm text-muted-foreground">
                                                                      {item.genericName} · {item.dosageForm}
                                                                 </div>
                                                            </div>
                                                       </TableCell>

                                                       <TableCell>
                                                            <Badge variant="outline">
                                                                 {item.category}
                                                            </Badge>
                                                       </TableCell>

                                                       <TableCell className="text-right font-medium">
                                                            {item.totalStock}
                                                       </TableCell>

                                                       <TableCell className="text-right text-muted-foreground">
                                                            {item.minimumStockLevel}
                                                       </TableCell>

                                                       <TableCell className="text-right">
                                                            {item.batchCount}
                                                       </TableCell>

                                                       <TableCell>
                                                            {item.nearestExpiry ? (
                                                                 new Date(
                                                                      `${item.nearestExpiry}T00:00:00`
                                                                 ).toLocaleDateString("en-US", {
                                                                      year: "numeric",
                                                                      month: "short",
                                                                      day: "numeric",
                                                                 })
                                                            ) : (
                                                                 <span className="text-muted-foreground">
                                                                      None
                                                                 </span>
                                                            )}
                                                       </TableCell>

                                                       <TableCell className="text-right font-medium">
                                                            ETB {item.stockValue.toLocaleString()}
                                                       </TableCell>

                                                       <TableCell className="text-center">
                                                            {getStatusBadge(item.status)}
                                                       </TableCell>

                                                       <TableCell className="text-right">
                                                            <div className="flex justify-end gap-2">
                                                                 <Button
                                                                      variant="ghost"
                                                                      size="sm"
                                                                      onClick={() =>
                                                                           router.push(`/medicines/${item.id}`)
                                                                      }
                                                                 >
                                                                      <Eye className="h-4 w-4" />
                                                                 </Button>

                                                                 <Button
                                                                      variant="ghost"
                                                                      size="sm"
                                                                      onClick={() =>
                                                                           handleAdjust(item.id)
                                                                      }
                                                                 >
                                                                      <Edit className="h-4 w-4" />
                                                                 </Button>
                                                            </div>
                                                       </TableCell>
                                                  </TableRow>
                                             ))
                                        )}
                                   </TableBody>
                              </Table>
                         </div>
                    </CardContent>
               </Card>

               {/* Stock adjustment history */}
               <Card className="border-muted">
                    <CardHeader>
                         <CardTitle>Stock adjustment history</CardTitle>
                         <CardDescription>
                              A record of stock quantity changes made during this session.
                         </CardDescription>
                    </CardHeader>

                    <CardContent>
                         {adjustmentHistory.length === 0 ? (
                              <div className="py-8 text-center text-muted-foreground">
                                   No stock adjustments have been recorded yet.
                              </div>
                         ) : (
                              <div className="rounded-md border overflow-x-auto">
                                   <Table>
                                        <TableHeader>
                                             <TableRow className="bg-muted/50">
                                                  <TableHead>Medicine</TableHead>
                                                  <TableHead>Batch</TableHead>
                                                  <TableHead className="text-right">
                                                       Previous
                                                  </TableHead>
                                                  <TableHead className="text-right">
                                                       Change
                                                  </TableHead>
                                                  <TableHead className="text-right">
                                                       New quantity
                                                  </TableHead>
                                                  <TableHead>Reason</TableHead>
                                                  <TableHead>Date and time</TableHead>
                                             </TableRow>
                                        </TableHeader>

                                        <TableBody>
                                             {adjustmentHistory.map((record) => (
                                                  <TableRow key={record.id}>
                                                       <TableCell>
                                                            <div className="font-medium">
                                                                 {record.medicineName}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                 {record.medicineId}
                                                            </div>
                                                       </TableCell>

                                                       <TableCell>
                                                            {record.batchNumber}
                                                       </TableCell>

                                                       <TableCell className="text-right">
                                                            {record.previousQuantity}
                                                       </TableCell>

                                                       <TableCell className="text-right">
                                                            <span
                                                                 className={
                                                                      record.adjustmentAmount > 0
                                                                           ? "text-success font-medium"
                                                                           : "text-destructive font-medium"
                                                                 }
                                                            >
                                                                 {record.adjustmentAmount > 0
                                                                      ? `+${record.adjustmentAmount}`
                                                                      : record.adjustmentAmount}
                                                            </span>
                                                       </TableCell>

                                                       <TableCell className="text-right font-medium">
                                                            {record.newQuantity}
                                                       </TableCell>

                                                       <TableCell className="max-w-56 whitespace-normal">
                                                            {record.reason}
                                                       </TableCell>

                                                       <TableCell className="whitespace-nowrap">
                                                            {new Date(
                                                                 record.adjustedAt
                                                            ).toLocaleString()}
                                                       </TableCell>
                                                  </TableRow>
                                             ))}
                                        </TableBody>
                                   </Table>
                              </div>
                         )}
                    </CardContent>
               </Card>

               <Dialog
                    open={adjustmentOpen}
                    onOpenChange={setAdjustmentOpen}
               >
                    <DialogContent className="sm:max-w-md bg-background">
                         <DialogHeader>
                              <DialogTitle>Stock adjustment</DialogTitle>
                              <DialogDescription>
                                   Adjust the quantity of a medicine batch. A reason is required.
                              </DialogDescription>
                         </DialogHeader>

                         <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                   <Label>Medicine</Label>
                                   <Input
                                        value={
                                             selectedMedicine
                                                  ? inventoryMedicines.find(
                                                       (medicine) =>
                                                            medicine.id === selectedMedicine
                                                  )?.brandName || ""
                                                  : ""
                                        }
                                        disabled
                                   />
                              </div>

                              <div className="space-y-2">
                                   <Label>Batch</Label>
                                   <Select
                                        value={selectedBatchNumber}
                                        onValueChange={(value) =>
                                             setSelectedBatchNumber(value ?? "")
                                        }
                                   >
                                        <SelectTrigger className="w-full">
                                             <SelectValue placeholder="Select batch" />
                                        </SelectTrigger>

                                        <SelectContent
                                             side="bottom"
                                             align="start"
                                             className="max-h-48 overflow-y-auto"
                                        >
                                             {(selectedMedicine
                                                  ? batches[selectedMedicine] || []
                                                  : []
                                             ).map((batch) => (
                                                  <SelectItem
                                                       key={batch.batchNumber}
                                                       value={batch.batchNumber}
                                                  >
                                                       {batch.batchNumber} ({batch.quantity} units)
                                                  </SelectItem>
                                             ))}
                                        </SelectContent>
                                   </Select>
                              </div>

                              <div className="space-y-2">
                                   <Label>Adjustment quantity</Label>
                                   <Input
                                        type="number"
                                        step="1"
                                        placeholder="e.g., -5 or 10"
                                        value={adjustmentQuantity}
                                        onChange={(e) =>
                                             setAdjustmentQuantity(e.target.value)
                                        }
                                   />
                                   <p className="text-xs text-muted-foreground">
                                        Use a positive number to add stock and a negative number to remove stock.
                                   </p>
                              </div>

                              <div className="space-y-2">
                                   <Label>Reason (required)</Label>
                                   <Textarea
                                        placeholder="e.g., Damaged, expired write-off, found during audit"
                                        value={adjustmentReason}
                                        onChange={(e) =>
                                             setAdjustmentReason(e.target.value)
                                        }
                                   />
                              </div>

                              {adjustmentError && (
                                   <p className="text-sm text-destructive">
                                        {adjustmentError}
                                   </p>
                              )}
                         </div>

                         <div className="flex justify-end gap-2">
                              <Button
                                   variant="outline"
                                   onClick={() => setAdjustmentOpen(false)}
                              >
                                   Cancel
                              </Button>

                              <Button onClick={handleSaveAdjustment}>
                                   Save adjustment
                              </Button>
                         </div>
                    </DialogContent>
               </Dialog>
          </div>
     )
}
