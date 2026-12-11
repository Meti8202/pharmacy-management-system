"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import OrderDetail from "../OrderDetail";

function OrderFromQuery() {
  const searchParams = useSearchParams();
  return <OrderDetail orderId={searchParams.get("id") ?? ""} />;
}

export default function PurchaseOrderQueryPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-500">Loading purchase order…</p>}>
      <OrderFromQuery />
    </Suspense>
  );
}
