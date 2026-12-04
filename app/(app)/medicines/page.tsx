"use client"

import { JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Filter, Edit, Eye, Loader2 } from "lucide-react"
import { useMedicines } from "@/hooks/use-medicines"
import { batches } from "@/lib/mock-data" // until API ready

const categories = [
     "All categories",
     "Antibiotics",
     "Analgesics",
     "Antidiabetics",
     "Antacids",
     "Antihistamines",
     "Respiratory",
]

export default function MedicinesPage() {
     const router = useRouter()
     const [searchTerm, setSearchTerm] = useState("")
     const [categoryFilter, setCategoryFilter] = useState("All categories")

     // will switch to API when backend is ready
     const { medicines: apiMedicines, isLoading } = useMedicines()

     // use mock data until API is connected
     const medicines = apiMedicines.length > 0 ? apiMedicines : require('@/lib/mock-data').medicines

     // calculate stock for each medicine from batches
     const medicinesWithStock = medicines.map((med: { id: string | number; minimumStockLevel: number }) => {
          const medBatches = batches[med.id] || []
          const activeBatches = medBatches.filter(b => b.status !== "expired")
          const totalStock = activeBatches.reduce((sum, b) => sum + b.quantity, 0)
          let status = "In stock"
          if (totalStock === 0) status = "Out of stock"
          else if (totalStock <= med.minimumStockLevel) status = "Low stock"
          return {
               ...med,
               totalStock,
               status,
          }
     })

     const filteredMedicines = medicinesWithStock.filter((med: { brandName: string; genericName: string; id: string; category: string }) => {
          const matchesSearch =
               med.brandName.toLowerCase().includes(searchTerm.toLowerCase()) ||
               med.genericName.toLowerCase().includes(searchTerm.toLowerCase()) ||
               med.id.toLowerCase().includes(searchTerm.toLowerCase())
          const matchesCategory =
               categoryFilter === "All categories" || med.category === categoryFilter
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
                              <Button onClick={() => router.push("/medicines/register")}>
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
                              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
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
                                                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                                                       No medicines found matching your criteria.
                                                  </TableCell>
                                             </TableRow>
                                        ) : (
                                             filteredMedicines.map((med: { id: boolean | Key | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; brandName: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; genericName: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; dosageForm: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined> | null | undefined; strength: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; strengthUnit: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; category: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; totalStock: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; status: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined }) => (
                                                  <TableRow key={med.id}>
                                                       <TableCell className="font-mono text-xs">{med.id}</TableCell>
                                                       <TableCell className="font-medium">{med.brandName}</TableCell>
                                                       <TableCell className="text-muted-foreground">{med.genericName}</TableCell>
                                                       <TableCell>{med.dosageForm}</TableCell>
                                                       <TableCell>{med.strength} {med.strengthUnit}</TableCell>
                                                       <TableCell>
                                                            <Badge variant="outline">{med.category}</Badge>
                                                       </TableCell>
                                                       <TableCell className="text-right font-medium">{med.totalStock}</TableCell>
                                                       <TableCell className="text-center">
                                                            <Badge
                                                                 variant={
                                                                      med.status === "Out of stock"
                                                                           ? "destructive"
                                                                           : med.status === "Low stock"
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
                                                                      onClick={() => router.push(`/medicines/${med.id}`)}
                                                                 >
                                                                      <Eye className="h-4 w-4" />
                                                                 </Button>
                                                                 <Button
                                                                      variant="ghost"
                                                                      size="sm"
                                                                      onClick={() => router.push(`/medicines/${med.id}/edit`)}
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