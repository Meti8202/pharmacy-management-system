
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
import { Input } from "@/components/ui/input"
import {
     Select,
     SelectContent,
     SelectItem,
     SelectTrigger,
     SelectValue,
} from "@/components/ui/select"

import {
     Plus,
     Search,
     Filter,
     Edit,
     Eye,
     Loader2,
} from "lucide-react"

import { useMedicines } from "@/hooks/use-medicines"
import { medicines as mockMedicines, batches } from "@/lib/mock-data"
import { getAvailableStock } from "@/lib/inventory-utils"

export default function MedicinesPage() {
     const router = useRouter()

     const [searchTerm, setSearchTerm] = useState("")
     const [categoryFilter, setCategoryFilter] = useState("All categories")

     const [today, setToday] = useState<Date | null>(null)

     useEffect(() => {
          setToday(new Date())
     }, [])

     // use the medicine hook, with mock data as the fallback
     const { medicines: apiMedicines, isLoading } = useMedicines()

     const medicines =
          apiMedicines.length > 0 ? apiMedicines : mockMedicines

     // generate categories from the medicines currently available
     const categories = [
          "All categories",
          ...Array.from(
               new Set(medicines.map(medicine => medicine.category))
          ).sort((a, b) => a.localeCompare(b)),
     ]

     if (!today) {
          return (
               <div className="flex items-center justify-center min-h-100">
                    <p className="text-muted-foreground">Loading medicines...</p>
               </div>
          )
     }

     // calculate stock and status using the shared inventory rules
     const medicinesWithStock = medicines.map((med) => {
          const medBatches = batches[med.id] || []

          const totalStock = getAvailableStock(medBatches, today)

          // Find available batches with valid expiry dates
          const availableBatches = medBatches.filter((batch) => {
               return getAvailableStock([batch], today) > 0
          })

          // Check whether an available batch expires within 60 days
          const hasNearExpiryBatch = availableBatches.some((batch) => {
               const expiryDateString = String(batch.expiryDate ?? "")

               // Accept valid YYYY-MM-DD date strings only
               if (!/^\d{4}-\d{2}-\d{2}$/.test(expiryDateString)) {
                    return false
               }

               const [year, month, day] = expiryDateString
                    .split("-")
                    .map(Number)

               const expiryDate = new Date(
                    Date.UTC(year, month - 1, day)
               )

               // Reject invalid calendar dates
               if (
                    expiryDate.getUTCFullYear() !== year ||
                    expiryDate.getUTCMonth() !== month - 1 ||
                    expiryDate.getUTCDate() !== day
               ) {
                    return false
               }

               const todayDate = Date.UTC(
                    today.getUTCFullYear(),
                    today.getUTCMonth(),
                    today.getUTCDate()
               )

               const daysUntilExpiry = Math.floor(
                    (expiryDate.getTime() - todayDate) /
                    (1000 * 60 * 60 * 24)
               )

               return daysUntilExpiry >= 0 && daysUntilExpiry <= 60
          })

          // Apply the same status priority used by the other inventory pages
          let status = "In stock"

          if (totalStock === 0) {
               status = "Out of stock"
          } else if (totalStock <= med.minimumStockLevel) {
               status = "Low stock"
          } else if (hasNearExpiryBatch) {
               status = "Expiry soon"
          }

          return {
               ...med,
               totalStock,
               status,
          }
     })

     // apply search and category filters
     const filteredMedicines = medicinesWithStock.filter((med) => {
          const search = searchTerm.toLowerCase()

          const matchesSearch =
               med.brandName.toLowerCase().includes(search) ||
               med.genericName.toLowerCase().includes(search) ||
               med.id.toLowerCase().includes(search)

          const matchesCategory =
               categoryFilter === "All categories" ||
               med.category === categoryFilter

          return matchesSearch && matchesCategory
     })

     if (isLoading) {
          return (
               <div className="flex items-center justify-center min-h-100">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
               </div>
          )
     }

     return (
          <div className="space-y-6">
               <p className="text-muted-foreground">
                    Manage your medicine catalog. Register new medicines and view stock levels.
               </p>

               <Card className="border-muted">
                    <CardHeader>
                         <div className="flex items-center justify-between">
                              <div>
                                   <CardTitle>Medicines</CardTitle>
                                   <CardDescription>
                                        {filteredMedicines.length} of {medicines.length} medicines
                                   </CardDescription>
                              </div>

                              <Button
                                   onClick={() => router.push("/medicines/register")}
                              >
                                   <Plus className="mr-2 h-4 w-4" />
                                   Register medicine
                              </Button>
                         </div>
                    </CardHeader>

                    <CardContent>
                         <div className="flex flex-col sm:flex-row gap-4 mb-6">
                              <div className="relative flex-1">
                                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                                   <Input
                                        placeholder="Search by name, generic name, or ID..."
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
                                        {categories.map((cat) => (
                                             <SelectItem key={cat} value={cat}>
                                                  {cat}
                                             </SelectItem>
                                        ))}
                                   </SelectContent>
                              </Select>
                         </div>

                         <div className="rounded-md border">
                              <Table>
                                   <TableHeader>
                                        <TableRow className="bg-muted/50">
                                             <TableHead className="font-semibold">ID</TableHead>
                                             <TableHead className="font-semibold">Name</TableHead>
                                             <TableHead className="font-semibold">Generic Name</TableHead>
                                             <TableHead className="font-semibold">Dosage Form</TableHead>
                                             <TableHead className="font-semibold">Strength</TableHead>
                                             <TableHead className="font-semibold">Category</TableHead>
                                             <TableHead className="font-semibold text-right">Total Stock</TableHead>
                                             <TableHead className="font-semibold text-center">Status</TableHead>
                                             <TableHead className="font-semibold text-right">Actions</TableHead>
                                        </TableRow>
                                   </TableHeader>

                                   <TableBody>
                                        {filteredMedicines.length === 0 ? (
                                             <TableRow>
                                                  <TableCell
                                                       colSpan={9}
                                                       className="text-center py-8 text-muted-foreground"
                                                  >
                                                       No medicines found matching your criteria.
                                                  </TableCell>
                                             </TableRow>
                                        ) : (
                                             filteredMedicines.map((med) => (
                                                  <TableRow key={med.id}>
                                                       <TableCell className="font-mono text-xs">
                                                            {med.id}
                                                       </TableCell>

                                                       <TableCell className="font-medium">
                                                            {med.brandName}
                                                       </TableCell>

                                                       <TableCell className="text-muted-foreground">
                                                            {med.genericName}
                                                       </TableCell>

                                                       <TableCell>
                                                            {med.dosageForm}
                                                       </TableCell>

                                                       <TableCell>
                                                            {med.strength} {med.strengthUnit}
                                                       </TableCell>

                                                       <TableCell>
                                                            <Badge variant="outline">
                                                                 {med.category}
                                                            </Badge>
                                                       </TableCell>

                                                       <TableCell className="text-right font-medium">
                                                            {med.totalStock}
                                                       </TableCell>

                                                       <TableCell className="text-center">
                                                            <Badge
                                                                 variant={
                                                                      med.status === "Out of stock"
                                                                           ? "destructive"
                                                                           : med.status === "Low stock" ||
                                                                                med.status === "Expiry soon"
                                                                                ? "warning"
                                                                                : "success"
                                                                 }
                                                            >
                                                                 {med.status}
                                                            </Badge>
                                                       </TableCell>

                                                       <TableCell className="text-right">
                                                            <div className="flex justify-end gap-2">
                                                                 <Button
                                                                      variant="ghost"
                                                                      size="sm"
                                                                      onClick={() =>
                                                                           router.push(`/medicines/${med.id}`)
                                                                      }
                                                                 >
                                                                      <Eye className="h-4 w-4" />
                                                                 </Button>

                                                                 <Button
                                                                      variant="ghost"
                                                                      size="sm"
                                                                      onClick={() =>
                                                                           router.push(`/medicines/${med.id}/edit`)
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
          </div>
     )
}
