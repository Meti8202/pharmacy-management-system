"use client";

import { useMemo, useState } from "react";
import { money, stockOf, useStore } from "@/lib/store";
import type { Medicine } from "@/lib/types";
import { DOSAGE_FORMS, UNITS } from "@/lib/types";
import {
  Card,
  EmptyState,
  Field,
  PageHeader,
  buttonPrimary,
  buttonSecondary,
  inputClass,
} from "../components/ui";

type FormState = Omit<Medicine, "id" | "createdAt">;

const emptyForm: FormState = {
  brandName: "",
  genericName: "",
  categoryId: "",
  dosageForm: "Tablet",
  strength: "",
  unit: "Tablet",
  purchasePrice: 0,
  sellingPrice: 0,
  barcode: "",
  reorderLevel: 0,
};

export default function MedicinesPage() {
  const { medicines, categories, batches, addMedicine, updateMedicine, deleteMedicine } = useStore();
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines.filter((m) => {
      const inCategory = !categoryId || m.categoryId === categoryId;
      const inSearch =
        !q ||
        m.brandName.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.barcode.includes(q);
      return inCategory && inSearch;
    });
  }, [medicines, query, categoryId]);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...emptyForm, categoryId: categories[0]?.id ?? "" });
    setError("");
    setShowForm(true);
  };

  const openEdit = (m: Medicine) => {
    setEditingId(m.id);
    const { id: _id, createdAt: _c, ...rest } = m;
    void _id;
    void _c;
    setForm(rest);
    setError("");
    setShowForm(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.brandName.trim() || !form.genericName.trim()) {
      setError("Brand name and generic name are required.");
      return;
    }
    if (!form.categoryId) {
      setError("Select a category. Add one on the Categories page if the list is empty.");
      return;
    }
    if (form.sellingPrice <= 0 || form.purchasePrice < 0) {
      setError("Selling price must be above zero and purchase price cannot be negative.");
      return;
    }
    if (editingId) updateMedicine(editingId, form);
    else addMedicine(form);
    setShowForm(false);
  };

  return (
    <div>
      <PageHeader
        title="Medicine Management"
        subtitle="Register medicines with brand and generic names, category, dosage form, strength and prices."
        action={
          <button className={buttonPrimary} onClick={openNew}>
            + Register medicine
          </button>
        }
      />

      {showForm && (
        <Card className="mb-6">
          <h2 className="mb-4 font-semibold text-slate-900">
            {editingId ? "Edit medicine" : "New medicine"}
          </h2>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Brand name *">
              <input
                className={inputClass}
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                placeholder="e.g. Panadol"
              />
            </Field>
            <Field label="Generic name *">
              <input
                className={inputClass}
                value={form.genericName}
                onChange={(e) => setForm({ ...form, genericName: e.target.value })}
                placeholder="e.g. Paracetamol"
              />
            </Field>
            <Field label="Category *">
              <select
                className={inputClass}
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Dosage form">
              <select
                className={inputClass}
                value={form.dosageForm}
                onChange={(e) => setForm({ ...form, dosageForm: e.target.value })}
              >
                {DOSAGE_FORMS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </Field>
            <Field label="Strength">
              <input
                className={inputClass}
                value={form.strength}
                onChange={(e) => setForm({ ...form, strength: e.target.value })}
                placeholder="e.g. 500"
              />
            </Field>
            <Field label="Unit">
              <select
                className={inputClass}
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </Field>
            <Field label="Purchase price (ETB)">
              <input
                type="number"
                min={0}
                step="0.01"
                className={inputClass}
                value={form.purchasePrice}
                onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })}
              />
            </Field>
            <Field label="Selling price (ETB)">
              <input
                type="number"
                min={0}
                step="0.01"
                className={inputClass}
                value={form.sellingPrice}
                onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })}
              />
            </Field>
            <Field label="Barcode">
              <input
                className={inputClass}
                value={form.barcode}
                onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                placeholder="Scan or type barcode"
              />
            </Field>
            <Field label="Reorder level (minimum stock)">
              <input
                type="number"
                min={0}
                className={inputClass}
                value={form.reorderLevel}
                onChange={(e) => setForm({ ...form, reorderLevel: Number(e.target.value) })}
              />
            </Field>
            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3">
              <button type="submit" className={buttonPrimary}>
                {editingId ? "Save changes" : "Save medicine"}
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
        <div className="mb-4 flex flex-wrap gap-3">
          <input
            className={`${inputClass} max-w-xs`}
            placeholder="Search brand, generic name or barcode"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            className={`${inputClass} max-w-[200px]`}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {visible.length === 0 ? (
          <EmptyState text="No medicine matches your search." />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="pb-2">Medicine</th>
                  <th className="pb-2">Category</th>
                  <th className="pb-2">Form / strength</th>
                  <th className="pb-2 text-right">Purchase</th>
                  <th className="pb-2 text-right">Selling</th>
                  <th className="pb-2 text-right">Stock</th>
                  <th className="pb-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((m) => {
                  const stock = stockOf(batches, m.id);
                  return (
                    <tr key={m.id} className="border-t border-slate-100">
                      <td className="py-3">
                        <p className="font-medium text-slate-900">{m.brandName}</p>
                        <p className="text-xs text-slate-500">{m.genericName}</p>
                        {m.barcode && <p className="text-xs text-slate-400">#{m.barcode}</p>}
                      </td>
                      <td className="py-3 text-slate-600">
                        {categories.find((c) => c.id === m.categoryId)?.name ?? "—"}
                      </td>
                      <td className="py-3 text-slate-600">
                        {m.dosageForm} {m.strength && `· ${m.strength}${m.unit ? " " + m.unit : ""}`}
                      </td>
                      <td className="py-3 text-right text-slate-600">{money(m.purchasePrice)}</td>
                      <td className="py-3 text-right text-slate-600">{money(m.sellingPrice)}</td>
                      <td className="py-3 text-right">
                        <span
                          className={`font-semibold ${
                            stock === 0
                              ? "text-red-600"
                              : stock < m.reorderLevel
                                ? "text-amber-600"
                                : "text-slate-900"
                          }`}
                        >
                          {stock}
                        </span>
                        <span className="text-xs text-slate-400"> {m.unit.toLowerCase()}s</span>
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <button
                          className="mr-1 rounded-lg px-2 py-1 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                          onClick={() => openEdit(m)}
                        >
                          Edit
                        </button>
                        <button
                          className="rounded-lg px-2 py-1 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                          onClick={() => deleteMedicine(m.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <p className="mt-4 text-xs text-slate-500">
        Stock shown here comes from received batches. Register a purchase order and confirm
        the receiving to add stock.
      </p>
    </div>
  );
}
