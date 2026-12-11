"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type {
  Batch,
  GoodsReceipt,
  Medicine,
  PharmacyState,
  PurchaseOrder,
  Supplier,
  SupplierReturn,
} from "./types";

const STORAGE_KEY = "pms-mohammed-modules-v1";

const seed: PharmacyState = {
  categories: [
    { id: "cat-1", name: "Antibiotics", description: "Medicines that fight bacterial infections" },
    { id: "cat-2", name: "Analgesics", description: "Pain relief medicines" },
    { id: "cat-3", name: "Antidiabetics", description: "Medicines for diabetes" },
    { id: "cat-4", name: "Vitamins", description: "Vitamin and mineral supplements" },
    { id: "cat-5", name: "Cardiovascular", description: "Heart and blood pressure medicines" },
  ],
  medicines: [
    {
      id: "med-1",
      brandName: "Amoxil",
      genericName: "Amoxicillin",
      categoryId: "cat-1",
      dosageForm: "Capsule",
      strength: "500",
      unit: "Capsule",
      purchasePrice: 80,
      sellingPrice: 120,
      barcode: "8901234500011",
      reorderLevel: 50,
      createdAt: "2026-11-02",
    },
    {
      id: "med-2",
      brandName: "Panadol",
      genericName: "Paracetamol",
      categoryId: "cat-2",
      dosageForm: "Tablet",
      strength: "500",
      unit: "Tablet",
      purchasePrice: 15,
      sellingPrice: 25,
      barcode: "8901234500028",
      reorderLevel: 100,
      createdAt: "2026-11-02",
    },
    {
      id: "med-3",
      brandName: "Glucophage",
      genericName: "Metformin",
      categoryId: "cat-3",
      dosageForm: "Tablet",
      strength: "850",
      unit: "Tablet",
      purchasePrice: 40,
      sellingPrice: 65,
      barcode: "8901234500035",
      reorderLevel: 80,
      createdAt: "2026-11-05",
    },
    {
      id: "med-4",
      brandName: "Vita-C 1000",
      genericName: "Ascorbic Acid",
      categoryId: "cat-4",
      dosageForm: "Tablet",
      strength: "1000",
      unit: "Tablet",
      purchasePrice: 30,
      sellingPrice: 55,
      barcode: "8901234500042",
      reorderLevel: 60,
      createdAt: "2026-11-08",
    },
    {
      id: "med-5",
      brandName: "Concor",
      genericName: "Bisoprolol",
      categoryId: "cat-5",
      dosageForm: "Tablet",
      strength: "5",
      unit: "Tablet",
      purchasePrice: 90,
      sellingPrice: 140,
      barcode: "8901234500059",
      reorderLevel: 40,
      createdAt: "2026-11-10",
    },
    {
      id: "med-6",
      brandName: "Augmentin",
      genericName: "Amoxicillin + Clavulanic Acid",
      categoryId: "cat-1",
      dosageForm: "Syrup",
      strength: "156",
      unit: "Bottle",
      purchasePrice: 210,
      sellingPrice: 320,
      barcode: "8901234500066",
      reorderLevel: 25,
      createdAt: "2026-11-14",
    },
  ],
  suppliers: [
    {
      id: "sup-1",
      name: "Addis Pharma Distribution",
      contactPerson: "Selam Bekele",
      phone: "+251 911 220 145",
      email: "sales@addispharma.example",
      address: "Merkato, Addis Ababa",
      status: "active",
    },
    {
      id: "sup-2",
      name: "Ethio Medical Supply",
      contactPerson: "Dawit Haile",
      phone: "+251 922 310 778",
      email: "orders@ethiomed.example",
      address: "Kirkos, Addis Ababa",
      status: "active",
    },
    {
      id: "sup-3",
      name: "Blue Nile Healthcare",
      contactPerson: "Hanna Girma",
      phone: "+251 933 445 902",
      email: "info@bluenilehc.example",
      address: "Bole, Addis Ababa",
      status: "inactive",
    },
  ],
  orders: [
    {
      id: "po-1",
      orderNo: "PO-2026-001",
      supplierId: "sup-1",
      orderDate: "2026-11-20",
      expectedDate: "2026-11-27",
      status: "received",
      note: "Regular monthly order",
      items: [
        { id: "poi-1", medicineId: "med-1", quantity: 100, unitCost: 80 },
        { id: "poi-2", medicineId: "med-2", quantity: 200, unitCost: 15 },
      ],
    },
    {
      id: "po-2",
      orderNo: "PO-2026-002",
      supplierId: "sup-2",
      orderDate: "2026-12-03",
      expectedDate: "2026-12-12",
      status: "submitted",
      note: "Diabetes stock refill",
      items: [
        { id: "poi-3", medicineId: "med-3", quantity: 150, unitCost: 40 },
        { id: "poi-4", medicineId: "med-5", quantity: 60, unitCost: 90 },
      ],
    },
  ],
  receipts: [
    {
      id: "gr-1",
      receiptNo: "GRN-2026-001",
      orderId: "po-1",
      supplierId: "sup-1",
      receivedDate: "2026-11-26",
      receivedBy: "Mohammed Ali",
      lines: [
        {
          medicineId: "med-1",
          batchNo: "AMX-4471",
          expiryDate: "2027-09-30",
          quantity: 100,
          unitCost: 80,
        },
        {
          medicineId: "med-2",
          batchNo: "PND-2210",
          expiryDate: "2028-02-28",
          quantity: 200,
          unitCost: 15,
        },
      ],
    },
  ],
  batches: [
    {
      id: "bat-1",
      medicineId: "med-1",
      batchNo: "AMX-4471",
      expiryDate: "2027-09-30",
      quantity: 100,
      unitCost: 80,
      supplierId: "sup-1",
    },
    {
      id: "bat-2",
      medicineId: "med-2",
      batchNo: "PND-2210",
      expiryDate: "2028-02-28",
      quantity: 200,
      unitCost: 15,
      supplierId: "sup-1",
    },
    {
      id: "bat-3",
      medicineId: "med-4",
      batchNo: "VTC-1088",
      expiryDate: "2026-12-31",
      quantity: 40,
      unitCost: 30,
      supplierId: "sup-2",
    },
  ],
  returns: [
    {
      id: "ret-1",
      returnNo: "SR-2026-001",
      supplierId: "sup-1",
      medicineId: "med-1",
      batchNo: "AMX-4471",
      quantity: 5,
      reason: "Damaged packaging on delivery",
      returnDate: "2026-11-28",
    },
  ],
};

export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const money = (n: number) =>
  "ETB " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type Store = PharmacyState & {
  addMedicine: (m: Omit<Medicine, "id" | "createdAt">) => void;
  updateMedicine: (id: string, m: Omit<Medicine, "id" | "createdAt">) => void;
  deleteMedicine: (id: string) => void;
  addCategory: (name: string, description: string) => void;
  addSupplier: (s: Omit<Supplier, "id">) => void;
  updateSupplier: (id: string, s: Omit<Supplier, "id">) => void;
  createOrder: (o: Omit<PurchaseOrder, "id" | "orderNo" | "status">) => void;
  setOrderStatus: (id: string, status: PurchaseOrder["status"]) => void;
  receiveOrder: (
    orderId: string,
    lines: { medicineId: string; batchNo: string; expiryDate: string; quantity: number; unitCost: number }[],
  ) => void;
  addSupplierReturn: (r: Omit<SupplierReturn, "id" | "returnNo">) => void;
  resetData: () => void;
};

const StoreContext = createContext<Store | null>(null);

let memoryState: PharmacyState = seed;
let loaded = false;
const listeners = new Set<() => void>();

function getSnapshot(): PharmacyState {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) memoryState = { ...seed, ...(JSON.parse(raw) as PharmacyState) };
    } catch {
      /* keep seed data */
    }
  }
  return memoryState;
}

const serverSnapshot: PharmacyState = seed;

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function commit(next: PharmacyState) {
  memoryState = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage may be full or blocked */
  }
  for (const listener of listeners) listener();
}

export function PharmacyProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, () => serverSnapshot);
  const setState = (updater: (current: PharmacyState) => PharmacyState) =>
    commit(updater(memoryState));

  const store = useMemo<Store>(() => {
    const nextNo = (prefix: string, count: number) =>
      `${prefix}-${new Date().getFullYear()}-${String(count + 1).padStart(3, "0")}`;

    return {
      ...state,
      addMedicine: (m) =>
        setState((s) => ({
          ...s,
          medicines: [
            { ...m, id: uid(), createdAt: todayISO() },
            ...s.medicines,
          ],
        })),
      updateMedicine: (id, m) =>
        setState((s) => ({
          ...s,
          medicines: s.medicines.map((x) => (x.id === id ? { ...x, ...m } : x)),
        })),
      deleteMedicine: (id) =>
        setState((s) => ({
          ...s,
          medicines: s.medicines.filter((x) => x.id !== id),
        })),
      addCategory: (name, description) =>
        setState((s) => ({
          ...s,
          categories: [...s.categories, { id: uid(), name, description }],
        })),
      addSupplier: (sup) =>
        setState((s) => ({
          ...s,
          suppliers: [...s.suppliers, { ...sup, id: uid() }],
        })),
      updateSupplier: (id, sup) =>
        setState((s) => ({
          ...s,
          suppliers: s.suppliers.map((x) => (x.id === id ? { ...x, ...sup } : x)),
        })),
      createOrder: (o) =>
        setState((s) => ({
          ...s,
          orders: [
            {
              ...o,
              id: uid(),
              orderNo: nextNo("PO", s.orders.length),
              status: "draft",
            },
            ...s.orders,
          ],
        })),
      setOrderStatus: (id, status) =>
        setState((s) => ({
          ...s,
          orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)),
        })),
      receiveOrder: (orderId, lines) =>
        setState((s) => {
          const order = s.orders.find((o) => o.id === orderId);
          if (!order) return s;
          const clean = lines.filter((l) => l.quantity > 0 && l.batchNo.trim());
          if (clean.length === 0) return s;

          const receipt: GoodsReceipt = {
            id: uid(),
            receiptNo: nextNo("GRN", s.receipts.length),
            orderId,
            supplierId: order.supplierId,
            receivedDate: todayISO(),
            receivedBy: "Mohammed Ali",
            lines: clean,
          };

          const newBatches: Batch[] = clean.map((l) => ({
            id: uid(),
            medicineId: l.medicineId,
            batchNo: l.batchNo.trim(),
            expiryDate: l.expiryDate,
            quantity: l.quantity,
            unitCost: l.unitCost,
            supplierId: order.supplierId,
          }));

          const receivedByMed = new Map<string, number>();
          for (const r of [...s.receipts, receipt]) {
            for (const l of r.lines) {
              receivedByMed.set(
                l.medicineId,
                (receivedByMed.get(l.medicineId) ?? 0) + l.quantity,
              );
            }
          }
          const fullyReceived = order.items.every(
            (i) => (receivedByMed.get(i.medicineId) ?? 0) >= i.quantity,
          );

          return {
            ...s,
            receipts: [receipt, ...s.receipts],
            batches: [...newBatches, ...s.batches],
            orders: s.orders.map((o) =>
              o.id === orderId
                ? { ...o, status: fullyReceived ? "received" : "partial" }
                : o,
            ),
          };
        }),
      addSupplierReturn: (r) =>
        setState((s) => ({
          ...s,
          returns: [
            { ...r, id: uid(), returnNo: nextNo("SR", s.returns.length) },
            ...s.returns,
          ],
          batches: s.batches.map((b) =>
            b.medicineId === r.medicineId && b.batchNo === r.batchNo
              ? { ...b, quantity: Math.max(0, b.quantity - r.quantity) }
              : b,
          ),
        })),
      resetData: () => setState(() => seed),
    };
  }, [state]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside PharmacyProvider");
  return ctx;
}

export function useLookups() {
  const { medicines, suppliers, categories } = useStore();
  return useMemo(
    () => ({
      medicineName: (id: string) => {
        const m = medicines.find((x) => x.id === id);
        return m ? `${m.brandName} (${m.genericName})` : "Unknown medicine";
      },
      medicine: (id: string) => medicines.find((x) => x.id === id),
      supplierName: (id: string) => suppliers.find((x) => x.id === id)?.name ?? "Unknown supplier",
      categoryName: (id: string) =>
        categories.find((x) => x.id === id)?.name ?? "Uncategorised",
    }),
    [medicines, suppliers, categories],
  );
}

export function stockOf(batches: Batch[], medicineId: string) {
  return batches
    .filter((b) => b.medicineId === medicineId)
    .reduce((sum, b) => sum + b.quantity, 0);
}

export function receivedQty(receipts: GoodsReceipt[], orderId: string, medicineId: string) {
  return receipts
    .filter((r) => r.orderId === orderId)
    .reduce(
      (sum, r) =>
        sum + r.lines.filter((l) => l.medicineId === medicineId).reduce((a, l) => a + l.quantity, 0),
      0,
    );
}
