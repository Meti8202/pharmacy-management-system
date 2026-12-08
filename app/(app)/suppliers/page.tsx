"use client"

import { useState } from "react"
import {
     suppliers as mockSuppliers,
     type Supplier,
} from "@/lib/mock-data"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"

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

import {
     Dialog,
     DialogContent,
     DialogDescription,
     DialogFooter,
     DialogHeader,
     DialogTitle,
} from "@/components/ui/dialog"

import { Search, Plus, Pencil } from "lucide-react"

const emptyForm = {
     name: "",
     contactPerson: "",
     phone: "",
     email: "",
     address: "",
}

export default function SuppliersPage() {
     const [supplierList, setSupplierList] =
          useState<Supplier[]>(mockSuppliers)

     const [searchTerm, setSearchTerm] = useState("")
     const [dialogOpen, setDialogOpen] = useState(false)
     const [form, setForm] = useState(emptyForm)
     const [editingSupplierId, setEditingSupplierId] =
          useState<string | null>(null)

     const filteredSuppliers = supplierList.filter((supplier) =>
          [
               supplier.name,
               supplier.contactPerson,
               supplier.phone,
               supplier.email,
               supplier.address,
               supplier.id,
          ].some((value) =>
               value.toLowerCase().includes(searchTerm.toLowerCase())
          )
     )

     function handleAdd() {
          setEditingSupplierId(null)
          setForm(emptyForm)
          setDialogOpen(true)
     }

     function handleEdit(supplier: Supplier) {
          setEditingSupplierId(supplier.id)

          setForm({
               name: supplier.name,
               contactPerson: supplier.contactPerson,
               phone: supplier.phone,
               email: supplier.email,
               address: supplier.address,
          })

          setDialogOpen(true)
     }

     function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
          event.preventDefault()

          if (editingSupplierId) {
               setSupplierList((current) =>
                    current.map((supplier) =>
                         supplier.id === editingSupplierId
                              ? { ...supplier, ...form }
                              : supplier
                    )
               )
          } else {
               const highestId = supplierList.reduce(
                    (highest, supplier) => {
                         const number = Number(
                              supplier.id.replace("SUP-", "")
                         )

                         return Math.max(highest, number)
                    },
                    0
               )

               const newSupplier: Supplier = {
                    id: `SUP-${String(highestId + 1).padStart(3, "0")}`,
                    ...form,
                    status: "active",
               }

               setSupplierList((current) => [
                    ...current,
                    newSupplier,
               ])
          }

          setForm(emptyForm)
          setEditingSupplierId(null)
          setDialogOpen(false)
     }

     function toggleSupplierStatus(supplier: Supplier) {
          setSupplierList((current) =>
               current.map((item) =>
                    item.id === supplier.id
                         ? {
                              ...item,
                              status:
                                   item.status === "active"
                                        ? "inactive"
                                        : "active",
                         }
                         : item
               )
          )
     }

     return (
          <div className="space-y-6">
               <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                         <h1 className="text-2xl font-bold tracking-tight">
                              Suppliers
                         </h1>

                         <p className="text-muted-foreground">
                              Manage your medicine suppliers and their
                              contact information.
                         </p>
                    </div>

                    <Button onClick={handleAdd}>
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
                         <div className="relative mb-4 max-w-sm">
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
                                        <TableHead>Supplier ID</TableHead>
                                        <TableHead>Supplier</TableHead>
                                        <TableHead>Contact Person</TableHead>
                                        <TableHead>Phone</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Address</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Actions</TableHead>
                                   </TableRow>
                              </TableHeader>

                              <TableBody>
                                   {filteredSuppliers.length > 0 ? (
                                        filteredSuppliers.map((supplier) => (
                                             <TableRow key={supplier.id}>
                                                  <TableCell className="font-medium">
                                                       {supplier.id}
                                                  </TableCell>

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

                                                  <TableCell>
                                                       <div className="flex flex-wrap gap-2">
                                                            <Button
                                                                 variant="outline"
                                                                 size="sm"
                                                                 onClick={() =>
                                                                      handleEdit(supplier)
                                                                 }
                                                            >
                                                                 <Pencil className="mr-2 h-4 w-4" />
                                                                 Edit
                                                            </Button>

                                                            <Button
                                                                 variant="outline"
                                                                 size="sm"
                                                                 onClick={() =>
                                                                      toggleSupplierStatus(supplier)
                                                                 }
                                                            >
                                                                 {supplier.status === "active"
                                                                      ? "Deactivate"
                                                                      : "Activate"}
                                                            </Button>
                                                       </div>
                                                  </TableCell>
                                             </TableRow>
                                        ))
                                   ) : (
                                        <TableRow>
                                             <TableCell
                                                  colSpan={8}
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

               <Dialog
                    open={dialogOpen}
                    onOpenChange={setDialogOpen}
               >
                    <DialogContent className="bg-background">
                         <DialogHeader>
                              <DialogTitle>
                                   {editingSupplierId
                                        ? "Edit Supplier"
                                        : "Add New Supplier"}
                              </DialogTitle>

                              <DialogDescription>
                                   {editingSupplierId
                                        ? "Update the supplier's contact information below."
                                        : "Enter the supplier's contact information below."}
                              </DialogDescription>
                         </DialogHeader>

                         <form
                              onSubmit={handleSubmit}
                              className="space-y-4"
                         >
                              <div className="space-y-2">
                                   <Label htmlFor="name">
                                        Supplier Name
                                   </Label>

                                   <Input
                                        id="name"
                                        value={form.name}
                                        onChange={(event) =>
                                             setForm({
                                                  ...form,
                                                  name: event.target.value,
                                             })
                                        }
                                        placeholder="Enter supplier name"
                                        required
                                   />
                              </div>

                              <div className="space-y-2">
                                   <Label htmlFor="contactPerson">
                                        Contact Person
                                   </Label>

                                   <Input
                                        id="contactPerson"
                                        value={form.contactPerson}
                                        onChange={(event) =>
                                             setForm({
                                                  ...form,
                                                  contactPerson: event.target.value,
                                             })
                                        }
                                        placeholder="Enter contact person's name"
                                        required
                                   />
                              </div>

                              <div className="space-y-2">
                                   <Label htmlFor="phone">
                                        Phone Number
                                   </Label>

                                   <Input
                                        id="phone"
                                        type="tel"
                                        value={form.phone}
                                        onChange={(event) =>
                                             setForm({
                                                  ...form,
                                                  phone: event.target.value,
                                             })
                                        }
                                        placeholder="Enter phone number"
                                        required
                                   />
                              </div>

                              <div className="space-y-2">
                                   <Label htmlFor="email">
                                        Email Address
                                   </Label>

                                   <Input
                                        id="email"
                                        type="email"
                                        value={form.email}
                                        onChange={(event) =>
                                             setForm({
                                                  ...form,
                                                  email: event.target.value,
                                             })
                                        }
                                        placeholder="Enter email address"
                                        required
                                   />
                              </div>

                              <div className="space-y-2">
                                   <Label htmlFor="address">
                                        Address
                                   </Label>

                                   <Input
                                        id="address"
                                        value={form.address}
                                        onChange={(event) =>
                                             setForm({
                                                  ...form,
                                                  address: event.target.value,
                                             })
                                        }
                                        placeholder="Enter supplier address"
                                        required
                                   />
                              </div>

                              <DialogFooter>
                                   <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => {
                                             setDialogOpen(false)
                                             setForm(emptyForm)
                                             setEditingSupplierId(null)
                                        }}
                                   >
                                        Cancel
                                   </Button>

                                   <Button type="submit">
                                        {editingSupplierId
                                             ? "Update Supplier"
                                             : "Save Supplier"}
                                   </Button>
                              </DialogFooter>
                         </form>
                    </DialogContent>
               </Dialog>
          </div>
     )
}
