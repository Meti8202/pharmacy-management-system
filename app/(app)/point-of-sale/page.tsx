"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
     Minus,
     Plus,
     Search,
     ShoppingCart,
     Trash2,
     Package,
     CreditCard,
     CheckCircle2,
     Printer,
     X,
} from "lucide-react"

import {
     medicines,
     batches,
     sales,
     type Medicine,
     type Batch,
     type Sale,
     type SaleItem,
     type PaymentMethod,
} from "@/lib/mock-data"

import {
     getAvailableBatches,
     getAvailableStock,
     getEffectiveBatchStatus,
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

function getNextSaleId(): string {
     const highestNumber = sales.reduce((highest, sale) => {
          const match = sale.id.match(/^SALE-(\d+)$/)
          const number = match ? Number(match[1]) : 0

          return Math.max(highest, number)
     }, 0)

     return `SALE-${String(highestNumber + 1).padStart(3, "0")}`
}

export default function PointOfSalePage() {
     const [searchTerm, setSearchTerm] = useState("")
     const [cart, setCart] = useState<CartItem[]>([])
     const [selectedBatches, setSelectedBatches] = useState<
          Record<string, string>
     >({})
     const [today, setToday] = useState<Date | null>(null)

     // checkout state
     const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
     const [paymentMethod, setPaymentMethod] =
          useState<PaymentMethod>("cash")
     const [amountPaid, setAmountPaid] = useState("")
     const [checkoutError, setCheckoutError] = useState("")
     const [isProcessing, setIsProcessing] = useState(false)
     const [saleSuccess, setSaleSuccess] = useState<{
          saleId: string
          change: number
     } | null>(null)
     const [receiptSale, setReceiptSale] = useState<Sale | null>(null)

     // prevent duplicate processing from repeated clicks
     const processingRef = useRef(false)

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
          return cart.reduce(
               (total, item) => total + item.quantity,
               0
          )
     }, [cart])

     const parsedAmountPaid = Number(amountPaid)

     const changeAmount =
          Number.isFinite(parsedAmountPaid)
               ? Math.max(0, parsedAmountPaid - cartTotal)
               : 0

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

     function handlePrintReceipt() {
          const receiptElement = document.getElementById("sale-receipt-print")

          if (!receiptElement) return

          const printWindow = window.open("", "_blank", "width=420,height=700")

          if (!printWindow) {
               alert("Please allow pop-ups to print the receipt.")
               return
          }

         
          const stylesheetLinks = Array.from(
               document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')
          )
               .map((link) => `<link rel="stylesheet" href="${link.href}">`)
               .join("\n")

          const receiptStyles = `
               @page {
                    size: 80mm auto;
                    margin: 4mm;
               }

               html, body {
                    width: 72mm;
                    margin: 0 auto;
                    padding: 0;
                    background: #fff;
                    color: #000;
                    font-family: Arial, sans-serif;
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
               }

               #sale-receipt-print {
                    display: block;
                    width: 100%;
                    max-width: 72mm;
                    margin: 0;
                    padding: 2mm;
                    background: #fff;
                    color: #000;
                    box-shadow: none;
               }

               @media print {
                    html, body {
                         width: 72mm;
                         height: auto;
                         margin: 0 auto;
                         padding: 0;
                    }
               }
          `

          printWindow.onload = () => {
               printWindow.focus()
               printWindow.print()
               printWindow.onafterprint = () => printWindow.close()
          }

          printWindow.document.open()
          printWindow.document.write(`
               <!DOCTYPE html>
               <html>
                    <head>
                         <meta charset="utf-8" />
                         <meta name="viewport" content="width=device-width, initial-scale=1" />
                         <title>Receipt</title>
                         ${stylesheetLinks}
                         <style>${receiptStyles}</style>
                    </head>
                    <body>
                         <div id="sale-receipt-print">${receiptElement.innerHTML}</div>
                    </body>
               </html>
          `)
          printWindow.document.close()
     }

     function handleOpenCheckout() {
          if (cart.length === 0) return

          setAmountPaid("")
          setCheckoutError("")
          setPaymentMethod("cash")
          setIsCheckoutOpen(true)
     }

     function handleCloseCheckout() {
          if (isProcessing) return

          setIsCheckoutOpen(false)
          setCheckoutError("")
     }

     function handleConfirmSale() {
          if (!today || processingRef.current) return

          setCheckoutError("")

          if (cart.length === 0) {
               setCheckoutError("Your cart is empty.")
               return
          }

          const paid = Number(amountPaid)

          if (!amountPaid.trim() || !Number.isFinite(paid) || paid < 0) {
               setCheckoutError("Enter a valid payment amount.")
               return
          }

          if (paid < cartTotal) {
               setCheckoutError("The amount paid is less than the total.")
               return
          }

          processingRef.current = true
          setIsProcessing(true)

          try {
               // validate every cart item before changing stock
               const validatedItems = cart.map((item) => {
                    const medicineBatches = batches[item.medicineId] || []

                    const selectedBatch = medicineBatches.find(
                         (batch) => batch.batchNumber === item.batchNumber
                    )

                    if (!selectedBatch) {
                         throw new Error(
                              `Batch ${item.batchNumber} could not be found.`
                         )
                    }

                    const batchStatus = getEffectiveBatchStatus(
                         selectedBatch,
                         today
                    )

                    if (batchStatus === "expired" || batchStatus === "empty") {
                         throw new Error(
                              `Batch ${item.batchNumber} is expired or unavailable.`
                         )
                    }

                    if (selectedBatch.quantity < item.quantity) {
                         throw new Error(
                              `Insufficient stock for ${getMedicineName(item.medicineId)}. Available: ${selectedBatch.quantity}.`
                         )
                    }

                    if (item.quantity <= 0 || !Number.isInteger(item.quantity)) {
                         throw new Error("Invalid item quantity.")
                    }

                    return {
                         item,
                         batch: selectedBatch,
                    }
               })

               // all items passed validation so it deducts stock from the exact selected batches.
               validatedItems.forEach(({ item, batch }) => {
                    batch.quantity -= item.quantity

                    if (batch.quantity === 0) {
                         batch.status = "empty"
                    }
               })

               // prepare the completed sale record
               const saleItems: SaleItem[] = cart.map((item) => ({
                    medicineId: item.medicineId,
                    batchNumber: item.batchNumber,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                    subtotal: item.quantity * item.unitPrice,
               }))

               const newSale: Sale = {
                    id: getNextSaleId(),
                    saleDate: new Date().toISOString(),
                    items: saleItems,
                    subtotal: cartTotal,
                    discount: 0,
                    total: cartTotal,
                    paymentMethod,
                    amountPaid: paid,
                    change: paid - cartTotal,
                    status: "completed",
               }

               // save the completed sale
               sales.unshift(newSale)

               // clear the cart and close checkout
               setCart([])
               setIsCheckoutOpen(false)
               setAmountPaid("")
               setCheckoutError("")

               setSaleSuccess({
                    saleId: newSale.id,
                    change: newSale.change,
               })
               setReceiptSale(newSale)
          } catch (error) {
               const message =
                    error instanceof Error
                         ? error.message
                         : "Something went wrong while processing the sale."

               setCheckoutError(message)
          } finally {
               processingRef.current = false
               setIsProcessing(false)
          }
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
               {saleSuccess && (
                    <div
                         role="status"
                         className="flex items-start justify-between gap-4 rounded-lg border border-green-200 bg-green-50 p-4 text-green-900 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300"
                    >
                         <div className="flex items-start gap-3">
                              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                              <div>
                                   <p className="font-semibold">
                                        Sale completed successfully!
                                   </p>
                                   <p className="mt-1 text-sm">
                                        Sale #{saleSuccess.saleId} has been recorded.
                                   </p>
                                   <p className="text-sm">
                                        Change returned: {formatCurrency(saleSuccess.change)}
                                   </p>
                              </div>
                         </div>
                         <button
                              type="button"
                              onClick={() => setSaleSuccess(null)}
                              aria-label="Dismiss notification"
                              className="rounded p-1 text-green-800 hover:bg-green-100 dark:text-green-300 dark:hover:bg-green-900/40"
                         >
                              <X className="h-4 w-4" />
                         </button>
                    </div>
               )}

               <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                         Point of Sale
                    </h1>
                    <p className="text-sm text-muted-foreground">
                         Search for medicines and add them to the sales cart.
                    </p>
               </div>

               <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                    {/* Medicine selection */}
                    <div className="space-y-4 xl:col-span-2">
                         <div className="relative">
                              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                              <input
                                   type="text"
                                   placeholder="Search by medicine name, generic name, or barcode..."
                                   value={searchTerm}
                                   onChange={(event) => setSearchTerm(event.target.value)}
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
                                   <h2 className="font-semibold">Sales Cart</h2>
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
                                        const subtotal = item.quantity * item.unitPrice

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
                                                            aria-label="Remove item from cart"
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
                                                                 className="flex h-8 w-8 items-center justify-center rounded-md border disabled:opacity-40"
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
                                   onClick={handleOpenCheckout}
                                   disabled={cart.length === 0}
                                   className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                   <CreditCard className="h-4 w-4" />
                                   Proceed to checkout
                              </button>
                         </div>
                    </div>
               </div>

               {/* Checkout dialog */}
               {isCheckoutOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                         <div
                              role="dialog"
                              aria-modal="true"
                              aria-labelledby="checkout-title"
                              className="w-full max-w-md space-y-5 rounded-lg border bg-background p-6 shadow-xl"
                         >
                              <div className="flex items-center justify-between">
                                   <div>
                                        <h2
                                             id="checkout-title"
                                             className="text-xl font-bold"
                                        >
                                             Complete Payment
                                        </h2>

                                        <p className="text-sm text-muted-foreground">
                                             Review the sale and record payment.
                                        </p>
                                   </div>

                                   <button
                                        type="button"
                                        onClick={handleCloseCheckout}
                                        disabled={isProcessing}
                                        aria-label="Close checkout"
                                        className="rounded-md p-2 hover:bg-muted disabled:opacity-50"
                                   >
                                        <X className="h-5 w-5" />
                                   </button>
                              </div>

                              <div className="rounded-lg bg-muted p-4">
                                   <div className="flex items-center justify-between text-sm">
                                        <span className="text-muted-foreground">
                                             Items
                                        </span>

                                        <span>{cartItemCount}</span>
                                   </div>

                                   <div className="mt-3 flex items-center justify-between text-lg font-bold">
                                        <span>Total to pay</span>

                                        <span>{formatCurrency(cartTotal)}</span>
                                   </div>
                              </div>

                              <div className="space-y-2">
                                   <label
                                        htmlFor="payment-method"
                                        className="text-sm font-medium"
                                   >
                                        Payment method
                                   </label>

                                   <select
                                        id="payment-method"
                                        value={paymentMethod}
                                        onChange={(event) =>
                                             setPaymentMethod(event.target.value as PaymentMethod)
                                        }
                                        className="h-11 w-full rounded-md border bg-background px-3 text-sm"
                                   >
                                        <option value="cash">Cash</option>
                                        <option value="card">Card</option>
                                        <option value="mobile_money">Mobile money</option>
                                   </select>
                              </div>

                              <div className="space-y-2">
                                   <label
                                        htmlFor="amount-paid"
                                        className="text-sm font-medium"
                                   >
                                        Amount paid (ETB)
                                   </label>

                                   <input
                                        id="amount-paid"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={amountPaid}
                                        onChange={(event) =>
                                             setAmountPaid(event.target.value)
                                        }
                                        placeholder="Enter amount received"
                                        className="h-11 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                                   />
                              </div>

                              <div className="flex items-center justify-between rounded-md border p-3">
                                   <span className="text-sm text-muted-foreground">
                                        Change
                                   </span>

                                   <span className="font-semibold">
                                        {formatCurrency(changeAmount)}
                                   </span>
                              </div>

                              {checkoutError && (
                                   <p
                                        role="alert"
                                        className="rounded-md bg-destructive/10 p-3 text-sm text-destructive"
                                   >
                                        {checkoutError}
                                   </p>
                              )}

                              <div className="flex gap-3">
                                   <button
                                        type="button"
                                        onClick={handleCloseCheckout}
                                        disabled={isProcessing}
                                        className="h-11 flex-1 rounded-md border font-medium hover:bg-muted disabled:opacity-50"
                                   >
                                        Cancel
                                   </button>

                                   <button
                                        type="button"
                                        onClick={handleConfirmSale}
                                        disabled={isProcessing || cart.length === 0}
                                        className="h-11 flex-1 rounded-md bg-primary font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                                   >
                                        {isProcessing ? "Processing..." : "Confirm Sale"}
                                   </button>
                              </div>
                         </div>
                    </div>
               )}

               {/* Receipt dialog */}
               {receiptSale && (
                    <div
                         id="sale-receipt-dialog"
                         className="fixed inset-0 z-60 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
                    >
                         <div className="my-auto w-full max-w-md rounded-lg border bg-background p-5 shadow-xl">
                              <div className="mb-4 flex items-center justify-between receipt-no-print">
                                   <h2 className="text-lg font-bold">Sale receipt</h2>
                                   <button
                                        type="button"
                                        onClick={() => setReceiptSale(null)}
                                        aria-label="Close receipt"
                                        className="rounded-md p-2 hover:bg-muted"
                                   >
                                        <X className="h-5 w-5" />
                                   </button>
                              </div>

                              <div
                                   id="sale-receipt-print"
                                   className="space-y-4 bg-white p-5 text-black"
                              >
                                   <div className="border-b border-dashed border-gray-400 pb-4 text-center">
                                        <h2 className="text-xl font-bold">Pharmacy Management System</h2>
                                        <p className="mt-1 text-sm">Sales Receipt</p>
                                        <p className="mt-3 text-sm">
                                             Receipt: <strong>{receiptSale.id}</strong>
                                        </p>
                                        <p className="text-sm">
                                             Date: {new Date(receiptSale.saleDate).toLocaleString()}
                                        </p>
                                   </div>

                                   <div className="space-y-3">
                                        {receiptSale.items.map((item, index) => (
                                             <div
                                                  key={`${item.medicineId}-${item.batchNumber}-${index}`}
                                                  className="border-b border-dashed border-gray-300 pb-3 text-sm"
                                             >
                                                  <div className="font-semibold">
                                                       {getMedicineName(item.medicineId)}
                                                  </div>
                                                  <div className="mt-1 text-xs text-gray-600">
                                                       Batch: {item.batchNumber}
                                                  </div>
                                                  <div className="mt-1 flex justify-between gap-3">
                                                       <span>
                                                            {item.quantity} × {formatCurrency(item.unitPrice)}
                                                       </span>
                                                       <strong>{formatCurrency(item.subtotal)}</strong>
                                                  </div>
                                             </div>
                                        ))}
                                   </div>

                                   <div className="space-y-2 border-b border-dashed border-gray-400 pb-4 text-sm">
                                        <div className="flex justify-between">
                                             <span>Subtotal</span>
                                             <span>{formatCurrency(receiptSale.subtotal)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                             <span>Discount</span>
                                             <span>{formatCurrency(receiptSale.discount)}</span>
                                        </div>
                                        <div className="flex justify-between text-base font-bold">
                                             <span>Total</span>
                                             <span>{formatCurrency(receiptSale.total)}</span>
                                        </div>
                                   </div>

                                   <div className="space-y-2 text-sm">
                                        <div className="flex justify-between gap-3">
                                             <span>Payment method</span>
                                             <span className="font-medium">
                                                  {receiptSale.paymentMethod === "mobile_money"
                                                       ? "Mobile money"
                                                       : receiptSale.paymentMethod === "card"
                                                            ? "Card"
                                                            : "Cash"}
                                             </span>
                                        </div>
                                        <div className="flex justify-between">
                                             <span>Amount paid</span>
                                             <span>{formatCurrency(receiptSale.amountPaid)}</span>
                                        </div>
                                        <div className="flex justify-between font-semibold">
                                             <span>Change</span>
                                             <span>{formatCurrency(receiptSale.change)}</span>
                                        </div>
                                   </div>

                                   <div className="border-t border-dashed border-gray-400 pt-4 text-center text-sm">
                                        <p className="font-semibold">Thank you for your purchase!</p>
                                        <p className="mt-1 text-xs text-gray-600">
                                             Please keep this receipt for your records.
                                        </p>
                                   </div>
                              </div>

                              <div className="mt-4 flex gap-3 receipt-no-print">
                                   <button
                                        type="button"
                                        onClick={() => setReceiptSale(null)}
                                        className="h-10 flex-1 rounded-md border font-medium hover:bg-muted"
                                   >
                                        Close
                                   </button>
                                   <button
                                        type="button"
                                        onClick={handlePrintReceipt}
                                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-primary font-medium text-primary-foreground hover:bg-primary/90"
                                   >
                                        <Printer className="h-4 w-4" />
                                        Print Receipt
                                   </button>
                              </div>
                         </div>
                    </div>
               )}






          </div>
     )
}
