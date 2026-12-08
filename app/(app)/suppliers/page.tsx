"use client"

import { useState } from "react"
import { Search, Plus } from "lucide-react"

import { suppliers } from "@/lib/mock-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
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

export default function SuppliersPage() {
     const [searchTerm, setSearchTerm] = useState("")

     const filteredSuppliers = suppliers.filter((supplier) =>
          [
               supplier.name,
               supplier.contactPerson,
               supplier.phone,
               supplier.email,
          ].some((value) =>
               value.toLowerCase().includes(searchTerm.toLowerCase())
          )
     )

     return (
          <div className="space-y-6">
               <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                         <h1 className="text-2xl font-bold tracking-tight">
                              Suppliers
                         </h1>
                         <p className="text-muted-foreground">
                              Manage your medicine suppliers and their contact information.
                         </p>
                    </div>

                    <Button>
                         <Plus className="mr-2 h-4 w-4" />
                         Add Supplier
                    </Button>
               </div>

               <Card>
                    <CardHeader>
                         <CardTitle>Supplier Directory</CardTitle>
                         <CardDescription>
                              View and search your registered suppliers.
                         </CardDescription>
                    </CardHeader>

                    <CardContent>
                         <div className="mb-4 relative max-w-sm">
                              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                              <Input
                                   placeholder="Search suppliers..."
                                   value={searchTerm}
                                   onChange={(event) =>
                                        setSearchTerm(event.target.value)
                                   }
                                   className="pl-9"
                              />
                         </div>

                         <Table>
                              <TableHeader>
                                   <TableRow>
                                        <TableHead>Supplier</TableHead>
                                        <TableHead>Contact Person</TableHead>
                                        <TableHead>Phone</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Address</TableHead>
                                        <TableHead>Status</TableHead>
                                   </TableRow>
                              </TableHeader>

                              <TableBody>
                                   {filteredSuppliers.length > 0 ? (
                                        filteredSuppliers.map((supplier) => (
                                             <TableRow key={supplier.id}>
                                                  <TableCell className="font-medium">
                                                       {supplier.name}
                                                  </TableCell>
                                                  <TableCell>
                                                       {supplier.contactPerson}
                                                  </TableCell>
                                                  <TableCell>
                                                       {supplier.phone}
                                                  </TableCell>
                                                  <TableCell>
                                                       {supplier.email}
                                                  </TableCell>
                                                  <TableCell>
                                                       {supplier.address}
                                                  </TableCell>
                                                  <TableCell>
                                                       <Badge
                                                            variant={
                                                                 supplier.status === "active"
                                                                      ? "default"
                                                                      : "secondary"
                                                            }
                                                       >
                                                            {supplier.status}
                                                       </Badge>
                                                  </TableCell>
                                             </TableRow>
                                        ))
                                   ) : (
                                        <TableRow>
                                             <TableCell
                                                  colSpan={6}
                                                  className="h-24 text-center text-muted-foreground"
                                             >
                                                  No suppliers found.
                                             </TableCell>
                                        </TableRow>
                                   )}
                              </TableBody>
                         </Table>
                    </CardContent>
               </Card>
          </div>
     )
}
