"use client"

import { Suspense, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useSWRConfig } from "swr"
import { z } from "zod"
import { ArrowLeft, Loader2, Save } from "lucide-react"

import { useMedicine } from "@/hooks/use-medicines"
import { medicines as mockMedicines } from "@/lib/mock-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
     Card,
     CardContent,
     CardDescription,
     CardHeader,
     CardTitle,
} from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"

const medicineFormSchema = z.object({
     brandName: z.string().min(2, "Brand name is required (min 2 characters)."),
     genericName: z.string().min(2, "Generic name is required (min 2 characters)."),
     manufacturer: z.string().min(2, "Manufacturer is required."),
     category: z.string().min(1, "Please select a category."),
     dosageForm: z.string().min(1, "Please select a dosage form."),
     strength: z.string().min(1, "Strength value is required."),
     strengthUnit: z.string().min(1, "Please select a strength unit."),
     packagingUnit: z.string().min(1, "Please select a packaging unit."),
     purchasePrice: z.coerce.number().min(0, "Purchase price cannot be negative."),
     sellingPrice: z.coerce.number().min(0, "Selling price cannot be negative."),
     minimumStockLevel: z.coerce.number().min(0, "Minimum stock level cannot be negative."),
     barcode: z.string().optional(),
     description: z.string().optional(),
})

type MedicineFormInput = z.input<typeof medicineFormSchema>
type MedicineFormValues = z.output<typeof medicineFormSchema>

const categories = [
     "Antibiotics",
     "Analgesics",
     "Antidiabetics",
     "Antacids",
     "Antihistamines",
     "Respiratory",
     "Cardiovascular",
     "Vitamins",
     "Gastrointestinal",
]

const dosageForms = [
     "Tablet",
     "Capsule",
     "Syrup",
     "Injection",
     "Inhaler",
     "Cream",
     "Drops",
     "Ointment",
]

const strengthUnits = ["mg", "g", "mcg", "mL", "IU", "%"]

const packagingUnits = [
     "Strip of 10",
     "Strip of 14",
     "Box of 20",
     "Box of 30",
     "Box of 14",
     "Bottle 100 mL",
     "Vial 10 mL",
     "Inhaler",
     "Tube",
]

function PremiumSelect({
     field,
     options,
     placeholder,
     error,
}: {
     field: any
     options: string[]
     placeholder: string
     error?: string
}) {
     return (
          <div className="relative">
               <select
                    className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm appearance-none pr-10 ${error ? "border-destructive" : "border-input"
                         }`}
                    style={{
                         backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                         backgroundPosition: "right 0.5rem center",
                         backgroundRepeat: "no-repeat",
                         backgroundSize: "1.5em 1.5em",
                    }}
                    {...field}
               >
                    <option value="">{placeholder}</option>
                    {options.map((option) => (
                         <option key={option} value={option}>
                              {option}
                         </option>
                    ))}
               </select>

               {error && (
                    <p className="text-sm font-medium text-destructive mt-1.5">
                         {error}
                    </p>
               )}
          </div>
     )
}

function EditMedicineForm() {
     const router = useRouter()
     const params = useParams()
     const id = params.id as string
     const { medicine, isLoading } = useMedicine(id)
     const { mutate } = useSWRConfig()

     const [isSubmitting, setIsSubmitting] = useState(false)
     const [submitError, setSubmitError] = useState("")

     const form = useForm<
          MedicineFormInput,
          any,
          MedicineFormValues
     >({
          resolver: zodResolver(medicineFormSchema),
          mode: "onSubmit",
          defaultValues: {
               brandName: "",
               genericName: "",
               manufacturer: "",
               category: "",
               dosageForm: "",
               strength: "",
               strengthUnit: "",
               packagingUnit: "",
               purchasePrice: 0,
               sellingPrice: 0,
               minimumStockLevel: 0,
               barcode: "",
               description: "",
          },
     })

     useEffect(() => {
          if (medicine) {
               form.reset({
                    brandName: medicine.brandName,
                    genericName: medicine.genericName,
                    manufacturer: medicine.manufacturer,
                    category: medicine.category,
                    dosageForm: medicine.dosageForm,
                    strength: medicine.strength,
                    strengthUnit: medicine.strengthUnit,
                    packagingUnit: medicine.packagingUnit,
                    purchasePrice: medicine.purchasePrice,
                    sellingPrice: medicine.sellingPrice,
                    minimumStockLevel: medicine.minimumStockLevel,
                    barcode: medicine.barcode || "",
                    description: medicine.description || "",
               })
          }
     }, [medicine, form])

     async function onSubmit(data: MedicineFormValues) {
          if (!medicine || isSubmitting) return

          setIsSubmitting(true)
          setSubmitError("")

          try {
               const updatedMedicine = {
                    ...medicine,
                    ...data,
               }

               const medicineIndex = mockMedicines.findIndex(
                    (item) => item.id === id
               )

               if (medicineIndex === -1) {
                    throw new Error(
                         "Medicine could not be found in the data."
                    )
               }

               // Update the in-memory mock data.
               mockMedicines[medicineIndex] = updatedMedicine

               // Update the medicine details cache.
               void mutate(
                    ["medicine", id],
                    updatedMedicine,
                    { revalidate: false }
               ).catch((error) => {
                    console.error("Could not update medicine cache:", error)
               })

               // Update the medicine list cache.
               void mutate(
                    ["medicines", undefined],
                    (current: typeof mockMedicines | undefined) =>
                         current?.map((item) =>
                              item.id === id ? updatedMedicine : item
                         ),
                    { revalidate: false }
               ).catch((error) => {
                    console.error("Could not update medicine list cache:", error)
               })

               router.push(`/medicines/${id}`)
          } catch (error) {
               setSubmitError(
                    error instanceof Error
                         ? error.message
                         : "Something went wrong while updating the medicine."
               )
          } finally {
               setIsSubmitting(false)
          }
     }

     const errors = form.formState.errors

     if (isLoading) {
          return (
               <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    <span className="ml-2 text-muted-foreground">
                         Loading medicine...
                    </span>
               </div>
          )
     }

     if (!medicine) {
          return (
               <div className="space-y-4 max-w-4xl mx-auto">
                    <h1 className="text-2xl font-bold">Medicine not found</h1>
                    <p className="text-muted-foreground">
                         The medicine you are trying to edit does not exist.
                    </p>
                    <Button onClick={() => router.push("/medicines")}>
                         <ArrowLeft className="mr-2 h-4 w-4" />
                         Back to medicines
                    </Button>
               </div>
          )
     }

     return (
          <div className="space-y-6 max-w-4xl mx-auto pb-10">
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
                              Edit medicine
                         </h1>
                         <p className="text-muted-foreground">
                              Update the information for {medicine.brandName}.
                         </p>
                    </div>
               </div>

               {submitError && (
                    <Alert variant="destructive">
                         <AlertDescription>{submitError}</AlertDescription>
                    </Alert>
               )}

               <Card className="border-muted">
                    <CardHeader>
                         <CardTitle>Medicine information</CardTitle>
                         <CardDescription>
                              Update the medicine details below. Fields marked
                              with * are required.
                         </CardDescription>
                    </CardHeader>

                    <CardContent>
                         <form
                              onSubmit={form.handleSubmit(onSubmit)}
                              className="space-y-6"
                         >
                              <div className="space-y-4">
                                   <h3 className="text-sm font-semibold border-b pb-2">
                                        Medicine information
                                   </h3>

                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                             <label className="text-sm font-medium">
                                                  Brand name *
                                             </label>
                                             <Input
                                                  placeholder="e.g., Amoxil 500"
                                                  {...form.register("brandName")}
                                             />
                                             {errors.brandName && (
                                                  <p className="text-sm text-destructive">
                                                       {errors.brandName.message}
                                                  </p>
                                             )}
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium">
                                                  Generic name *
                                             </label>
                                             <Input
                                                  placeholder="e.g., Amoxicillin"
                                                  {...form.register("genericName")}
                                             />
                                             {errors.genericName && (
                                                  <p className="text-sm text-destructive">
                                                       {errors.genericName.message}
                                                  </p>
                                             )}
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium">
                                                  Manufacturer *
                                             </label>
                                             <Input
                                                  placeholder="Manufacturer name"
                                                  {...form.register("manufacturer")}
                                             />
                                             {errors.manufacturer && (
                                                  <p className="text-sm text-destructive">
                                                       {errors.manufacturer.message}
                                                  </p>
                                             )}
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium">
                                                  Category *
                                             </label>
                                             <PremiumSelect
                                                  field={form.register("category")}
                                                  options={categories}
                                                  placeholder="Select category"
                                                  error={errors.category?.message}
                                             />
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium">
                                                  Dosage form *
                                             </label>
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
                                             <label className="text-sm font-medium">
                                                  Strength *
                                             </label>
                                             <Input
                                                  placeholder="e.g., 500"
                                                  {...form.register("strength")}
                                             />
                                             {errors.strength && (
                                                  <p className="text-sm text-destructive">
                                                       {errors.strength.message}
                                                  </p>
                                             )}
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium">
                                                  Strength unit *
                                             </label>
                                             <PremiumSelect
                                                  field={form.register("strengthUnit")}
                                                  options={strengthUnits}
                                                  placeholder="Select unit"
                                                  error={errors.strengthUnit?.message}
                                             />
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium">
                                                  Packaging unit *
                                             </label>
                                             <PremiumSelect
                                                  field={form.register("packagingUnit")}
                                                  options={packagingUnits}
                                                  placeholder="Select packaging"
                                                  error={errors.packagingUnit?.message}
                                             />
                                        </div>
                                   </div>
                              </div>

                              <div className="space-y-4 pt-4 border-t">
                                   <h3 className="text-sm font-semibold border-b pb-2">
                                        Pricing and stock settings
                                   </h3>

                                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="space-y-2">
                                             <label className="text-sm font-medium">
                                                  Purchase price (ETB) *
                                             </label>
                                             <Input
                                                  type="number"
                                                  step="0.01"
                                                  min="0"
                                                  {...form.register("purchasePrice", {
                                                       valueAsNumber: true,
                                                  })}
                                             />
                                             {errors.purchasePrice && (
                                                  <p className="text-sm text-destructive">
                                                       {errors.purchasePrice.message}
                                                  </p>
                                             )}
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium">
                                                  Selling price (ETB) *
                                             </label>
                                             <Input
                                                  type="number"
                                                  step="0.01"
                                                  min="0"
                                                  {...form.register("sellingPrice", {
                                                       valueAsNumber: true,
                                                  })}
                                             />
                                             {errors.sellingPrice && (
                                                  <p className="text-sm text-destructive">
                                                       {errors.sellingPrice.message}
                                                  </p>
                                             )}
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium">
                                                  Minimum stock level *
                                             </label>
                                             <Input
                                                  type="number"
                                                  min="0"
                                                  {...form.register("minimumStockLevel", {
                                                       valueAsNumber: true,
                                                  })}
                                             />
                                             {errors.minimumStockLevel && (
                                                  <p className="text-sm text-destructive">
                                                       {errors.minimumStockLevel.message}
                                                  </p>
                                             )}
                                        </div>
                                   </div>

                                   <div className="space-y-2">
                                        <label className="text-sm font-medium">
                                             Barcode (optional)
                                        </label>
                                        <Input
                                             placeholder="Scan or enter barcode"
                                             {...form.register("barcode")}
                                        />
                                   </div>

                                   <div className="space-y-2">
                                        <label className="text-sm font-medium">
                                             Description (optional)
                                        </label>
                                        <Textarea
                                             placeholder="Additional information about this medicine..."
                                             className="resize-none bg-background"
                                             rows={3}
                                             {...form.register("description")}
                                        />
                                   </div>
                              </div>

                              <div className="flex items-center justify-end gap-4 pt-6 border-t">
                                   <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => router.back()}
                                   >
                                        Cancel
                                   </Button>

                                   <Button
                                        type="submit"
                                        disabled={isSubmitting}
                                   >
                                        {isSubmitting ? (
                                             <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : (
                                             <Save className="mr-2 h-4 w-4" />
                                        )}
                                        Save changes
                                   </Button>
                              </div>
                         </form>
                    </CardContent>
               </Card>
          </div>
     )
}

export default function EditMedicinePage() {
     return (
          <Suspense
               fallback={
                    <div className="flex items-center justify-center py-20">
                         <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                         <span className="ml-2 text-muted-foreground">
                              Loading edit page...
                         </span>
                    </div>
               }
          >
               <EditMedicineForm />
          </Suspense>
     )
}
