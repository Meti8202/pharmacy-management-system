export type Medicine = {
  id: string;
  brandName: string;
  genericName: string;
  categoryId: string;
  dosageForm: string;
  strength: string;
  unit: string;
  purchasePrice: number;
  sellingPrice: number;
  barcode: string;
  reorderLevel: number;
  createdAt: string;
};

export type Category = {
  id: string;
  name: string;
  description: string;
};

export type Supplier = {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  status: "active" | "inactive";
};

export type PurchaseOrderItem = {
  id: string;
  medicineId: string;
  quantity: number;
  unitCost: number;
};

export type PurchaseOrderStatus =
  | "draft"
  | "submitted"
  | "partial"
  | "received"
  | "cancelled";

export type PurchaseOrder = {
  id: string;
  orderNo: string;
  supplierId: string;
  orderDate: string;
  expectedDate: string;
  status: PurchaseOrderStatus;
  note: string;
  items: PurchaseOrderItem[];
};

export type ReceiptLine = {
  medicineId: string;
  batchNo: string;
  expiryDate: string;
  quantity: number;
  unitCost: number;
};

export type GoodsReceipt = {
  id: string;
  receiptNo: string;
  orderId: string;
  supplierId: string;
  receivedDate: string;
  receivedBy: string;
  lines: ReceiptLine[];
};

export type Batch = {
  id: string;
  medicineId: string;
  batchNo: string;
  expiryDate: string;
  quantity: number;
  unitCost: number;
  supplierId: string;
};

export type SupplierReturn = {
  id: string;
  returnNo: string;
  supplierId: string;
  medicineId: string;
  batchNo: string;
  quantity: number;
  reason: string;
  returnDate: string;
};

export type PharmacyState = {
  medicines: Medicine[];
  categories: Category[];
  suppliers: Supplier[];
  orders: PurchaseOrder[];
  receipts: GoodsReceipt[];
  batches: Batch[];
  returns: SupplierReturn[];
};

export const DOSAGE_FORMS = [
  "Tablet",
  "Capsule",
  "Syrup",
  "Suspension",
  "Injection",
  "Cream",
  "Ointment",
  "Drops",
  "Inhaler",
  "Suppository",
];

export const UNITS = [
  "Tablet",
  "Capsule",
  "Bottle",
  "Box",
  "Sachet",
  "Tube",
  "Vial",
  "Ampoule",
  "Piece",
  "ml",
];
