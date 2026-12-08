
"use client"

import { useEffect, useState } from "react"

import {
     purchaseOrders,
     suppliers,
     medicines,
     batches,
} from "@/lib/mock-data"

import {
     PackageCheck,
     Truck,
     CalendarDays,
     ClipboardList,
     AlertCircle,
     CheckCircle2,
     ArrowLeft,
} from "lucide-react"

import {
     Card,
     CardContent,
     CardDescription,
     CardHeader,
     CardTitle,
} from "@/components/ui/card"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface ReceiptItem {
     quantity: number
     batchNumber: string
     expiryDate: string
}

function getLocalDate() {
     const date = new Date()

     const year = date.getFullYear()
     const month = String(date.getMonth() + 1).padStart(2, "0")
     const day = String(date.getDate()).padStart(2, "0")

     return `${year}-${month}-${day}`
}

export default function ReceivingPage() {
     const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)

     const [receiptItems, setReceiptItems] = useState<
          Record<string, ReceiptItem>
     >({})

     const [today, setToday] = useState("")
     const [successMessage, setSuccessMessage] = useState("")
     const [errorMessage, setErrorMessage] = useState("")
     const [refreshCount, setRefreshCount] = useState(0)

     useEffect(() => {
          setToday(getLocalDate())
     }, [])

     // only submitted and partially received orders can be received
     const eligibleOrders = purchaseOrders.filter(
          (order) =>
               order.status === "submitted" ||
               order.status === "partially_received"
     )

     const selectedOrder = purchaseOrders.find(
          (order) => order.id === selectedOrderId
     )

     const selectedSupplier = selectedOrder
          ? suppliers.find(
               (supplier) => supplier.id === selectedOrder.supplierId
          )
          : undefined

     function getMedicineName(medicineId: string) {
          const medicine = medicines.find(
               (medicine) => medicine.id === medicineId
          )

          return medicine
               ? `${medicine.brandName} (${medicine.genericName})`
               : "Unknown medicine"
     }

     function getRemainingQuantity(
          orderedQuantity: number,
          receivedQuantity: number
     ) {
          return orderedQuantity - receivedQuantity
     }

     // handle purchase order selection
     function handleSelectOrder(orderId: string | null) {
          setSuccessMessage("")
          setErrorMessage("")

          if (!orderId) {
               setSelectedOrderId(null)
               setReceiptItems({})
               return
          }

          setSelectedOrderId(orderId)

          const order = purchaseOrders.find(
               (item) => item.id === orderId
          )

          if (!order) {
               setReceiptItems({})
               return
          }

          const initialItems: Record<string, ReceiptItem> = {}

          order.items.forEach((item) => {
               const remaining = getRemainingQuantity(
                    item.quantity,
                    item.receivedQuantity
               )

               if (remaining > 0) {
                    initialItems[item.medicineId] = {
                         quantity: 0,
                         batchNumber: "",
                         expiryDate: "",
                    }
               }
          })

          setReceiptItems(initialItems)
     }

     // update the quantity, batch number or expiry date
     function handleReceiptChange(
          medicineId: string,
          field: keyof ReceiptItem,
          value: string
     ) {
          setReceiptItems((previous) => ({
               ...previous,
               [medicineId]: {
                    ...previous[medicineId],
                    [field]:
                         field === "quantity"
                              ? Number(value)
                              : value,
               },
          }))
     }

     // validate and confirm received stock
     function handleConfirmReceiving() {
          setSuccessMessage("")
          setErrorMessage("")

          if (!today) {
               setErrorMessage("Please wait for the date to load.")
               return
          }

          if (!selectedOrder) {
               setErrorMessage("Please select a purchase order.")
               return
          }

          const itemsToReceive = selectedOrder.items.filter(
               (item) =>
                    (receiptItems[item.medicineId]?.quantity ?? 0) > 0
          )

          if (itemsToReceive.length === 0) {
               setErrorMessage(
                    "Enter a received quantity for at least one medicine."
               )
               return
          }

          // validate every item before changing inventory
          for (const item of itemsToReceive) {
               const receipt = receiptItems[item.medicineId]

               const remaining = getRemainingQuantity(
                    item.quantity,
                    item.receivedQuantity
               )

               if (
                    !Number.isInteger(receipt.quantity) ||
                    receipt.quantity <= 0
               ) {
                    setErrorMessage(
                         `Enter a valid whole-number quantity for ${getMedicineName(item.medicineId)}.`
                    )
                    return
               }

               if (receipt.quantity > remaining) {
                    setErrorMessage(
                         `You cannot receive more than the remaining quantity for ${getMedicineName(item.medicineId)}. Remaining: ${remaining}.`
                    )
                    return
               }

               if (!receipt.batchNumber.trim()) {
                    setErrorMessage(
                         `Enter a batch number for ${getMedicineName(item.medicineId)}.`
                    )
                    return
               }

               if (!receipt.expiryDate) {
                    setErrorMessage(
                         `Enter an expiry date for ${getMedicineName(item.medicineId)}.`
                    )
                    return
               }

               if (receipt.expiryDate <= today) {
                    setErrorMessage(
                         `The expiry date for ${getMedicineName(item.medicineId)} must be in the future.`
                    )
                    return
               }

               const existingBatches = batches[item.medicineId] || []

               const duplicateBatch = existingBatches.some(
                    (batch) =>
                         batch.batchNumber.toLowerCase() ===
                         receipt.batchNumber.trim().toLowerCase()
               )

               if (duplicateBatch) {
                    setErrorMessage(
                         `Batch number ${receipt.batchNumber} already exists for ${getMedicineName(item.medicineId)}.`
                    )
                    return
               }
          }

          // add the received batches to inventory
          for (const item of itemsToReceive) {
               const receipt = receiptItems[item.medicineId]

               if (!batches[item.medicineId]) {
                    batches[item.medicineId] = []
               }

               batches[item.medicineId].push({
                    batchNumber: receipt.batchNumber.trim(),
                    expiryDate: receipt.expiryDate,
                    quantity: receipt.quantity,
                    receivedDate: today,
                    supplier: selectedSupplier?.name ?? "Unknown supplier",
                    status: "active",
               })

               // update the quantity received on the purchase order.
               item.receivedQuantity += receipt.quantity
          }

          // update purchase order status.
          const allItemsReceived = selectedOrder.items.every(
               (item) => item.receivedQuantity >= item.quantity
          )

          selectedOrder.status = allItemsReceived
               ? "received"
               : "partially_received"

          setRefreshCount((previous) => previous + 1)

          setSuccessMessage(
               `Stock successfully received for ${selectedOrder.id}. Inventory has been updated.`
          )

          setSelectedOrderId(null)
          setReceiptItems({})
     }

     // summary values for the selected order
     const totalOrdered = selectedOrder
          ? selectedOrder.items.reduce(
               (total, item) => total + item.quantity,
               0
          )
          : 0

     const totalReceived = selectedOrder
          ? selectedOrder.items.reduce(
               (total, item) => total + item.receivedQuantity,
               0
          )
          : 0

     const totalRemaining = totalOrdered - totalReceived

     return (
          <div className="space-y-6">

               {/* Page heading */}
               <div>
                    <div className="flex items-center gap-2">
                         <PackageCheck className="h-6 w-6 text-primary" />

                         <h1 className="text-2xl font-bold tracking-tight">
                              Stock Receiving
                         </h1>
                    </div>

                    <p className="mt-1 text-sm text-muted-foreground">
                         Receive delivered medicines from submitted purchase orders
                         and update inventory.
                    </p>
               </div>

               {/* Success message */}
               {successMessage && (
                    <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-green-800">
                         <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />

                         <p className="text-sm">{successMessage}</p>
                    </div>
               )}

               {/* Error message */}
               {errorMessage && (
                    <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
                         <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

                         <p className="text-sm">{errorMessage}</p>
                    </div>
               )}

               {/* Summary cards */}
               <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                    <Card>
                         <CardContent className="flex items-center justify-between p-5">
                              <div>
                                   <p className="text-sm text-muted-foreground">
                                        Pending Orders
                                   </p>

                                   <p className="mt-2 text-2xl font-bold">
                                        {eligibleOrders.length}
                                   </p>
                              </div>

                              <ClipboardList className="h-8 w-8 text-muted-foreground" />
                         </CardContent>
                    </Card>

                    <Card>
                         <CardContent className="flex items-center justify-between p-5">
                              <div>
                                   <p className="text-sm text-muted-foreground">
                                        Ordered Units
                                   </p>

                                   <p className="mt-2 text-2xl font-bold">
                                        {totalOrdered}
                                   </p>
                              </div>

                              <PackageCheck className="h-8 w-8 text-muted-foreground" />
                         </CardContent>
                    </Card>

                    <Card>
                         <CardContent className="flex items-center justify-between p-5">
                              <div>
                                   <p className="text-sm text-muted-foreground">
                                        Received Units
                                   </p>

                                   <p className="mt-2 text-2xl font-bold text-green-600">
                                        {totalReceived}
                                   </p>
                              </div>

                              <Truck className="h-8 w-8 text-green-600" />
                         </CardContent>
                    </Card>

                    <Card>
                         <CardContent className="flex items-center justify-between p-5">
                              <div>
                                   <p className="text-sm text-muted-foreground">
                                        Remaining Units
                                   </p>

                                   <p className="mt-2 text-2xl font-bold text-amber-600">
                                        {totalRemaining}
                                   </p>
                              </div>

                              <CalendarDays className="h-8 w-8 text-amber-600" />
                         </CardContent>
                    </Card>

               </div>

               {/* Receiving form */}
               <Card>
                    <CardHeader>
                         <CardTitle>Select Purchase Order</CardTitle>

                         <CardDescription>
                              Only submitted and partially received purchase orders
                              can be received.
                         </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-5">

                         {/* Purchase order dropdown */}
                         <div className="space-y-2">
                              <Label htmlFor="purchase-order">
                                   Purchase Order
                              </Label>

                              <select
                                   id="purchase-order"
                                   value={selectedOrderId ?? ""}
                                   onChange={(event) =>
                                        handleSelectOrder(event.target.value || null)
                                   }
                                   className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                              >
                                   <option value="" disabled>
                                        Select a purchase order
                                   </option>

                                   {eligibleOrders.map((order) => {
                                        const supplier = suppliers.find(
                                             (item) => item.id === order.supplierId
                                        )

                                        return (
                                             <option
                                                  key={order.id}
                                                  value={order.id}
                                             >
                                                  {order.id} - {supplier?.name ?? "Unknown supplier"}
                                             </option>
                                        )
                                   })}
                              </select>
                         </div>

                         {/* Empty state */}
                         {eligibleOrders.length === 0 && (
                              <div className="rounded-lg border border-dashed p-8 text-center">
                                   <PackageCheck className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

                                   <p className="font-medium">
                                        No pending purchase orders
                                   </p>

                                   <p className="mt-1 text-sm text-muted-foreground">
                                        Submitted purchase orders will appear here.
                                   </p>
                              </div>
                         )}

                         {/* Selected purchase order details */}
                         {selectedOrder && (
                              <div className="space-y-5">

                                   <Separator />

                                   <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                                        <div>
                                             <p className="text-sm text-muted-foreground">
                                                  Purchase Order
                                             </p>

                                             <p className="font-semibold">
                                                  {selectedOrder.id}
                                             </p>
                                        </div>

                                        <div>
                                             <p className="text-sm text-muted-foreground">
                                                  Supplier
                                             </p>

                                             <p className="font-semibold">
                                                  {selectedSupplier?.name ?? "Unknown supplier"}
                                             </p>
                                        </div>

                                        <div>
                                             <p className="text-sm text-muted-foreground">
                                                  Expected Delivery
                                             </p>

                                             <p className="font-semibold">
                                                  {selectedOrder.expectedDeliveryDate}
                                             </p>
                                        </div>

                                   </div>

                                   <div className="flex flex-wrap items-center gap-2">
                                        <Badge
                                             variant={
                                                  selectedOrder.status === "partially_received"
                                                       ? "secondary"
                                                       : "default"
                                             }
                                        >
                                             {selectedOrder.status.replaceAll("_", " ")}
                                        </Badge>

                                        <span className="text-sm text-muted-foreground">
                                             {totalReceived} of {totalOrdered} units received
                                        </span>
                                   </div>

                                   <Separator />

                                   {/* Medicine receiving items */}
                                   <div>
                                        <h3 className="mb-3 font-semibold">
                                             Medicines to Receive
                                        </h3>

                                        <div className="space-y-5">

                                             {selectedOrder.items.map((item) => {
                                                  const remaining = getRemainingQuantity(
                                                       item.quantity,
                                                       item.receivedQuantity
                                                  )

                                                  const receipt = receiptItems[item.medicineId]

                                                  return (
                                                       <div
                                                            key={item.medicineId}
                                                            className="rounded-lg border p-4"
                                                       >

                                                            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">

                                                                 <div>
                                                                      <p className="font-semibold">
                                                                           {getMedicineName(item.medicineId)}
                                                                      </p>

                                                                      <p className="mt-1 text-sm text-muted-foreground">
                                                                           {item.medicineId}
                                                                      </p>
                                                                 </div>

                                                                 {remaining === 0 ? (
                                                                      <Badge className="bg-green-600">
                                                                           Fully Received
                                                                      </Badge>
                                                                 ) : (
                                                                      <Badge variant="secondary">
                                                                           {remaining} remaining
                                                                      </Badge>
                                                                 )}

                                                            </div>

                                                            {/* Quantity summary */}
                                                            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">

                                                                 <div className="rounded-md bg-muted/50 p-3">
                                                                      <p className="text-xs text-muted-foreground">
                                                                           Ordered
                                                                      </p>

                                                                      <p className="mt-1 font-semibold">
                                                                           {item.quantity}
                                                                      </p>
                                                                 </div>

                                                                 <div className="rounded-md bg-muted/50 p-3">
                                                                      <p className="text-xs text-muted-foreground">
                                                                           Previously Received
                                                                      </p>

                                                                      <p className="mt-1 font-semibold">
                                                                           {item.receivedQuantity}
                                                                      </p>
                                                                 </div>

                                                                 <div className="rounded-md bg-muted/50 p-3">
                                                                      <p className="text-xs text-muted-foreground">
                                                                           Remaining
                                                                      </p>

                                                                      <p className="mt-1 font-semibold">
                                                                           {remaining}
                                                                      </p>
                                                                 </div>

                                                            </div>

                                                            {/* Receiving inputs */}
                                                            {remaining > 0 && receipt && (
                                                                 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                                                                      <div className="space-y-2">
                                                                           <Label>Received Quantity</Label>

                                                                           <Input
                                                                                type="number"
                                                                                min="0"
                                                                                max={remaining}
                                                                                step="1"
                                                                                value={receipt.quantity}
                                                                                onChange={(event) =>
                                                                                     handleReceiptChange(
                                                                                          item.medicineId,
                                                                                          "quantity",
                                                                                          event.target.value
                                                                                     )
                                                                                }
                                                                           />

                                                                           <p className="text-xs text-muted-foreground">
                                                                                Maximum: {remaining}
                                                                           </p>
                                                                      </div>

                                                                      <div className="space-y-2">
                                                                           <Label>Batch / Lot Number</Label>

                                                                           <Input
                                                                                placeholder="e.g. AMX-2026-001"
                                                                                value={receipt.batchNumber}
                                                                                onChange={(event) =>
                                                                                     handleReceiptChange(
                                                                                          item.medicineId,
                                                                                          "batchNumber",
                                                                                          event.target.value
                                                                                     )
                                                                                }
                                                                           />
                                                                      </div>

                                                                      <div className="space-y-2">
                                                                           <Label>Expiry Date</Label>

                                                                           <Input
                                                                                type="date"
                                                                                min={today || undefined}
                                                                                value={receipt.expiryDate}
                                                                                onChange={(event) =>
                                                                                     handleReceiptChange(
                                                                                          item.medicineId,
                                                                                          "expiryDate",
                                                                                          event.target.value
                                                                                     )
                                                                                }
                                                                           />
                                                                      </div>

                                                                 </div>
                                                            )}

                                                       </div>
                                                  )
                                             })}

                                        </div>
                                   </div>

                                   <Separator />

                                   {/* Form actions */}
                                   <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

                                        <Button
                                             variant="outline"
                                             onClick={() => handleSelectOrder(null)}
                                        >
                                             <ArrowLeft className="mr-2 h-4 w-4" />
                                             Cancel
                                        </Button>

                                        <Button
                                             onClick={handleConfirmReceiving}
                                             disabled={!today}
                                        >
                                             <PackageCheck className="mr-2 h-4 w-4" />
                                             Confirm Receiving
                                        </Button>

                                   </div>

                              </div>
                         )}

                    </CardContent>
               </Card>

               {/* rerender after updating shared mock data */}
               <div className="sr-only" aria-hidden="true">
                    {refreshCount}
               </div>

          </div>
     )
}
