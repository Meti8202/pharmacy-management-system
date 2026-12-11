"use client";

import Link from "next/link";
import { useLookups, useStore, stockOf } from "@/lib/store";
import {
  Card,
  EmptyState,
  PageHeader,
  Stat,
  StatusBadge,
  buttonPrimary,
} from "./components/ui";

export default function Dashboard() {
  const { medicines, suppliers, orders, receipts, batches, returns } =
    useStore();
  const { supplierName } = useLookups();

  const pending = orders.filter(
    (o) =>
      o.status === "draft" ||
      o.status === "submitted" ||
      o.status === "partial",
  );
  const orderedValue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce(
      (sum, o) =>
        sum + o.items.reduce((a, i) => a + i.quantity * i.unitCost, 0),
      0,
    );

  return (
    <div>
      <PageHeader
        eyebrow="Pharmacy MS"
        title="Procurement Dashboard"
        subtitle="Medicines, suppliers, purchase orders and received stock in one place."
        action={
          <Link href="/purchases" className={buttonPrimary}>
            New purchase order
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Stat
            tone="emerald"
            label="Medicines"
            value={medicines.length}
            hint="Registered in the catalogue"
          />
          <Stat
            tone="sky"
            label="Suppliers"
            value={suppliers.length}
            hint={`${suppliers.filter((s) => s.status === "active").length} active`}
          />
          <Stat
            tone="amber"
            label="Open purchase orders"
            value={pending.length}
            hint="Draft, submitted or partly received"
          />
          <Stat
            tone="violet"
            label="Goods receipts"
            value={receipts.length}
            hint="Stock received from suppliers"
          />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Purchase orders</h2>
            <Link
              href="/purchases"
              className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 hover:underline underline-offset-4"
            >
              View all
            </Link>
          </div>
          {orders.length === 0 ? (
            <EmptyState text="No purchase orders yet." />
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                    <th className="pb-2">Order</th>
                    <th className="pb-2">Supplier</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2 text-right">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 5).map((o) => (
                    <tr key={o.id} className="border-t border-slate-100">
                      <td className="py-2.5">
                        <Link
                          href={`/purchases/order?id=${o.id}`}
                          className="font-medium text-slate-900 hover:text-emerald-700"
                        >
                          {o.orderNo}
                        </Link>
                      </td>
                      <td className="py-2.5 text-slate-600">
                        {supplierName(o.supplierId)}
                      </td>
                      <td className="py-2.5">
                        <StatusBadge status={o.status} />
                      </td>
                      <td className="py-2.5 text-right text-slate-700">
                        ETB{" "}
                        {o.items
                          .reduce((a, i) => a + i.quantity * i.unitCost, 0)
                          .toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-semibold tracking-tight text-slate-900">
            Module summary
          </h2>
          <dl className="space-y-3 text-sm">
            {[
              ["Total purchase value", `ETB ${orderedValue.toLocaleString()}`],
              ["Batches in stock", String(batches.length)],
              [
                "Total stock units",
                String(batches.reduce((a, b) => a + b.quantity, 0)),
              ],
              ["Supplier returns", String(returns.length)],
              [
                "Medicines with zero stock",
                String(
                  medicines.filter((m) => stockOf(batches, m.id) === 0).length,
                ),
              ],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0"
              >
                <dt className="text-slate-600">{k}</dt>
                <dd className="font-semibold text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="mb-3 font-semibold text-slate-900">Workflow you own</h2>
        <ol className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2 lg:grid-cols-5">
          {[
            [
              "1. Register medicine",
              "Brand, generic name, category, dosage form, strength and prices.",
              "/medicines",
            ],
            [
              "2. Register supplier",
              "Contact details and profile for the supplier.",
              "/suppliers",
            ],
            [
              "3. Create order",
              "Select supplier, add medicines and quantities.",
              "/purchases",
            ],
            [
              "4. Receive stock",
              "Enter batch number and expiry date for each batch.",
              "/receiving",
            ],
            [
              "5. Handle returns",
              "Send damaged or wrong items back to the supplier.",
              "/returns",
            ],
          ].map(([title, text, href]) => (
            <li
              key={title}
              className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-200 hover:bg-emerald-50/40"
            >
              <Link
                href={href}
                className="font-semibold text-slate-900 transition hover:text-emerald-700"
              >
                {title}
              </Link>
              <p className="mt-1.5 leading-5 text-slate-500">{text}</p>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
