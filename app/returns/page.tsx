"use client";

import { useState } from "react";
import { todayISO, useLookups, useStore } from "@/lib/store";
import {
  Card,
  EmptyState,
  Field,
  PageHeader,
  buttonPrimary,
  buttonSecondary,
  inputClass,
} from "../components/ui";

export default function ReturnsPage() {
  const { returns, suppliers, batches, addSupplierReturn } = useStore();
  const { supplierName, medicineName } = useLookups();
  const [showForm, setShowForm] = useState(false);
  const [supplierId, setSupplierId] = useState("");
  const [batchKey, setBatchKey] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const supplierBatches = batches.filter(
    (b) => b.quantity > 0 && (!supplierId || b.supplierId === supplierId),
  );

  const openForm = () => {
    setSupplierId(suppliers[0]?.id ?? "");
    setBatchKey("");
    setQuantity(1);
    setReason("");
    setError("");
    setShowForm(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const batch = batches.find((b) => b.id === batchKey);
    if (!batch) {
      setError("Select the batch you want to return.");
      return;
    }
    if (quantity <= 0) {
      setError("Return quantity must be above zero.");
      return;
    }
    if (quantity > batch.quantity) {
      setError(`This batch has only ${batch.quantity} units in stock.`);
      return;
    }
    if (!reason.trim()) {
      setError("A reason is required for every supplier return.");
      return;
    }
    addSupplierReturn({
      supplierId: batch.supplierId,
      medicineId: batch.medicineId,
      batchNo: batch.batchNo,
      quantity,
      reason: reason.trim(),
      returnDate: todayISO(),
    });
    setShowForm(false);
  };

  return (
    <div>
      <PageHeader
        title="Supplier Returns"
        subtitle="Send damaged, wrong or near-expiry stock back to the supplier. The batch stock goes down and the reason is recorded."
        action={<button className={buttonPrimary} onClick={openForm}>+ New supplier return</button>}
      />

      {showForm && (
        <Card className="mb-6">
          <h2 className="mb-4 font-semibold text-slate-900">New supplier return</h2>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Supplier">
              <select
                className={inputClass}
                value={supplierId}
                onChange={(e) => {
                  setSupplierId(e.target.value);
                  setBatchKey("");
                }}
              >
                <option value="">All suppliers</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Batch *">
              <select
                className={inputClass}
                value={batchKey}
                onChange={(e) => setBatchKey(e.target.value)}
              >
                <option value="">Select batch</option>
                {supplierBatches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {medicineName(b.medicineId)} · {b.batchNo} · {b.quantity} left
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Quantity *">
              <input
                type="number"
                min={1}
                className={inputClass}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
            </Field>
            <Field label="Reason *">
              <input
                className={inputClass}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Damaged packaging"
              />
            </Field>
            <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-4">
              <button type="submit" className={buttonPrimary}>Record return</button>
              <button type="button" className={buttonSecondary} onClick={() => setShowForm(false)}>
                Cancel
              </button>
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
          </form>
        </Card>
      )}

      <Card>
        {returns.length === 0 ? (
          <EmptyState text="No supplier returns yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="pb-2">Return</th>
                  <th className="pb-2">Supplier</th>
                  <th className="pb-2">Medicine</th>
                  <th className="pb-2">Batch</th>
                  <th className="pb-2 text-right">Qty</th>
                  <th className="pb-2">Reason</th>
                  <th className="pb-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {returns.map((r) => (
                  <tr key={r.id} className="border-t border-slate-100">
                    <td className="py-2.5 font-medium text-slate-900">{r.returnNo}</td>
                    <td className="py-2.5 text-slate-600">{supplierName(r.supplierId)}</td>
                    <td className="py-2.5 text-slate-600">{medicineName(r.medicineId)}</td>
                    <td className="py-2.5 text-slate-600">{r.batchNo}</td>
                    <td className="py-2.5 text-right text-slate-700">{r.quantity}</td>
                    <td className="py-2.5 text-slate-600">{r.reason}</td>
                    <td className="py-2.5 text-slate-600">{r.returnDate}</td>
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
