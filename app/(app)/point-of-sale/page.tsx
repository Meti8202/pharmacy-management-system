
"use client"

import { useEffect, useMemo, useState } from "react"
import {
     Minus,
     Plus,
     Search,
     ShoppingCart,
     Trash2,
     Package,
} from "lucide-react"

import { medicines, batches, type Medicine, type Batch } from "@/lib/mock-data"
import {
     getAvailableBatches,
     getAvailableStock,
     sortBatchesByFEFO,
} from "@/lib/inventory-utils"

interface CartItem {
     medicineId: string
     batchNumber: string
     quantity: number
     unitPrice: number
}

function getToday(): Date {
     const now = new Date()

     return new Date(
          Date.UTC(
               now.getFullYear(),
               now.getMonth(),
               now.getDate()
          )
     )
}

function formatCurrency(amount: number): string {
     return new Intl.NumberFormat("en-ET", {
          style: "currency",
          currency: "ETB",
          minimumFractionDigits: 2,
     }).format(amount)
}

function formatDate(date: string): string {
     if (!date) return "N/A"

     return new Date(`${date}T00:00:00`).toLocaleDateString()
}

export default function PointOfSalePage() {
     const [searchTerm, setSearchTerm] = useState("")
     const [cart, setCart] = useState<CartItem[]>([])
     const [selectedBatches, setSelectedBatches] = useState<
          Record<string, string>
     >({})
     const [today, setToday] = useState<Date | null>(null)

     // Calculate today's date after the component mounts.
     // This avoids the Next.js prerender error caused by new Date()
     // during the initial render.
     useEffect(() => {
          setToday(getToday())
     }, [])

     const availableMedicines = useMemo(() => {
          if (!today) return []

          return medicines
               .map((medicine: Medicine) => {
                    const medicineBatches = batches[medicine.id] || []

                    const availableBatches = sortBatchesByFEFO(
                         getAvailableBatches(medicineBatches, today)
                    )

                    const totalStock = getAvailableStock(
                         medicineBatches,
                         today
                    )

                    return {
                         ...medicine,
                         availableBatches,
                         totalStock,
                    }
               })
               .filter((medicine) => medicine.totalStock > 0)
     }, [today])

     const filteredMedicines = useMemo(() => {
          const search = searchTerm.trim().toLowerCase()

          if (!search) return availableMedicines

          return availableMedicines.filter((medicine) => {
               return (
                    medicine.brandName.toLowerCase().includes(search) ||
                    medicine.genericName.toLowerCase().includes(search) ||
                    medicine.id.toLowerCase().includes(search) ||
                    medicine.barcode?.toLowerCase().includes(search)
               )
          })
     }, [availableMedicines, searchTerm])

     const cartTotal = useMemo(() => {
          return cart.reduce(
               (total, item) => total + item.quantity * item.unitPrice,
               0
          )
     }, [cart])

     const cartItemCount = useMemo(() => {
          return cart.reduce((total, item) => total + item.quantity, 0)
     }, [cart])

     function handleBatchChange(
          medicineId: string,
          batchNumber: string
     ) {
          setSelectedBatches((previous) => ({
               ...previous,
               [medicineId]: batchNumber,
          }))
     }

     function handleAddToCart(medicine: Medicine) {
          if (!today) return

          const medicineBatches = batches[medicine.id] || []

          const availableBatches = sortBatchesByFEFO(
               getAvailableBatches(medicineBatches, today)
          )

          const selectedBatchNumber =
               selectedBatches[medicine.id] ||
               availableBatches[0]?.batchNumber

          if (!selectedBatchNumber) {
               alert("No available stock for this medicine.")
               return
          }

          const selectedBatch = availableBatches.find(
               (batch) => batch.batchNumber === selectedBatchNumber
          )

          if (!selectedBatch || selectedBatch.quantity <= 0) {
               alert("This batch is not available for sale.")
               return
          }

          setCart((previousCart) => {
               const existingItem = previousCart.find(
                    (item) =>
                         item.medicineId === medicine.id &&
                         item.batchNumber === selectedBatch.batchNumber
               )

               if (existingItem) {
                    if (existingItem.quantity + 1 > selectedBatch.quantity) {
                         alert("You cannot add more than the available batch quantity.")
                         return previousCart
                    }

                    return previousCart.map((item) =>
                         item.medicineId === medicine.id &&
                              item.batchNumber === selectedBatch.batchNumber
                              ? { ...item, quantity: item.quantity + 1 }
                              : item
                    )
               }

               return [
                    ...previousCart,
                    {
                         medicineId: medicine.id,
                         batchNumber: selectedBatch.batchNumber,
                         quantity: 1,
                         unitPrice: medicine.sellingPrice,
                    },
               ]
          })
     }

     function handleQuantityChange(
          medicineId: string,
          batchNumber: string,
          newQuantity: number
     ) {
          if (newQuantity < 1) return

          const medicineBatches = batches[medicineId] || []

          const selectedBatch = medicineBatches.find(
               (batch: Batch) => batch.batchNumber === batchNumber
          )

          if (!selectedBatch || newQuantity > selectedBatch.quantity) {
               alert("Requested quantity exceeds the available batch stock.")
               return
          }

          setCart((previousCart) =>
               previousCart.map((item) =>
                    item.medicineId === medicineId &&
                         item.batchNumber === batchNumber
                         ? { ...item, quantity: newQuantity }
                         : item
               )
          )
     }

     function handleRemoveFromCart(
          medicineId: string,
          batchNumber: string
     ) {
          setCart((previousCart) =>
               previousCart.filter(
                    (item) =>
                         !(
                              item.medicineId === medicineId &&
                              item.batchNumber === batchNumber
                         )
               )
          )
     }

     function getMedicineName(medicineId: string): string {
          const medicine = medicines.find(
               (item) => item.id === medicineId
          )

          return medicine?.brandName || "Unknown medicine"
     }

     if (!today) {
          return (
               <div className="flex min-h-100 items-center justify-center">
                    <p className="text-sm text-muted-foreground">
                         Loading point of sale...
                    </p>
               </div>
          )
     }

     return (
          <div className="space-y-6">
               {/* Page heading */}
               <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                         Point of Sale
                    </h1>
                    <p className="text-sm text-muted-foreground">
                         Search for medicines and add them to the sales cart.
                    </p>
               </div>

               {/* Main layout */}
               <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                    {/* Medicine selection */}
                    <div className="space-y-4 xl:col-span-2">
                         <div className="relative">
                              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                              <input
                                   type="text"
                                   placeholder="Search by medicine name, generic name, or barcode..."
                                   value={searchTerm}
                                   onChange={(event) =>
                                        setSearchTerm(event.target.value)
                                   }
                                   className="h-11 w-full rounded-md border bg-background pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-ring"
                              />
                         </div>

                         <div className="flex items-center justify-between">
                              <h2 className="font-semibold">
                                   Available Medicines
                              </h2>

                              <span className="text-sm text-muted-foreground">
                                   {filteredMedicines.length} medicines
                              </span>
                         </div>

                         {filteredMedicines.length === 0 ? (
                              <div className="rounded-lg border border-dashed p-8 text-center">
                                   <Package className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />

                                   <p className="font-medium">
                                        No medicines found
                                   </p>

                                   <p className="mt-1 text-sm text-muted-foreground">
                                        Try another search term or check the available stock.
                                   </p>
                              </div>
                         ) : (
                              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                   {filteredMedicines.map((medicine) => {
                                        const selectedBatchNumber =
                                             selectedBatches[medicine.id] ||
                                             medicine.availableBatches[0]?.batchNumber

                                        return (
                                             <div
                                                  key={medicine.id}
                                                  className="space-y-4 rounded-lg border bg-card p-4"
                                             >
                                                  <div className="flex items-start justify-between gap-3">
                                                       <div>
                                                            <h3 className="font-semibold">
                                                                 {medicine.brandName}
                                                            </h3>

                                                            <p className="text-sm text-muted-foreground">
                                                                 {medicine.genericName}
                                                            </p>

                                                            <p className="mt-1 text-xs text-muted-foreground">
                                                                 {medicine.strength} {medicine.strengthUnit}
                                                                 {" · "}
                                                                 {medicine.dosageForm}
                                                            </p>
                                                       </div>

                                                       <span className="rounded-md bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                                                            In stock
                                                       </span>
                                                  </div>

                                                  <div className="flex items-center justify-between text-sm">
                                                       <span className="text-muted-foreground">
                                                            Available stock
                                                       </span>

                                                       <span className="font-medium">
                                                            {medicine.totalStock}
                                                       </span>
                                                  </div>

                                                  <div className="space-y-2">
                                                       <label
                                                            htmlFor={`batch-${medicine.id}`}
                                                            className="text-sm font-medium"
                                                       >
                                                            Select batch
                                                       </label>

                                                       <select
                                                            id={`batch-${medicine.id}`}
                                                            value={selectedBatchNumber}
                                                            onChange={(event) =>
                                                                 handleBatchChange(
                                                                      medicine.id,
                                                                      event.target.value
                                                                 )
                                                            }
                                                            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                                       >
                                                            {medicine.availableBatches.map((batch) => (
                                                                 <option
                                                                      key={batch.batchNumber}
                                                                      value={batch.batchNumber}
                                                                 >
                                                                      {batch.batchNumber} - Expires{" "}
                                                                      {formatDate(batch.expiryDate)} (
                                                                      {batch.quantity} available)
                                                                 </option>
                                                            ))}
                                                       </select>
                                                  </div>

                                                  <div className="flex items-center justify-between border-t pt-3">
                                                       <div>
                                                            <p className="text-xs text-muted-foreground">
                                                                 Selling price
                                                            </p>

                                                            <p className="font-semibold">
                                                                 {formatCurrency(medicine.sellingPrice)}
                                                            </p>
                                                       </div>

                                                       <button
                                                            type="button"
                                                            onClick={() => handleAddToCart(medicine)}
                                                            className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                                                       >
                                                            <Plus className="h-4 w-4" />
                                                            Add to cart
                                                       </button>
                                                  </div>
                                             </div>
                                        )
                                   })}
                              </div>
                         )}
                    </div>

                    {/* Shopping cart */}
                    <div className="h-fit rounded-lg border bg-card">
                         <div className="flex items-center justify-between border-b p-4">
                              <div className="flex items-center gap-2">
                                   <ShoppingCart className="h-5 w-5" />

                                   <h2 className="font-semibold">
                                        Sales Cart
                                   </h2>
                              </div>

                              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                                   {cartItemCount} items
                              </span>
                         </div>

                         <div className="space-y-4 p-4">
                              {cart.length === 0 ? (
                                   <div className="py-8 text-center">
                                        <ShoppingCart className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />

                                        <p className="font-medium">
                                             Your cart is empty
                                        </p>

                                        <p className="mt-1 text-sm text-muted-foreground">
                                             Add medicines to start a sale.
                                        </p>
                                   </div>
                              ) : (
                                   cart.map((item) => {
                                        const medicine = medicines.find(
                                             (med) => med.id === item.medicineId
                                        )

                                        const subtotal =
                                             item.quantity * item.unitPrice

                                        return (
                                             <div
                                                  key={`${item.medicineId}-${item.batchNumber}`}
                                                  className="space-y-3 border-b pb-4 last:border-b-0"
                                             >
                                                  <div className="flex items-start justify-between gap-2">
                                                       <div>
                                                            <p className="font-medium">
                                                                 {getMedicineName(item.medicineId)}
                                                            </p>

                                                            <p className="text-xs text-muted-foreground">
                                                                 Batch: {item.batchNumber}
                                                            </p>

                                                            <p className="text-xs text-muted-foreground">
                                                                 {formatCurrency(item.unitPrice)} each
                                                            </p>
                                                       </div>

                                                       <button
                                                            type="button"
                                                            onClick={() =>
                                                                 handleRemoveFromCart(
                                                                      item.medicineId,
                                                                      item.batchNumber
                                                                 )
                                                            }
                                                            aria-label={`Remove ${medicine?.brandName || "medicine"} from cart`}
                                                            className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-destructive"
                                                       >
                                                            <Trash2 className="h-4 w-4" />
                                                       </button>
                                                  </div>

                                                  <div className="flex items-center justify-between">
                                                       <div className="flex items-center gap-2">
                                                            <button
                                                                 type="button"
                                                                 onClick={() =>
                                                                      handleQuantityChange(
                                                                           item.medicineId,
                                                                           item.batchNumber,
                                                                           item.quantity - 1
                                                                      )
                                                                 }
                                                                 disabled={item.quantity <= 1}
                                                                 aria-label="Decrease quantity"
                                                                 className="flex h-8 w-8 items-center justify-center rounded-md border disabled:cursor-not-allowed disabled:opacity-40"
                                                            >
                                                                 <Minus className="h-3 w-3" />
                                                            </button>

                                                            <span className="min-w-6 text-center text-sm font-medium">
                                                                 {item.quantity}
                                                            </span>

                                                            <button
                                                                 type="button"
                                                                 onClick={() =>
                                                                      handleQuantityChange(
                                                                           item.medicineId,
                                                                           item.batchNumber,
                                                                           item.quantity + 1
                                                                      )
                                                                 }
                                                                 aria-label="Increase quantity"
                                                                 className="flex h-8 w-8 items-center justify-center rounded-md border"
                                                            >
                                                                 <Plus className="h-3 w-3" />
                                                            </button>
                                                       </div>

                                                       <p className="font-semibold">
                                                            {formatCurrency(subtotal)}
                                                       </p>
                                                  </div>
                                             </div>
                                        )
                                   })
                              )}
                         </div>

                         {/* Cart total */}
                         <div className="space-y-3 border-t p-4">
                              <div className="flex items-center justify-between text-sm">
                                   <span className="text-muted-foreground">
                                        Subtotal
                                   </span>

                                   <span>{formatCurrency(cartTotal)}</span>
                              </div>

                              <div className="flex items-center justify-between text-lg font-bold">
                                   <span>Total</span>

                                   <span>{formatCurrency(cartTotal)}</span>
                              </div>

                              <button
                                   type="button"
                                   disabled={cart.length === 0}
                                   className="h-11 w-full rounded-md bg-primary font-medium text-primary-foreground opacity-50"
                                   title="Checkout and payment will be implemented next"
                              >
                                   Checkout (Coming soon)
                              </button>

                              <p className="text-center text-xs text-muted-foreground">
                                   Payment and stock deduction are not implemented yet.
                              </p>
                         </div>
                    </div>
               </div>
          </div>
     )
}
