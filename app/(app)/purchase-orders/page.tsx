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

import {
     purchaseOrders,
     suppliers,
     medicines,
} from "@/lib/mock-data"

export default function PurchaseOrdersPage() {
     // Calculate the total value of each purchase order
     const ordersWithDetails = purchaseOrders.map((order) => {
          const supplier = suppliers.find(
               (s) => s.id === order.supplierId
          )

          const total = order.items.reduce(
               (sum, item) => sum + item.quantity * item.unitPrice,
               0
          )

          return {
               ...order,
               supplierName: supplier?.name ?? "Unknown supplier",
               total,
          }
     })

     // Choose a badge style based on order status
     function getStatusVariant(status: string) {
          switch (status) {
               case "submitted":
                    return "default"
               case "received":
                    return "success"
               case "partially_received":
                    return "warning"
               case "cancelled":
                    return "destructive"
               default:
                    return "secondary"
          }
     }

     // Make status easier to read
     function formatStatus(status: string) {
          return status
               .split("_")
               .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
               .join(" ")
     }

     return (
          <div className="space-y-6">
               <p className="text-muted-foreground">
                    Create and manage orders placed with medicine suppliers.
               </p>

               <Card className="border-muted">
                    <CardHeader>
                         <CardTitle>Purchase Orders</CardTitle>
                         <CardDescription>
                              {ordersWithDetails.length} purchase orders
                         </CardDescription>
                    </CardHeader>

                    <CardContent>
                         <div className="rounded-md border">
                              <Table>
                                   <TableHeader>
                                        <TableRow className="bg-muted/50">
                                             <TableHead className="font-semibold">
                                                  Order ID
                                             </TableHead>
                                             <TableHead className="font-semibold">
                                                  Supplier
                                             </TableHead>
                                             <TableHead className="font-semibold">
                                                  Order Date
                                             </TableHead>
                                             <TableHead className="font-semibold">
                                                  Expected Delivery
                                             </TableHead>
                                             <TableHead className="font-semibold text-center">
                                                  Items
                                             </TableHead>
                                             <TableHead className="font-semibold text-right">
                                                  Total
                                             </TableHead>
                                             <TableHead className="font-semibold text-center">
                                                  Status
                                             </TableHead>
                                        </TableRow>
                                   </TableHeader>

                                   <TableBody>
                                        {ordersWithDetails.length === 0 ? (
                                             <TableRow>
                                                  <TableCell
                                                       colSpan={7}
                                                       className="py-8 text-center text-muted-foreground"
                                                  >
                                                       No purchase orders found.
                                                  </TableCell>
                                             </TableRow>
                                        ) : (
                                             ordersWithDetails.map((order) => (
                                                  <TableRow key={order.id}>
                                                       <TableCell className="font-mono text-xs">
                                                            {order.id}
                                                       </TableCell>

                                                       <TableCell className="font-medium">
                                                            {order.supplierName}
                                                       </TableCell>

                                                       <TableCell>
                                                            {order.orderDate}
                                                       </TableCell>

                                                       <TableCell>
                                                            {order.expectedDeliveryDate}
                                                       </TableCell>

                                                       <TableCell className="text-center">
                                                            {order.items.length}
                                                       </TableCell>

                                                       <TableCell className="text-right font-medium">
                                                            {order.total.toFixed(2)}
                                                       </TableCell>

                                                       <TableCell className="text-center">
                                                            <Badge
                                                                 variant={getStatusVariant(order.status) as "default" | "success" | "warning" | "destructive" | "secondary"}
                                                            >
                                                                 {formatStatus(order.status)}
                                                            </Badge>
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
