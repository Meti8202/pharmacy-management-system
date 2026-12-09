// Mock data store - will be replaced with API calls later

export interface Medicine {
     id: string
     brandName: string
     genericName: string
     category: string
     dosageForm: string
     strength: string
     strengthUnit: string
     packagingUnit: string
     manufacturer: string
     purchasePrice: number
     sellingPrice: number
     minimumStockLevel: number
     barcode?: string
     description?: string
     createdAt: string
}

export interface Batch {
     batchNumber: string
     expiryDate: string
     quantity: number
     receivedDate: string
     supplier: string
     status: "active" | "expired" | "empty"
}

export interface Supplier {
     id: string
     name: string
     contactPerson: string
     phone: string
     email: string
     address: string
     status: "active" | "inactive"
}


export const suppliers: Supplier[] = [
     {
          id: "SUP-001",
          name: "Ethiopian Pharmaceuticals",
          contactPerson: "Abebe Kebede",
          phone: "0912345678",
          email: "info@ethiopianpharma.com",
          address: "Addis Ababa",
          status: "active",
     },
     {
          id: "SUP-002",
          name: "MedSource Trading",
          contactPerson: "Mekdes Alemu",
          phone: "0923456789",
          email: "sales@medsource.com",
          address: "Addis Ababa",
          status: "active",
     },
     {
          id: "SUP-003",
          name: "HealthCare Distributors",
          contactPerson: "Dawit Tadesse",
          phone: "0934567890",
          email: "contact@healthcare.com",
          address: "Adama",
          status: "inactive",
     },
]


export interface PurchaseOrderItem {
     medicineId: string
     quantity: number
     unitPrice: number
     receivedQuantity: number
}

export interface PurchaseOrder {
     id: string
     supplierId: string
     orderDate: string
     expectedDeliveryDate: string
     status: "draft" | "submitted" | "partially_received" | "received" | "cancelled"
     items: PurchaseOrderItem[]
}

export const purchaseOrders: PurchaseOrder[] = [
     {
          id: "PO-001",
          supplierId: "SUP-001",
          orderDate: "2026-12-01",
          expectedDeliveryDate: "2026-12-10",
          status: "submitted",
          items: [
               {
                    medicineId: "MED-001",
                    quantity: 200,
                    unitPrice: 45.00,
                    receivedQuantity: 0,
               },
               {
                    medicineId: "MED-002",
                    quantity: 300,
                    unitPrice: 12.00,
                    receivedQuantity: 0,
               },
          ],
     },
     {
          id: "PO-002",
          supplierId: "SUP-002",
          orderDate: "2026-12-05",
          expectedDeliveryDate: "2026-12-15",
          status: "draft",
          items: [
               {
                    medicineId: "MED-003",
                    quantity: 100,
                    unitPrice: 85.00,
                    receivedQuantity: 0,
               },
               {
                    medicineId: "MED-005",
                    quantity: 150,
                    unitPrice: 15.00,
                    receivedQuantity: 0,
               },
          ],
     },
]




export type PaymentMethod = "cash" | "card" | "mobile_money"

export interface SaleItem {
     medicineId: string
     batchNumber: string
     quantity: number
     unitPrice: number
     subtotal: number
}

export interface Sale {
     id: string
     saleDate: string
     items: SaleItem[]
     subtotal: number
     discount: number
     total: number
     paymentMethod: PaymentMethod
     amountPaid: number
     change: number
     status: "completed"
}


export const medicines: Medicine[] = [
     {
          id: "MED-001",
          brandName: "Amoxil",
          genericName: "Amoxicillin",
          category: "Antibiotics",
          dosageForm: "Capsule",
          strength: "500",
          strengthUnit: "mg",
          packagingUnit: "Strip of 10",
          manufacturer: "Ethiopian Pharma",
          purchasePrice: 45.00,
          sellingPrice: 65.00,
          minimumStockLevel: 100,
          barcode: "6291045600123",
          description: "Broad-spectrum antibiotic for bacterial infections. Store below 25°C.",
          createdAt: "2024-01-15",
     },
     {
          id: "MED-002",
          brandName: "Panadol",
          genericName: "Paracetamol",
          category: "Analgesics",
          dosageForm: "Tablet",
          strength: "500",
          strengthUnit: "mg",
          packagingUnit: "Strip of 10",
          manufacturer: "Addis Pharma",
          purchasePrice: 12.00,
          sellingPrice: 18.00,
          minimumStockLevel: 400,
          barcode: "6291045600456",
          description: "Pain reliever and fever reducer. Safe for most patients.",
          createdAt: "2024-01-20",
     },
     {
          id: "MED-003",
          brandName: "Glucophage",
          genericName: "Metformin",
          category: "Antidiabetics",
          dosageForm: "Tablet",
          strength: "850",
          strengthUnit: "mg",
          packagingUnit: "Box of 30",
          manufacturer: "Global Meds",
          purchasePrice: 85.00,
          sellingPrice: 120.00,
          minimumStockLevel: 50,
          barcode: "6291045600789",
          description: "Oral antidiabetic medication. Take with meals.",
          createdAt: "2024-02-01",
     },
     {
          id: "MED-004",
          brandName: "Losec",
          genericName: "Omeprazole",
          category: "Antacids",
          dosageForm: "Capsule",
          strength: "20",
          strengthUnit: "mg",
          packagingUnit: "Strip of 14",
          manufacturer: "PharmaCorp",
          purchasePrice: 38.00,
          sellingPrice: 55.00,
          minimumStockLevel: 80,
          barcode: "6291045601012",
          description: "Proton pump inhibitor for acid reflux. Take before meals.",
          createdAt: "2024-02-10",
     },
     {
          id: "MED-005",
          brandName: "Brufen",
          genericName: "Ibuprofen",
          category: "Analgesics",
          dosageForm: "Tablet",
          strength: "400",
          strengthUnit: "mg",
          packagingUnit: "Strip of 10",
          manufacturer: "MediEth",
          purchasePrice: 15.00,
          sellingPrice: 22.00,
          minimumStockLevel: 200,
          barcode: "6291045601345",
          description: "Anti-inflammatory pain reliever. Take with food.",
          createdAt: "2024-02-15",
     },
     {
          id: "MED-006",
          brandName: "Zyrtec",
          genericName: "Cetirizine",
          category: "Antihistamines",
          dosageForm: "Tablet",
          strength: "10",
          strengthUnit: "mg",
          packagingUnit: "Strip of 10",
          manufacturer: "AllergyFree Ltd",
          purchasePrice: 28.00,
          sellingPrice: 40.00,
          minimumStockLevel: 100,
          barcode: "6291045601678",
          description: "Antihistamine for allergy relief. May cause drowsiness.",
          createdAt: "2024-03-01",
     },
     {
          id: "MED-007",
          brandName: "Zithromax",
          genericName: "Azithromycin",
          category: "Antibiotics",
          dosageForm: "Tablet",
          strength: "250",
          strengthUnit: "mg",
          packagingUnit: "Strip of 6",
          manufacturer: "Ethiopian Pharma",
          purchasePrice: 120.00,
          sellingPrice: 165.00,
          minimumStockLevel: 60,
          barcode: "6291045602001",
          description: "Macrolide antibiotic. Complete full course as prescribed.",
          createdAt: "2024-03-10",
     },
     {
          id: "MED-008",
          brandName: "Ventolin",
          genericName: "Salbutamol",
          category: "Respiratory",
          dosageForm: "Inhaler",
          strength: "100",
          strengthUnit: "mcg",
          packagingUnit: "Inhaler",
          manufacturer: "BreathEasy",
          purchasePrice: 280.00,
          sellingPrice: 380.00,
          minimumStockLevel: 30,
          barcode: "6291045602334",
          description: "Bronchodilator for asthma. Use as needed for breathing difficulties.",
          createdAt: "2024-03-20",
     },
]

export const batches: Record<string, Batch[]> = {
     "MED-001": [
          {
               batchNumber: "AMX-2024-001",
               expiryDate: "2026-06-15",
               quantity: 180,
               receivedDate: "2024-01-20",
               supplier: "Ethiopian Pharma",
               status: "active",
          },
          {
               batchNumber: "AMX-2024-002",
               expiryDate: "2026-09-30",
               quantity: 240,
               receivedDate: "2024-03-10",
               supplier: "Ethiopian Pharma",
               status: "active",
          },
          {
               batchNumber: "AMX-2023-089",
               expiryDate: "2025-11-30",
               quantity: 45,
               receivedDate: "2023-11-01",
               supplier: "Ethiopian Pharma",
               status: "expired",
          },
     ],
     "MED-002": [
          {
               batchNumber: "PAR-2024-001",
               expiryDate: "2027-03-15",
               quantity: 850,
               receivedDate: "2024-02-25",
               supplier: "Addis Pharma",
               status: "active",
          },
     ],
     "MED-003": [],
     "MED-004": [
          {
               batchNumber: "OMP-2024-001",
               expiryDate: "2026-11-25",
               quantity: 320,
               receivedDate: "2024-02-15",
               supplier: "PharmaCorp",
               status: "active",
          },
     ],
     "MED-005": [
          {
               batchNumber: "IBU-2024-001",
               expiryDate: "2026-12-20",
               quantity: 450,
               receivedDate: "2024-02-20",
               supplier: "MediEth",
               status: "active",
          },
     ],
     "MED-006": [
          {
               batchNumber: "CET-2024-001",
               expiryDate: "2027-01-05",
               quantity: 196,
               receivedDate: "2024-03-05",
               supplier: "AllergyFree Ltd",
               status: "active",
          },
     ],
     "MED-007": [
          {
               batchNumber: "AZI-2024-001",
               expiryDate: "2026-12-20",
               quantity: 28,
               receivedDate: "2024-03-15",
               supplier: "Ethiopian Pharma",
               status: "active",
          },
     ],
     "MED-008": [
          {
               batchNumber: "SAL-2024-001",
               expiryDate: "2026-09-10",
               quantity: 45,
               receivedDate: "2024-03-25",
               supplier: "BreathEasy",
               status: "active",
          },
     ],
}

// Helper function to get medicine by ID
export function getMedicineById(id: string): Medicine | undefined {
     return medicines.find(m => m.id === id)
}

// Helper function to get batches by medicine ID
export function getBatchesByMedicineId(medicineId: string): Batch[] {
     return batches[medicineId] || []
}


export const sales: Sale[] = []
