"use client";

import Link from "next/link";
import { useLookups, useStore } from "@/lib/store";
import { Card, EmptyState, PageHeader } from "../components/ui";

export default function ReceivingPage() {
  const { orders, receipts } = useStore();
  const { supplierName, medicineName } = useLookups();

  const open = orders.filter((o) => o.status === "submitted" || o.status === "partial");

  return (
    <div>
      <PageHeader
        title="Stock Receiving"
        subtitle="Receive delivered medicines, record the batch number and expiry date, then confirm."
      />

      <Card className="mb-6">
        <h2 className="mb-3 font-semibold text-slate-900">Orders waiting for stock</h2>
        {open.length === 0 ? (
          <EmptyState text="No open purchase orders. Create one on the Purchase Orders page." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {open.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium text-slate-900">{o.orderNo}</p>
                  <p className="text-sm text-slate-500">
                    {supplierName(o.supplierId)} · expected {o.expectedDate || "not set"}
                  </p>
                </div>
                <Link
                  href={`/purchases/order?id=${o.id}`}
                  className="inline-flex items-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  Receive
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold text-slate-900">Goods receipt history</h2>
        {receipts.length === 0 ? (
          <EmptyState text="No goods received yet." />
        ) : (
          <div className="space-y-3">
            {receipts.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-slate-900">{r.receiptNo}</p>
                    <p className="text-sm text-slate-500">
                      {supplierName(r.supplierId)} ·{" "}
                      {orders.find((o) => o.id === r.orderId)?.orderNo ?? "order removed"}
                    </p>
                  </div>
                  <p className="text-sm text-slate-500">
                    {r.receivedDate} · {r.receivedBy}
                  </p>
                </div>
                <table className="data-table mt-3">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                      <th className="pb-1">Medicine</th>
                      <th className="pb-1">Batch</th>
                      <th className="pb-1">Expiry</th>
                      <th className="pb-1 text-right">Qty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.lines.map((l, idx) => (
                      <tr key={idx} className="border-t border-slate-100">
                        <td className="py-1.5 text-slate-700">{medicineName(l.medicineId)}</td>
                        <td className="py-1.5 text-slate-600">{l.batchNo}</td>
                        <td className="py-1.5 text-slate-600">{l.expiryDate}</td>
                        <td className="py-1.5 text-right text-slate-700">{l.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
