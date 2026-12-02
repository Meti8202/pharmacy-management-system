"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { ArrowLeft, Loader2, Save, ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"

// 1. Strict validation schema
const medicineFormSchema = z.object({
     brandName: z.string().min(2, "Brand name is required (min 2 characters)."),
     genericName: z.string().min(2, "Generic name is required (min 2 characters)."),
     category: z.string().min(1, "Please select a category."),
     dosageForm: z.string().min(1, "Please select a dosage form."),
     strength: z.string().min(1, "Strength value is required."),
     strengthUnit: z.string().min(1, "Please select a strength unit."),
     packagingUnit: z.string().min(1, "Please select a packaging unit."),
     purchasePrice: z.coerce.number().min(0, "Purchase price cannot be negative."),
     sellingPrice: z.coerce.number().min(0, "Selling price cannot be negative."),
     minimumStockLevel: z.coerce.number().min(0, "Minimum stock level cannot be negative."),
     barcode: z.string().optional(),
     notes: z.string().optional(),
})

type MedicineFormValues = z.infer<typeof medicineFormSchema>

// Dropdown options
const categories = ["", "Antibiotics", "Analgesics", "Antidiabetics", "Antacids", "Antihistamines", "Respiratory", "Cardiovascular", "Vitamins", "Gastrointestinal"]
const dosageForms = ["", "Tablet", "Capsule", "Syrup", "Injection", "Inhaler", "Cream", "Drops", "Ointment"]
const strengthUnits = ["", "mg", "g", "mcg", "mL", "IU", "%"]
const packagingUnits = ["", "Strip of 10", "Strip of 14", "Box of 20", "Box of 30", "Box of 14", "Bottle 100 mL", "Vial 10 mL", "Inhaler", "Tube"]

// Reusable Premium Native Select Component
function PremiumSelect({
     field,
     options,
     placeholder,
     error
}: {
     field: any,
     options: string[],
     placeholder: string,
     error?: string
}) {
     return (
          <div className="relative">
               <select
                    className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none pr-10 ${error ? "border-destructive focus-visible:ring-destructive" : "border-input"
                         }`}
                    style={{
                         backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                         backgroundPosition: `right 0.5rem center`,
                         backgroundRepeat: `no-repeat`,
                         backgroundSize: `1.5em 1.5em`,
                    }}
                    {...field}
               >
                    <option value="">{placeholder}</option>
                    {options.filter(opt => opt !== "").map((opt) => (
                         <option key={opt} value={opt}>{opt}</option>
                    ))}
               </select>
               {/* GUARANTEED ERROR MESSAGE DISPLAY */}
               {error && (
                    <p className="text-sm font-medium text-destructive mt-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
                         {error}
                    </p>
               )}
          </div>
     )
}

export default function RegisterMedicinePage() {
     const router = useRouter()
     const [isSubmitting, setIsSubmitting] = useState(false)

     // 2. Initialize form with mode: "onSubmit" but we will manually trigger validation display
     const form = useForm<MedicineFormValues>({
          resolver: zodResolver(medicineFormSchema),
          mode: "onSubmit",
          defaultValues: {
               brandName: "",
               genericName: "",
               category: "",
               dosageForm: "",
               strength: "",
               strengthUnit: "",
               packagingUnit: "",
               purchasePrice: 0,
               sellingPrice: 0,
               minimumStockLevel: 0,
               barcode: "",
               notes: "",
          },
     })

     // 3. Handle submission
     async function onSubmit(data: MedicineFormValues) {
          setIsSubmitting(true)

          // Simulate API delay
          await new Promise((resolve) => setTimeout(resolve, 800))

          console.log("✅ Form submitted successfully with data:", data)

          router.push("/medicines")
          router.refresh()
     }

     // Helper to get errors easily
     const errors = form.formState.errors

     return (
          <div className="space-y-6 max-w-4xl mx-auto pb-10">
               {/* Header */}
               <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={() => router.back()}>
                         <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                         <h1 className="text-3xl font-bold tracking-tight">Register medicine</h1>
                         <p className="text-muted-foreground">Add a new medicine to your catalog.</p>
                    </div>
               </div>

               {/* Business Rule Alert */}
               <Alert className="bg-blue-50 border-blue-200">
                    <AlertCircle className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-blue-900">
                         <strong>Important:</strong> After saving, the medicine appears in inventory with zero stock.
                         Stock is added later through purchase receiving, with batch and expiry information.
                    </AlertDescription>
               </Alert>

               {/* Form Card */}
               <Card className="border-muted">
                    <CardHeader>
                         <CardTitle>Medicine information</CardTitle>
                         <CardDescription>Provide the core details for this medicine. Fields marked with * are required.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                              {/* Section 1: Medicine Information */}
                              <div className="space-y-4">
                                   <h3 className="text-sm font-semibold text-foreground border-b pb-2">Medicine information</h3>

                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                             <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Brand name *</label>
                                             <Input
                                                  placeholder="e.g., Amoxil 500"
                                                  className={errors.brandName ? "border-destructive focus-visible:ring-destructive" : ""}
                                                  {...form.register("brandName")}
                                             />
                                             {errors.brandName && <p className="text-sm font-medium text-destructive">{errors.brandName.message}</p>}
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium leading-none">Generic name *</label>
                                             <Input
                                                  placeholder="e.g., Amoxicillin"
                                                  className={errors.genericName ? "border-destructive focus-visible:ring-destructive" : ""}
                                                  {...form.register("genericName")}
                                             />
                                             {errors.genericName && <p className="text-sm font-medium text-destructive">{errors.genericName.message}</p>}
                                        </div>
                                   </div>

                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                             <label className="text-sm font-medium leading-none">Category *</label>
                                             <PremiumSelect
                                                  field={form.register("category")}
                                                  options={categories}
                                                  placeholder="Select category"
                                                  error={errors.category?.message}
                                             />
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium leading-none">Dosage form *</label>
                                             <PremiumSelect
                                                  field={form.register("dosageForm")}
                                                  options={dosageForms}
                                                  placeholder="Select dosage form"
                                                  error={errors.dosageForm?.message}
                                             />
                                        </div>
                                   </div>

                                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="space-y-2">
                                             <label className="text-sm font-medium leading-none">Strength *</label>
                                             <Input
                                                  placeholder="e.g., 500"
                                                  className={errors.strength ? "border-destructive focus-visible:ring-destructive" : ""}
                                                  {...form.register("strength")}
                                             />
                                             {errors.strength && <p className="text-sm font-medium text-destructive">{errors.strength.message}</p>}
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium leading-none">Strength unit *</label>
                                             <PremiumSelect
                                                  field={form.register("strengthUnit")}
                                                  options={strengthUnits}
                                                  placeholder="Select unit"
                                                  error={errors.strengthUnit?.message}
                                             />
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium leading-none">Packaging unit *</label>
                                             <PremiumSelect
                                                  field={form.register("packagingUnit")}
                                                  options={packagingUnits}
                                                  placeholder="Select packaging"
                                                  error={errors.packagingUnit?.message}
                                             />
                                        </div>
                                   </div>
                              </div>

                              {/* Section 2: Pricing and Stock Settings */}
                              <div className="space-y-4 pt-4 border-t">
                                   <h3 className="text-sm font-semibold text-foreground border-b pb-2">Pricing and stock settings</h3>

                                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="space-y-2">
                                             <label className="text-sm font-medium leading-none">Purchase price (ETB) *</label>
                                             <Input
                                                  type="number"
                                                  step="0.01"
                                                  min="0"
                                                  placeholder="0.00"
                                                  className={errors.purchasePrice ? "border-destructive focus-visible:ring-destructive" : ""}
                                                  {...form.register("purchasePrice", { valueAsNumber: true })}
                                             />
                                             {errors.purchasePrice && <p className="text-sm font-medium text-destructive">{errors.purchasePrice.message}</p>}
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium leading-none">Selling price (ETB) *</label>
                                             <Input
                                                  type="number"
                                                  step="0.01"
                                                  min="0"
                                                  placeholder="0.00"
                                                  className={errors.sellingPrice ? "border-destructive focus-visible:ring-destructive" : ""}
                                                  {...form.register("sellingPrice", { valueAsNumber: true })}
                                             />
                                             {errors.sellingPrice && <p className="text-sm font-medium text-destructive">{errors.sellingPrice.message}</p>}
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium leading-none">Minimum stock level *</label>
                                             <Input
                                                  type="number"
                                                  min="0"
                                                  placeholder="0"
                                                  className={errors.minimumStockLevel ? "border-destructive focus-visible:ring-destructive" : ""}
                                                  {...form.register("minimumStockLevel", { valueAsNumber: true })}
                                             />
                                             {errors.minimumStockLevel && <p className="text-sm font-medium text-destructive">{errors.minimumStockLevel.message}</p>}
                                             <p className="text-xs text-muted-foreground">System alerts when stock falls below this.</p>
                                        </div>
                                   </div>

                                   <div className="space-y-2">
                                        <label className="text-sm font-medium leading-none">Barcode (optional)</label>
                                        <div className="flex gap-2">
                                             <Input
                                                  placeholder="Scan or enter barcode"
                                                  className="flex-1"
                                                  {...form.register("barcode")}
                                             />
                                             <Button type="button" variant="outline" size="sm">
                                                  Scan
                                             </Button>
                                        </div>
                                   </div>

                                   <div className="space-y-2">
                                        <label className="text-sm font-medium leading-none">Notes (optional)</label>
                                        <Textarea
                                             placeholder="Any additional notes about storage, usage, or special handling..."
                                             className="resize-none bg-background"
                                             rows={3}
                                             {...form.register("notes")}
                                        />
                                   </div>
                              </div>

                              {/* Action buttons */}
                              <div className="flex items-center justify-end gap-4 pt-6 border-t">
                                   <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => router.back()}
                                        disabled={isSubmitting}
                                   >
                                        Cancel
                                   </Button>
                                   <Button type="submit" disabled={isSubmitting}>
                                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        <Save className="mr-2 h-4 w-4" />
                                        Save medicine
                                   </Button>
                              </div>

                         </form>
                    </CardContent>
               </Card>
          </div>
     )
}