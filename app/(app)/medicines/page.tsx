"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
import { Plus, Search, Filter, Edit, Eye } from "lucide-react"


const mockMedicines = [
     {
          id: "MED-001",
          name: "Amoxicillin",
          genericName: "Amoxicillin",
          dosageForm: "Capsule",
          strength: "500mg",
          category: "Antibiotics",
          manufacturer: "Ethiopian Pharma",
          totalStock: 420,
          status: "In stock",
     },
     {
          id: "MED-002",
          name: "Paracetamol",
          genericName: "Acetaminophen",
          dosageForm: "Tablet",
          strength: "500mg",
          category: "Analgesics",
          manufacturer: "Addis Pharma",
          totalStock: 1200,
          status: "In stock",
     },
     {
          id: "MED-003",
          name: "Metformin",
          genericName: "Metformin HCl",
          dosageForm: "Tablet",
          strength: "850mg",
          category: "Antidiabetics",
          manufacturer: "Global Meds",
          totalStock: 0,
          status: "Out of stock",
     },
     {
          id: "MED-004",
          name: "Omeprazole",
          genericName: "Omeprazole",
          dosageForm: "Capsule",
          strength: "20mg",
          category: "Antacids",
          manufacturer: "PharmaCorp",
          totalStock: 380,
          status: "In stock",
     },
     {
          id: "MED-005",
          name: "Ibuprofen",
          genericName: "Ibuprofen",
          dosageForm: "Tablet",
          strength: "400mg",
          category: "Analgesics",
          manufacturer: "MediEth",
          totalStock: 650,
          status: "In stock",
     },
     {
          id: "MED-006",
          name: "Cetirizine",
          genericName: "Cetirizine HCl",
          dosageForm: "Tablet",
          strength: "10mg",
          category: "Antihistamines",
          manufacturer: "AllergyFree Ltd",
          totalStock: 280,
          status: "In stock",
     },
     {
          id: "MED-007",
          name: "Azithromycin",
          genericName: "Azithromycin",
          dosageForm: "Tablet",
          strength: "250mg",
          category: "Antibiotics",
          manufacturer: "Ethiopian Pharma",
          totalStock: 0,
          status: "Out of stock",
     },
     {
          id: "MED-008",
          name: "Salbutamol",
          genericName: "Salbutamol",
          dosageForm: "Inhaler",
          strength: "100mcg",
          category: "Respiratory",
          manufacturer: "BreathEasy",
          totalStock: 45,
          status: "Low stock",
     },
]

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

     const filteredMedicines = mockMedicines.filter((med) => {
          const matchesSearch =
               med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
               med.genericName.toLowerCase().includes(searchTerm.toLowerCase()) ||
               med.id.toLowerCase().includes(searchTerm.toLowerCase())
          const matchesCategory =
               categoryFilter === "All categories" || med.category === categoryFilter
          return matchesSearch && matchesCategory
     })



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
                                        {filteredMedicines.length} of {mockMedicines.length} medicines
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
                                   <SelectTrigger className="w-full sm:w-[200px]">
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
                                             filteredMedicines.map((med) => (
                                                  <TableRow key={med.id}>
                                                       <TableCell className="font-mono text-xs">{med.id}</TableCell>
                                                       <TableCell className="font-medium">{med.name}</TableCell>
                                                       <TableCell className="text-muted-foreground">{med.genericName}</TableCell>
                                                       <TableCell>{med.dosageForm}</TableCell>
                                                       <TableCell>{med.strength}</TableCell>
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
                                                                                ? "secondary"
                                                                                : "default"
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
                                                                 <Button variant="ghost" size="sm">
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