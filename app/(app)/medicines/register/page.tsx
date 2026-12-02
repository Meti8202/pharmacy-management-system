"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { ArrowLeft, Loader2, Save } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
     Form,
     FormControl,
     FormDescription,
     FormField,
     FormItem,
     FormLabel,
     FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
     Select,
     SelectContent,
     SelectItem,
     SelectTrigger,
     SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"

// 1. Strict validation schema with clear error messages
const medicineFormSchema = z.object({
     brandName: z.string().min(2, "Brand name is required (min 2 characters)."),
     genericName: z.string().min(2, "Generic name is required (min 2 characters)."),
     category: z.string().min(1, "Please select a category."),
     dosageForm: z.string().min(1, "Please select a dosage form."),
     strength: z.string().min(1, "Strength value is required (e.g., 500)."),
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
const categories = ["Antibiotics", "Analgesics", "Antidiabetics", "Antacids", "Antihistamines", "Respiratory", "Cardiovascular", "Vitamins", "Gastrointestinal"]
const dosageForms = ["Tablet", "Capsule", "Syrup", "Injection", "Inhaler", "Cream", "Drops", "Ointment"]
const strengthUnits = ["mg", "g", "mcg", "mL", "IU", "%"]
const packagingUnits = ["Strip of 10", "Strip of 14", "Box of 20", "Box of 30", "Box of 14", "Bottle 100 mL", "Vial 10 mL", "Inhaler", "Tube"]

export default function RegisterMedicinePage() {
     const router = useRouter()
     const [isSubmitting, setIsSubmitting] = useState(false)

     // 2. Initialize form
     const form = useForm<MedicineFormValues>({
          resolver: zodResolver(medicineFormSchema),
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

          // Redirect back to list on success
          router.push("/medicines")
          router.refresh()
     }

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
                         <Form {...form}>
                              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                                   {/* Section 1: Medicine Information */}
                                   <div className="space-y-4">
                                        <h3 className="text-sm font-semibold text-foreground border-b pb-2">Medicine information</h3>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                             <FormField
                                                  control={form.control}
                                                  name="brandName"
                                                  render={({ field }) => (
                                                       <FormItem>
                                                            <FormLabel>Brand name *</FormLabel>
                                                            <FormControl>
                                                                 <Input placeholder="e.g., Amoxil 500" {...field} />
                                                            </FormControl>
                                                            <FormMessage />
                                                       </FormItem>
                                                  )}
                                             />
                                             <FormField
                                                  control={form.control}
                                                  name="genericName"
                                                  render={({ field }) => (
                                                       <FormItem>
                                                            <FormLabel>Generic name *</FormLabel>
                                                            <FormControl>
                                                                 <Input placeholder="e.g., Amoxicillin" {...field} />
                                                            </FormControl>
                                                            <FormMessage />
                                                       </FormItem>
                                                  )}
                                             />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                             <FormField
                                                  control={form.control}
                                                  name="category"
                                                  render={({ field }) => (
                                                       <FormItem>
                                                            <FormLabel>Category *</FormLabel>
                                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                                 <FormControl>
                                                                      {/* FIXED: Added bg-background and border to prevent transparency */}
                                                                      <SelectTrigger className="bg-background">
                                                                           <SelectValue placeholder="Select category" />
                                                                      </SelectTrigger>
                                                                 </FormControl>
                                                                 <SelectContent className="bg-background border border-input">
                                                                      {categories.map((cat) => (
                                                                           <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                                                      ))}
                                                                 </SelectContent>
                                                            </Select>
                                                            <FormMessage />
                                                       </FormItem>
                                                  )}
                                             />
                                             <FormField
                                                  control={form.control}
                                                  name="dosageForm"
                                                  render={({ field }) => (
                                                       <FormItem>
                                                            <FormLabel>Dosage form *</FormLabel>
                                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                                 <FormControl>
                                                                      <SelectTrigger className="bg-background">
                                                                           <SelectValue placeholder="Select dosage form" />
                                                                      </SelectTrigger>
                                                                 </FormControl>
                                                                 <SelectContent className="bg-background border border-input">
                                                                      {dosageForms.map((form) => (
                                                                           <SelectItem key={form} value={form}>{form}</SelectItem>
                                                                      ))}
                                                                 </SelectContent>
                                                            </Select>
                                                            <FormMessage />
                                                       </FormItem>
                                                  )}
                                             />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                             <FormField
                                                  control={form.control}
                                                  name="strength"
                                                  render={({ field }) => (
                                                       <FormItem>
                                                            <FormLabel>Strength *</FormLabel>
                                                            <FormControl>
                                                                 <Input placeholder="e.g., 500" {...field} />
                                                            </FormControl>
                                                            <FormMessage />
                                                       </FormItem>
                                                  )}
                                             />
                                             <FormField
                                                  control={form.control}
                                                  name="strengthUnit"
                                                  render={({ field }) => (
                                                       <FormItem>
                                                            <FormLabel>Strength unit *</FormLabel>
                                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                                 <FormControl>
                                                                      <SelectTrigger className="bg-background">
                                                                           <SelectValue placeholder="Select unit" />
                                                                      </SelectTrigger>
                                                                 </FormControl>
                                                                 <SelectContent className="bg-background border border-input">
                                                                      {strengthUnits.map((unit) => (
                                                                           <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                                                                      ))}
                                                                 </SelectContent>
                                                            </Select>
                                                            <FormMessage />
                                                       </FormItem>
                                                  )}
                                             />
                                             <FormField
                                                  control={form.control}
                                                  name="packagingUnit"
                                                  render={({ field }) => (
                                                       <FormItem>
                                                            <FormLabel>Packaging unit *</FormLabel>
                                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                                 <FormControl>
                                                                      <SelectTrigger className="bg-background">
                                                                           <SelectValue placeholder="Select packaging" />
                                                                      </SelectTrigger>
                                                                 </FormControl>
                                                                 <SelectContent className="bg-background border border-input">
                                                                      {packagingUnits.map((unit) => (
                                                                           <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                                                                      ))}
                                                                 </SelectContent>
                                                            </Select>
                                                            <FormMessage />
                                                       </FormItem>
                                                  )}
                                             />
                                        </div>
                                   </div>

                                   {/* Section 2: Pricing and Stock Settings */}
                                   <div className="space-y-4 pt-4 border-t">
                                        <h3 className="text-sm font-semibold text-foreground border-b pb-2">Pricing and stock settings</h3>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                             <FormField
                                                  control={form.control}
                                                  name="purchasePrice"
                                                  render={({ field }) => (
                                                       <FormItem>
                                                            <FormLabel>Purchase price (ETB) *</FormLabel>
                                                            <FormControl>
                                                                 <Input type="number" step="0.01" min="0" placeholder="0.00" {...field} />
                                                            </FormControl>
                                                            <FormMessage />
                                                       </FormItem>
                                                  )}
                                             />
                                             <FormField
                                                  control={form.control}
                                                  name="sellingPrice"
                                                  render={({ field }) => (
                                                       <FormItem>
                                                            <FormLabel>Selling price (ETB) *</FormLabel>
                                                            <FormControl>
                                                                 <Input type="number" step="0.01" min="0" placeholder="0.00" {...field} />
                                                            </FormControl>
                                                            <FormMessage />
                                                       </FormItem>
                                                  )}
                                             />
                                             <FormField
                                                  control={form.control}
                                                  name="minimumStockLevel"
                                                  render={({ field }) => (
                                                       <FormItem>
                                                            <FormLabel>Minimum stock level *</FormLabel>
                                                            <FormControl>
                                                                 <Input type="number" min="0" placeholder="0" {...field} />
                                                            </FormControl>
                                                            <FormDescription>System alerts when stock falls below this.</FormDescription>
                                                            <FormMessage />
                                                       </FormItem>
                                                  )}
                                             />
                                        </div>

                                        <FormField
                                             control={form.control}
                                             name="barcode"
                                             render={({ field }) => (
                                                  <FormItem>
                                                       <FormLabel>Barcode (optional)</FormLabel>
                                                       <div className="flex gap-2">
                                                            <FormControl>
                                                                 <Input placeholder="Scan or enter barcode" className="flex-1" {...field} />
                                                            </FormControl>
                                                            <Button type="button" variant="outline" size="sm">
                                                                 Scan
                                                            </Button>
                                                       </div>
                                                       <FormMessage />
                                                  </FormItem>
                                             )}
                                        />

                                        <FormField
                                             control={form.control}
                                             name="notes"
                                             render={({ field }) => (
                                                  <FormItem>
                                                       <FormLabel>Notes (optional)</FormLabel>
                                                       <FormControl>
                                                            <Textarea
                                                                 placeholder="Any additional notes about storage, usage, or special handling..."
                                                                 className="resize-none bg-background"
                                                                 rows={3}
                                                                 {...field}
                                                            />
                                                       </FormControl>
                                                       <FormMessage />
                                                  </FormItem>
                                             )}
                                        />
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
                         </Form>
                    </CardContent>
               </Card>
          </div>
     )
}