"use client";

import Link from "next/link";
import { useState } from "react";
import { money, receivedQty, useLookups, useStore } from "@/lib/store";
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

type Line = {
  medicineId: string;
  batchNo: string;
  expiryDate: string;
  quantity: number;
  unitCost: number;
};

export default function OrderDetail({ orderId }: { orderId: string }) {
  const { orders, receipts, setOrderStatus, receiveOrder } = useStore();
  const { supplierName, medicineName } = useLookups();
  const [lines, setLines] = useState<Record<string, Line>>({});
  const [error, setError] = useState("");
  const [showReceive, setShowReceive] = useState(false);

  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div>
        <PageHeader title="Purchase order not found" />
        <Link href="/purchases" className={buttonSecondary}>Back to purchase orders</Link>
      </div>
    );
  }

  const orderReceipts = receipts.filter((r) => r.orderId === order.id);

  const openReceive = () => {
    const next: Record<string, Line> = {};
    for (const item of order.items) {
      const remaining = item.quantity - receivedQty(receipts, order.id, item.medicineId);
      next[item.medicineId] = {
        medicineId: item.medicineId,
        batchNo: "",
        expiryDate: "",
        quantity: Math.max(0, remaining),
        unitCost: item.unitCost,
      };
    }
    setLines(next);
    setError("");
    setShowReceive(true);
  };

  const submitReceive = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = Object.values(lines).filter((l) => l.quantity > 0);
    if (payload.length === 0) {
      setError("Enter a received quantity above zero for at least one medicine.");
      return;
    }
    for (const l of payload) {
      if (!l.batchNo.trim()) {
        setError("Every received line needs a batch/lot number.");
        return;
      }
      if (!l.expiryDate) {
        setError("Every batch must have its own expiry date.");
        return;
      }
      if (new Date(l.expiryDate) <= new Date()) {
        setError("The expiry date must be in the future. Do not receive expired stock.");
        return;
      }
      const ordered = order.items.find((i) => i.medicineId === l.medicineId);
      const remaining =
        (ordered?.quantity ?? 0) - receivedQty(receipts, order.id, l.medicineId);
      if (l.quantity > remaining) {
        setError(`${medicineName(l.medicineId)}: received quantity is more than the remaining ${remaining}.`);
        return;
      }
    }
    receiveOrder(order.id, payload);
    setShowReceive(false);
  };

  return (
    <div>
      <Link href="/purchases" className="text-sm font-medium text-emerald-700">
        ← Purchase orders
      </Link>
      <div className="mt-3">
        <PageHeader
          title={`Purchase order ${order.orderNo}`}
          subtitle={`${supplierName(order.supplierId)} · ordered ${order.orderDate}`}
          action={<StatusBadge status={order.status} />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="mb-3 font-semibold text-slate-900">Ordered items</h2>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="pb-2">Medicine</th>
                  <th className="pb-2 text-right">Ordered</th>
                  <th className="pb-2 text-right">Received</th>
                  <th className="pb-2 text-right">Outstanding</th>
                  <th className="pb-2 text-right">Unit cost</th>
                  <th className="pb-2 text-right">Line total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((i) => {
                  const got = receivedQty(receipts, order.id, i.medicineId);
                  return (
                    <tr key={i.id} className="border-t border-slate-100">
                      <td className="py-2.5 text-slate-900">{medicineName(i.medicineId)}</td>
                      <td className="py-2.5 text-right text-slate-600">{i.quantity}</td>
                      <td className="py-2.5 text-right text-slate-600">{got}</td>
                      <td className="py-2.5 text-right font-medium text-slate-900">
                        {Math.max(0, i.quantity - got)}
                      </td>
                      <td className="py-2.5 text-right text-slate-600">{money(i.unitCost)}</td>
                      <td className="py-2.5 text-right text-slate-700">
                        {money(i.quantity * i.unitCost)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {order.status === "draft" && (
              <button className={buttonPrimary} onClick={() => setOrderStatus(order.id, "submitted")}>
                Submit to supplier
              </button>
            )}
            {(order.status === "submitted" || order.status === "partial") && (
              <button className={buttonPrimary} onClick={openReceive}>
                Receive stock
              </button>
            )}
            {order.status !== "received" && order.status !== "cancelled" && (
              <button className={buttonSecondary} onClick={() => setOrderStatus(order.id, "cancelled")}>
                Cancel order
              </button>
            )}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Stock increases only after you confirm the receiving. Each batch needs its own
            batch number and expiry date.
          </p>
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold text-slate-900">Order details</h2>
          <dl className="space-y-2 text-sm">
            {[
              ["Supplier", supplierName(order.supplierId)],
              ["Order date", order.orderDate],
              ["Expected delivery", order.expectedDate || "—"],
              ["Order value", money(order.items.reduce((a, i) => a + i.quantity * i.unitCost, 0))],
              ["Note", order.note || "—"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-slate-100 pb-2 last:border-0">
                <dt className="text-slate-500">{k}</dt>
                <dd className="text-right font-medium text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      {showReceive && (
        <Card className="mt-6">
          <h2 className="mb-1 font-semibold text-slate-900">Receive goods for {order.orderNo}</h2>
          <p className="mb-4 text-sm text-slate-500">
            Enter the batch/lot number and expiry date from the medicine pack.
          </p>
          <form onSubmit={submitReceive} className="space-y-4">
            {order.items.map((item) => {
              const remaining =
                item.quantity - receivedQty(receipts, order.id, item.medicineId);
              const line = lines[item.medicineId];
              if (!line || remaining <= 0) {
                return (
                                    <div
                    key={item.id}
                    className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-100 ring-inset"
                  >
                    <span className="text-emerald-600">✓</span>
                    {medicineName(item.medicineId)} — fully received.
                  </div>
                );
              }
              return (
                <div
                  key={item.id}
                  className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:grid-cols-4"
                >
                  <div className="sm:col-span-4">
                    <p className="text-sm font-medium text-slate-900">{medicineName(item.medicineId)}</p>
                    <p className="text-xs text-slate-500">Outstanding quantity: {remaining}</p>
                  </div>
                  <Field label="Batch / lot number *">
                    <input
                      className={inputClass}
                      value={line.batchNo}
                      onChange={(e) =>
                        setLines({ ...lines, [item.medicineId]: { ...line, batchNo: e.target.value } })
                      }
                      placeholder="e.g. AMX-4471"
                    />
                  </Field>
                  <Field label="Expiry date *">
                    <input
                      type="date"
                      className={inputClass}
                      value={line.expiryDate}
                      onChange={(e) =>
                        setLines({ ...lines, [item.medicineId]: { ...line, expiryDate: e.target.value } })
                      }
                    />
                  </Field>
                  <Field label="Quantity received">
                    <input
                      type="number"
                      min={0}
                      max={remaining}
                      className={inputClass}
                      value={line.quantity}
                      onChange={(e) =>
                        setLines({ ...lines, [item.medicineId]: { ...line, quantity: Number(e.target.value) } })
                      }
                    />
                  </Field>
                  <Field label="Unit cost">
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      className={inputClass}
                      value={line.unitCost}
                      onChange={(e) =>
                        setLines({ ...lines, [item.medicineId]: { ...line, unitCost: Number(e.target.value) } })
                      }
                    />
                  </Field>
                </div>
              );
            })}
            <div className="flex flex-wrap items-center gap-2">
              <button type="submit" className={buttonPrimary}>Confirm receiving</button>
              <button type="button" className={buttonSecondary} onClick={() => setShowReceive(false)}>
                Cancel
              </button>
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
          </form>
        </Card>
      )}

      <Card className="mt-6">
        <h2 className="mb-3 font-semibold text-slate-900">Goods receipts for this order</h2>
        {orderReceipts.length === 0 ? (
          <EmptyState text="No stock received yet." />
        ) : (
          <ul className="space-y-3">
            {orderReceipts.map((r) => (
              <li
                key={r.id}
                className="rounded-xl border border-slate-200 p-4 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-slate-900">{r.receiptNo}</p>
                  <p className="text-slate-500">
                    {r.receivedDate} · received by {r.receivedBy}
                  </p>
                </div>
                <ul className="mt-2 space-y-1 text-slate-600">
                  {r.lines.map((l, idx) => (
                    <li key={idx}>
                      {medicineName(l.medicineId)} — batch {l.batchNo}, expires {l.expiryDate}, qty {l.quantity}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
