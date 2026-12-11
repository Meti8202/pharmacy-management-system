"use client";

import Link from "next/link";
import { useState } from "react";
import { money, todayISO, useLookups, useStore } from "@/lib/store";
import type { PurchaseOrderItem } from "@/lib/types";
import {
  Card,
  EmptyState,
  Field,
  PageHeader,
  StatusBadge,
  buttonPrimary,
  buttonSecondary,
  inputClass,
} from "../components/ui";

type DraftItem = { medicineId: string; quantity: number; unitCost: number };

export default function PurchasesPage() {
  const { orders, suppliers, medicines, createOrder, setOrderStatus } = useStore();
  const { supplierName } = useLookups();
  const [showForm, setShowForm] = useState(false);
  const [supplierId, setSupplierId] = useState("");
  const [orderDate, setOrderDate] = useState("");
  const [expectedDate, setExpectedDate] = useState("");
  const [note, setNote] = useState("");
  const [items, setItems] = useState<DraftItem[]>([]);
  const [error, setError] = useState("");

  const activeSuppliers = suppliers.filter((s) => s.status === "active");

  const openForm = () => {
    setSupplierId(activeSuppliers[0]?.id ?? "");
    setOrderDate(todayISO());
    setExpectedDate("");
    setNote("");
    setItems([{ medicineId: medicines[0]?.id ?? "", quantity: 1, unitCost: medicines[0]?.purchasePrice ?? 0 }]);
    setError("");
    setShowForm(true);
  };

  const updateItem = (index: number, patch: Partial<DraftItem>) => {
    setItems((list) =>
      list.map((it, i) => {
        if (i !== index) return it;
        const next = { ...it, ...patch };
        if (patch.medicineId) {
          const med = medicines.find((m) => m.id === patch.medicineId);
          if (med) next.unitCost = med.purchasePrice;
        }
        return next;
      }),
    );
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId) {
      setError("Select a supplier. Register one first if the list is empty.");
      return;
    }
    const cleanItems = items.filter((i) => i.medicineId && i.quantity > 0);
    if (cleanItems.length === 0) {
      setError("Add at least one medicine with a quantity above zero.");
      return;
    }
    const duplicates = new Set(cleanItems.map((i) => i.medicineId)).size !== cleanItems.length;
    if (duplicates) {
      setError("Each medicine can appear only once. Change the quantity instead.");
      return;
    }
    const poItems: PurchaseOrderItem[] = cleanItems.map((i) => ({
      id: Math.random().toString(36).slice(2),
      medicineId: i.medicineId,
      quantity: i.quantity,
      unitCost: i.unitCost,
    }));
    createOrder({ supplierId, orderDate, expectedDate, note, items: poItems });
    setShowForm(false);
  };

  const total = items.reduce((a, i) => a + i.quantity * i.unitCost, 0);

  return (
    <div>
      <PageHeader
        title="Purchase Orders"
        subtitle="Create orders to suppliers, track status and receive the delivered stock."
        action={
          <button className={buttonPrimary} onClick={openForm}>+ New purchase order</button>
        }
      />

      {showForm && (
        <Card className="mb-6">
          <h2 className="mb-4 font-semibold text-slate-900">New purchase order</h2>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Supplier *">
                <select
                  className={inputClass}
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                >
                  <option value="">Select supplier</option>
                  {activeSuppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Order date">
                <input
                  type="date"
                  className={inputClass}
                  value={orderDate}
                  onChange={(e) => setOrderDate(e.target.value)}
                />
              </Field>
              <Field label="Expected delivery">
                <input
                  type="date"
                  className={inputClass}
                  value={expectedDate}
                  onChange={(e) => setExpectedDate(e.target.value)}
                />
              </Field>
              <Field label="Note">
                <input
                  className={inputClass}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional note"
                />
              </Field>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="data-table">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="p-2">Medicine</th>
                    <th className="p-2 w-28">Quantity</th>
                    <th className="p-2 w-32">Unit cost</th>
                    <th className="p-2 w-28 text-right">Line total</th>
                    <th className="p-2 w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it, i) => (
                    <tr key={i} className="border-t border-slate-100">
                      <td className="p-2">
                        <select
                          className={inputClass}
                          value={it.medicineId}
                          onChange={(e) => updateItem(i, { medicineId: e.target.value })}
                        >
                          <option value="">Select medicine</option>
                          {medicines.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.brandName} — {m.genericName}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          min={1}
                          className={inputClass}
                          value={it.quantity}
                          onChange={(e) => updateItem(i, { quantity: Number(e.target.value) })}
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          className={inputClass}
                          value={it.unitCost}
                          onChange={(e) => updateItem(i, { unitCost: Number(e.target.value) })}
                        />
                      </td>
                      <td className="p-2 text-right text-slate-700">
                        {money(it.quantity * it.unitCost)}
                      </td>
                      <td className="p-2 text-right">
                        <button
                          type="button"
                          className="text-slate-400 hover:text-red-600"
                          onClick={() => setItems(items.filter((_, idx) => idx !== i))}
                          aria-label="Remove line"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex items-center justify-between border-t border-slate-200 p-3">
                <button
                  type="button"
                  className={buttonSecondary}
                  onClick={() =>
                    setItems([
                      ...items,
                      {
                        medicineId: medicines[0]?.id ?? "",
                        quantity: 1,
                        unitCost: medicines[0]?.purchasePrice ?? 0,
                      },
                    ])
                  }
                >
                  + Add line
                </button>
                <p className="text-sm font-semibold text-slate-900">Total: {money(total)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button type="submit" className={buttonPrimary}>Save as draft</button>
              <button type="button" className={buttonSecondary} onClick={() => setShowForm(false)}>
                Cancel
              </button>
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
            <p className="text-xs text-slate-500">
              A new order is saved as a draft. Submit it to the supplier, then receive the
              goods to add stock.
            </p>
          </form>
        </Card>
      )}

      <Card>
        {orders.length === 0 ? (
          <EmptyState text="No purchase orders yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="pb-2">Order</th>
                  <th className="pb-2">Supplier</th>
                  <th className="pb-2">Order date</th>
                  <th className="pb-2">Expected</th>
                  <th className="pb-2">Items</th>
                  <th className="pb-2 text-right">Total</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-t border-slate-100">
                    <td className="py-3">
                      <Link
                        href={`/purchases/order?id=${o.id}`}
                        className="font-semibold text-slate-900 transition hover:text-emerald-700 hover:underline underline-offset-4"
                      >
                        {o.orderNo}
                      </Link>
                    </td>
                    <td className="py-3 text-slate-600">{supplierName(o.supplierId)}</td>
                    <td className="py-3 text-slate-600">{o.orderDate}</td>
                    <td className="py-3 text-slate-600">{o.expectedDate || "—"}</td>
                    <td className="py-3 text-slate-600">{o.items.length}</td>
                    <td className="py-3 text-right text-slate-700">
                      {money(o.items.reduce((a, i) => a + i.quantity * i.unitCost, 0))}
                    </td>
                    <td className="py-3"><StatusBadge status={o.status} /></td>
                    <td className="py-3 text-right whitespace-nowrap">
                      {o.status === "draft" && (
                        <button
                          className="mr-1 rounded-lg px-2 py-1 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                          onClick={() => setOrderStatus(o.id, "submitted")}
                        >
                          Submit
                        </button>
                      )}
                      {(o.status === "submitted" || o.status === "partial") && (
                        <Link
                          href={`/purchases/order?id=${o.id}`}
                          className="mr-1 rounded-lg px-2 py-1 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                        >
                          Receive
                        </Link>
                      )}
                      <Link
                        href={`/purchases/order?id=${o.id}`}
                        className="rounded-lg px-2 py-1 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
