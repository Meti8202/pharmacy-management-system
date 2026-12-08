
"use client"

import { useState } from "react"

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
import { Label } from "@/components/ui/label"

import {
     Dialog,
     DialogContent,
     DialogDescription,
     DialogHeader,
     DialogTitle,
     DialogFooter,
} from "@/components/ui/dialog"

import {
     purchaseOrders as mockPurchaseOrders,
     suppliers,
     medicines,
     type PurchaseOrder,
     type PurchaseOrderItem,
} from "@/lib/mock-data"

import { Plus, Trash2, Eye } from "lucide-react"

export default function PurchaseOrdersPage() {
     const [purchaseOrderList, setPurchaseOrderList] =
          useState<PurchaseOrder[]>([...mockPurchaseOrders])

     const [dialogOpen, setDialogOpen] = useState(false)

     // Stores the purchase order currently being viewed
     const [selectedOrder, setSelectedOrder] =
          useState<PurchaseOrder | null>(null)

     const [supplierId, setSupplierId] = useState("")

     const [expectedDeliveryDate, setExpectedDeliveryDate] =
          useState("")

     const [items, setItems] = useState<PurchaseOrderItem[]>([
          {
               medicineId: "",
               quantity: 1,
               unitPrice: 0,
               receivedQuantity: 0,
          },
     ])

     const activeSuppliers = suppliers.filter(
          (supplier) => supplier.status === "active"
     )

     // Calculate the total value of an order
     function calculateTotal(orderItems: PurchaseOrderItem[]) {
          return orderItems.reduce(
               (sum, item) => sum + item.quantity * item.unitPrice,
               0
          )
     }

     const orderTotal = calculateTotal(items)

     // Add another medicine row
     function addMedicineRow() {
          setItems([
               ...items,
               {
                    medicineId: "",
                    quantity: 1,
                    unitPrice: 0,
                    receivedQuantity: 0,
               },
          ])
     }

     // Update a medicine row
     function updateItem(
          index: number,
          field: keyof PurchaseOrderItem,
          value: string
     ) {
          const updatedItems = [...items]

          if (field === "medicineId") {
               const selectedMedicine = medicines.find(
                    (medicine) => medicine.id === value
               )

               updatedItems[index] = {
                    ...updatedItems[index],
                    medicineId: value,
                    unitPrice: selectedMedicine?.purchasePrice ?? 0,
               }
          } else if (field === "quantity") {
               updatedItems[index] = {
                    ...updatedItems[index],
                    quantity: Number(value),
               }
          } else if (field === "unitPrice") {
               updatedItems[index] = {
                    ...updatedItems[index],
                    unitPrice: Number(value),
               }
          }

          setItems(updatedItems)
     }

     // Remove a medicine row
     function removeMedicineRow(index: number) {
          setItems(items.filter((_, i) => i !== index))
     }

     // Reset the form
     function resetForm() {
          setSupplierId("")
          setExpectedDeliveryDate("")
          setItems([
               {
                    medicineId: "",
                    quantity: 1,
                    unitPrice: 0,
                    receivedQuantity: 0,
               },
          ])
     }

     // Create a purchase order
     function handleCreateOrder(status: "draft" | "submitted") {
          const validItems = items.filter(
               (item) =>
                    item.medicineId &&
                    item.quantity > 0 &&
                    item.unitPrice >= 0 &&
                    Number.isFinite(item.quantity) &&
                    Number.isFinite(item.unitPrice)
          )

          if (!supplierId) {
               alert("Please select a supplier.")
               return
          }

          if (!expectedDeliveryDate) {
               alert("Please select an expected delivery date.")
               return
          }

          if (validItems.length === 0) {
               alert("Please add at least one valid medicine.")
               return
          }

          // Generate the next purchase order ID
          const nextNumber =
               Math.max(
                    0,
                    ...mockPurchaseOrders.map((order) =>
                         Number(order.id.replace("PO-", "")) || 0
                    )
               ) + 1

          const newOrder: PurchaseOrder = {
               id: `PO-${String(nextNumber).padStart(3, "0")}`,
               supplierId,
               orderDate: new Date().toLocaleDateString("en-CA"),
               expectedDeliveryDate,
               status,
               items: validItems.map((item) => ({
                    ...item,
                    receivedQuantity: 0,
               })),
          }

          // Add the order to the shared mock data
          mockPurchaseOrders.unshift(newOrder)

          // Update the page so the new order appears immediately
          setPurchaseOrderList([...mockPurchaseOrders])

          resetForm()
          setDialogOpen(false)
     }

     // Choose a badge style based on order status
     function getStatusVariant(status: string) {
          switch (status) {
               case "submitted":
                    return "default"
               case "received":
                    return "success"
               case "partially_received":
                    return "warning"
               case "cancelled":
                    return "destructive"
               default:
                    return "secondary"
          }
     }

     // Make status easier to read
     function formatStatus(status: string) {
          return status
               .split("_")
               .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
               .join(" ")
     }

     // Add supplier names and totals to the orders
     const ordersWithDetails = purchaseOrderList.map((order) => {
          const supplier = suppliers.find(
               (s) => s.id === order.supplierId
          )

          const total = calculateTotal(order.items)

          return {
               ...order,
               supplierName: supplier?.name ?? "Unknown supplier",
               total,
          }
     })

     // Find the supplier of the selected order
     const selectedSupplier = selectedOrder
          ? suppliers.find(
               (supplier) => supplier.id === selectedOrder.supplierId
          )
          : undefined

     return (
          <div className="space-y-6">
               <p className="text-muted-foreground">
                    Create and manage orders placed with medicine suppliers.
               </p>

               <Card className="border-muted">
                    <CardHeader>
                         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                              <div>
                                   <CardTitle>Purchase Orders</CardTitle>
                                   <CardDescription>
                                        {ordersWithDetails.length} purchase orders
                                   </CardDescription>
                              </div>

                              <Button onClick={() => setDialogOpen(true)}>
                                   <Plus className="mr-2 h-4 w-4" />
                                   Create Purchase Order
                              </Button>
                         </div>
                    </CardHeader>

                    <CardContent>
                         <div className="rounded-md border">
                              <Table>
                                   <TableHeader>
                                        <TableRow className="bg-muted/50">
                                             <TableHead className="font-semibold">
                                                  Order ID
                                             </TableHead>

                                             <TableHead className="font-semibold">
                                                  Supplier
                                             </TableHead>

                                             <TableHead className="font-semibold">
                                                  Order Date
                                             </TableHead>

                                             <TableHead className="font-semibold">
                                                  Expected Delivery
                                             </TableHead>

                                             <TableHead className="font-semibold text-center">
                                                  Items
                                             </TableHead>

                                             <TableHead className="font-semibold text-right">
                                                  Total
                                             </TableHead>

                                             <TableHead className="font-semibold text-center">
                                                  Status
                                             </TableHead>

                                             <TableHead className="font-semibold text-center">
                                                  Actions
                                             </TableHead>
                                        </TableRow>
                                   </TableHeader>

                                   <TableBody>
                                        {ordersWithDetails.length === 0 ? (
                                             <TableRow>
                                                  <TableCell
                                                       colSpan={8}
                                                       className="py-8 text-center text-muted-foreground"
                                                  >
                                                       No purchase orders found.
                                                  </TableCell>
                                             </TableRow>
                                        ) : (
                                             ordersWithDetails.map((order) => (
                                                  <TableRow key={order.id}>
                                                       <TableCell className="font-mono text-xs">
                                                            {order.id}
                                                       </TableCell>

                                                       <TableCell className="font-medium">
                                                            {order.supplierName}
                                                       </TableCell>

                                                       <TableCell>
                                                            {order.orderDate}
                                                       </TableCell>

                                                       <TableCell>
                                                            {order.expectedDeliveryDate}
                                                       </TableCell>

                                                       <TableCell className="text-center">
                                                            {order.items.length}
                                                       </TableCell>

                                                       <TableCell className="text-right font-medium">
                                                            {order.total.toFixed(2)}
                                                       </TableCell>

                                                       <TableCell className="text-center">
                                                            <Badge
                                                                 variant={
                                                                      getStatusVariant(order.status) as
                                                                      | "default"
                                                                      | "success"
                                                                      | "warning"
                                                                      | "destructive"
                                                                      | "secondary"
                                                                 }
                                                            >
                                                                 {formatStatus(order.status)}
                                                            </Badge>
                                                       </TableCell>

                                                       <TableCell className="text-center">
                                                            <Button
                                                                 variant="outline"
                                                                 size="sm"
                                                                 onClick={() =>
                                                                      setSelectedOrder(order)
                                                                 }
                                                            >
                                                                 <Eye className="mr-2 h-4 w-4" />
                                                                 View
                                                            </Button>
                                                       </TableCell>
                                                  </TableRow>
                                             ))
                                        )}
                                   </TableBody>
                              </Table>
                         </div>
                    </CardContent>
               </Card>

               {/* Create Purchase Order Dialog */}
               <Dialog
                    open={dialogOpen}
                    onOpenChange={(open) => {
                         setDialogOpen(open)

                         if (!open) {
                              resetForm()
                         }
                    }}
               >
                    <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-background">
                         <DialogHeader>
                              <DialogTitle>Create Purchase Order</DialogTitle>
                              <DialogDescription>
                                   Select a supplier and add the medicines you want to order.
                              </DialogDescription>
                         </DialogHeader>

                         <div className="space-y-5">
                              {/* Supplier */}
                              <div className="space-y-2">
                                   <Label htmlFor="supplier">
                                        Supplier
                                   </Label>

                                   <select
                                        id="supplier"
                                        value={supplierId}
                                        onChange={(e) =>
                                             setSupplierId(e.target.value)
                                        }
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                   >
                                        <option value="">
                                             Select a supplier
                                        </option>

                                        {activeSuppliers.map((supplier) => (
                                             <option
                                                  key={supplier.id}
                                                  value={supplier.id}
                                             >
                                                  {supplier.name}
                                             </option>
                                        ))}
                                   </select>
                              </div>

                              {/* Expected Delivery Date */}
                              <div className="space-y-2">
                                   <Label htmlFor="deliveryDate">
                                        Expected Delivery Date
                                   </Label>

                                   <Input
                                        id="deliveryDate"
                                        type="date"
                                        value={expectedDeliveryDate}
                                        onChange={(e) =>
                                             setExpectedDeliveryDate(e.target.value)
                                        }
                                   />
                              </div>

                              {/* Medicine Items */}
                              <div className="space-y-3">
                                   <div className="flex items-center justify-between">
                                        <Label>Order Items</Label>

                                        <Button
                                             type="button"
                                             variant="outline"
                                             size="sm"
                                             onClick={addMedicineRow}
                                        >
                                             <Plus className="mr-2 h-4 w-4" />
                                             Add Medicine
                                        </Button>
                                   </div>

                                   {items.map((item, index) => (
                                        <div
                                             key={index}
                                             className="grid grid-cols-1 sm:grid-cols-12 gap-3 rounded-md border p-3"
                                        >
                                             <div className="sm:col-span-5 space-y-2">
                                                  <Label>Medicine</Label>

                                                  <select
                                                       value={item.medicineId}
                                                       onChange={(e) =>
                                                            updateItem(
                                                                 index,
                                                                 "medicineId",
                                                                 e.target.value
                                                            )
                                                       }
                                                       className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                  >
                                                       <option value="">
                                                            Select medicine
                                                       </option>

                                                       {medicines.map((medicine) => (
                                                            <option
                                                                 key={medicine.id}
                                                                 value={medicine.id}
                                                            >
                                                                 {medicine.brandName} ({medicine.id})
                                                            </option>
                                                       ))}
                                                  </select>
                                             </div>

                                             <div className="sm:col-span-2 space-y-2">
                                                  <Label>Quantity</Label>

                                                  <Input
                                                       type="number"
                                                       min="1"
                                                       value={item.quantity}
                                                       onChange={(e) =>
                                                            updateItem(
                                                                 index,
                                                                 "quantity",
                                                                 e.target.value
                                                            )
                                                       }
                                                  />
                                             </div>

                                             <div className="sm:col-span-3 space-y-2">
                                                  <Label>Unit Price</Label>

                                                  <Input
                                                       type="number"
                                                       min="0"
                                                       step="0.01"
                                                       value={item.unitPrice}
                                                       onChange={(e) =>
                                                            updateItem(
                                                                 index,
                                                                 "unitPrice",
                                                                 e.target.value
                                                            )
                                                       }
                                                  />
                                             </div>

                                             <div className="sm:col-span-2 flex items-end">
                                                  <Button
                                                       type="button"
                                                       variant="ghost"
                                                       size="icon"
                                                       disabled={items.length === 1}
                                                       onClick={() =>
                                                            removeMedicineRow(index)
                                                       }
                                                  >
                                                       <Trash2 className="h-4 w-4 text-destructive" />
                                                  </Button>
                                             </div>

                                             <div className="sm:col-span-12 text-right text-sm text-muted-foreground">
                                                  Subtotal:{" "}
                                                  {(item.quantity * item.unitPrice).toFixed(2)}
                                             </div>
                                        </div>
                                   ))}
                              </div>

                              {/* Order Total */}
                              <div className="flex justify-between border-t pt-4">
                                   <span className="font-semibold">
                                        Order Total
                                   </span>

                                   <span className="text-lg font-bold">
                                        {orderTotal.toFixed(2)}
                                   </span>
                              </div>
                         </div>

                         <DialogFooter className="flex-col sm:flex-row gap-2">
                              <Button
                                   variant="outline"
                                   onClick={() => handleCreateOrder("draft")}
                              >
                                   Save as Draft
                              </Button>

                              <Button
                                   onClick={() => handleCreateOrder("submitted")}
                              >
                                   Submit Order
                              </Button>
                         </DialogFooter>
                    </DialogContent>
               </Dialog>

               {/* Purchase Order Details Dialog */}
               <Dialog
                    open={selectedOrder !== null}
                    onOpenChange={(open) => {
                         if (!open) {
                              setSelectedOrder(null)
                         }
                    }}
               >
                    <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-background">
                         <DialogHeader>
                              <DialogTitle>
                                   Purchase Order Details
                              </DialogTitle>

                              <DialogDescription>
                                   View the information and medicines included in this purchase order.
                              </DialogDescription>
                         </DialogHeader>

                         {selectedOrder && (
                              <div className="space-y-6">
                                   {/* Order Information */}
                                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                             <p className="text-sm text-muted-foreground">
                                                  Order ID
                                             </p>
                                             <p className="font-medium font-mono">
                                                  {selectedOrder.id}
                                             </p>
                                        </div>

                                        <div>
                                             <p className="text-sm text-muted-foreground">
                                                  Supplier
                                             </p>
                                             <p className="font-medium">
                                                  {selectedSupplier?.name ?? "Unknown supplier"}
                                             </p>
                                        </div>

                                        <div>
                                             <p className="text-sm text-muted-foreground">
                                                  Order Date
                                             </p>
                                             <p className="font-medium">
                                                  {selectedOrder.orderDate}
                                             </p>
                                        </div>

                                        <div>
                                             <p className="text-sm text-muted-foreground">
                                                  Expected Delivery Date
                                             </p>
                                             <p className="font-medium">
                                                  {selectedOrder.expectedDeliveryDate}
                                             </p>
                                        </div>

                                        <div>
                                             <p className="text-sm text-muted-foreground">
                                                  Status
                                             </p>
                                             <Badge
                                                  variant={
                                                       getStatusVariant(selectedOrder.status) as
                                                       | "default"
                                                       | "success"
                                                       | "warning"
                                                       | "destructive"
                                                       | "secondary"
                                                  }
                                             >
                                                  {formatStatus(selectedOrder.status)}
                                             </Badge>
                                        </div>
                                   </div>

                                   {/* Ordered Medicines */}
                                   <div className="space-y-3">
                                        <h3 className="font-semibold">
                                             Ordered Medicines
                                        </h3>

                                        <div className="rounded-md border">
                                             <Table>
                                                  <TableHeader>
                                                       <TableRow className="bg-muted/50">
                                                            <TableHead>
                                                                 Medicine
                                                            </TableHead>

                                                            <TableHead className="text-center">
                                                                 Quantity
                                                            </TableHead>

                                                            <TableHead className="text-right">
                                                                 Unit Price
                                                            </TableHead>

                                                            <TableHead className="text-right">
                                                                 Subtotal
                                                            </TableHead>
                                                       </TableRow>
                                                  </TableHeader>

                                                  <TableBody>
                                                       {selectedOrder.items.map((item, index) => {
                                                            const medicine = medicines.find(
                                                                 (m) => m.id === item.medicineId
                                                            )

                                                            return (
                                                                 <TableRow key={`${item.medicineId}-${index}`}>
                                                                      <TableCell>
                                                                           <div className="font-medium">
                                                                                {medicine?.brandName ?? "Unknown medicine"}
                                                                           </div>
                                                                           <div className="text-xs text-muted-foreground">
                                                                                {item.medicineId}
                                                                           </div>
                                                                      </TableCell>

                                                                      <TableCell className="text-center">
                                                                           {item.quantity}
                                                                      </TableCell>

                                                                      <TableCell className="text-right">
                                                                           {item.unitPrice.toFixed(2)}
                                                                      </TableCell>

                                                                      <TableCell className="text-right font-medium">
                                                                           {(item.quantity * item.unitPrice).toFixed(2)}
                                                                      </TableCell>
                                                                 </TableRow>
                                                            )
                                                       })}
                                                  </TableBody>
                                             </Table>
                                        </div>
                                   </div>

                                   {/* Order Total */}
                                   <div className="flex justify-between border-t pt-4">
                                        <span className="font-semibold">
                                             Total Amount
                                        </span>

                                        <span className="text-lg font-bold">
                                             {calculateTotal(selectedOrder.items).toFixed(2)}
                                        </span>
                                   </div>
                              </div>
                         )}

                         <DialogFooter>
                              <Button
                                   variant="outline"
                                   onClick={() => setSelectedOrder(null)}
                              >
                                   Close
                              </Button>
                         </DialogFooter>
                    </DialogContent>
               </Dialog>
          </div>
     )
}
