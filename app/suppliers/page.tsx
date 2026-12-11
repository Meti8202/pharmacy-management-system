"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import type { Supplier } from "@/lib/types";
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

type FormState = Omit<Supplier, "id">;

const emptyForm: FormState = {
  name: "",
  contactPerson: "",
  phone: "",
  email: "",
  address: "",
  status: "active",
};

export default function SuppliersPage() {
  const { suppliers, orders, addSupplier, updateSupplier } = useStore();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEdit = (s: Supplier) => {
    const { id: _id, ...rest } = s;
    void _id;
    setEditingId(s.id);
    setForm(rest);
    setError("");
    setShowForm(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Supplier name is required.");
      return;
    }
    if (!form.phone.trim()) {
      setError("Phone number is required so staff can contact the supplier.");
      return;
    }
    if (editingId) updateSupplier(editingId, form);
    else addSupplier(form);
    setShowForm(false);
  };

  return (
    <div>
      <PageHeader
        title="Suppliers"
        subtitle="Register suppliers and keep their contact details for purchase orders."
        action={
          <button className={buttonPrimary} onClick={openNew}>+ Register supplier</button>
        }
      />

      {showForm && (
        <Card className="mb-6">
          <h2 className="mb-4 font-semibold text-slate-900">
            {editingId ? "Edit supplier" : "New supplier"}
          </h2>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Supplier name *">
              <input
                className={inputClass}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Company name"
              />
            </Field>
            <Field label="Contact person">
              <input
                className={inputClass}
                value={form.contactPerson}
                onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
              />
            </Field>
            <Field label="Phone *">
              <input
                className={inputClass}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+251 ..."
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                className={inputClass}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>
            <Field label="Address">
              <input
                className={inputClass}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </Field>
            <Field label="Status">
              <select
                className={inputClass}
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as Supplier["status"] })
                }
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </Field>
            <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
              <button type="submit" className={buttonPrimary}>
                {editingId ? "Save changes" : "Save supplier"}
              </button>
              <button type="button" className={buttonSecondary} onClick={() => setShowForm(false)}>
                Cancel
              </button>
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
          </form>
        </Card>
      )}

      <Card>
        {suppliers.length === 0 ? (
          <EmptyState text="No suppliers yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="pb-2">Supplier</th>
                  <th className="pb-2">Contact</th>
                  <th className="pb-2">Phone</th>
                  <th className="pb-2">Address</th>
                  <th className="pb-2">Orders</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s.id} className="border-t border-slate-100">
                    <td className="py-3">
                      <p className="font-medium text-slate-900">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.email || "—"}</p>
                    </td>
                    <td className="py-3 text-slate-600">{s.contactPerson || "—"}</td>
                    <td className="py-3 text-slate-600">{s.phone}</td>
                    <td className="py-3 text-slate-600">{s.address || "—"}</td>
                    <td className="py-3 text-slate-600">
                      {orders.filter((o) => o.supplierId === s.id).length}
                    </td>
                    <td className="py-3"><StatusBadge status={s.status} /></td>
                    <td className="py-3 text-right">
                      <button
                        className="rounded-lg px-2 py-1 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                        onClick={() => openEdit(s)}
                      >
                        Edit
                      </button>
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
