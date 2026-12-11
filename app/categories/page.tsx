"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import {
  Card,
  EmptyState,
  Field,
  PageHeader,
  buttonPrimary,
  inputClass,
} from "../components/ui";

export default function CategoriesPage() {
  const { categories, medicines, addCategory } = useStore();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setError("Category name is required.");
      return;
    }
    if (categories.some((c) => c.name.toLowerCase() === clean.toLowerCase())) {
      setError("This category already exists.");
      return;
    }
    addCategory(clean, description.trim());
    setName("");
    setDescription("");
    setError("");
  };

  return (
    <div>
      <PageHeader
        title="Medicine Categories"
        subtitle="Group medicines so users can filter them in inventory and at the POS."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <h2 className="mb-4 font-semibold text-slate-900">Add category</h2>
          <form onSubmit={submit} className="space-y-3">
            <Field label="Category name *">
              <input
                className={inputClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Antihistamines"
              />
            </Field>
            <Field label="Description">
              <textarea
                className={`${inputClass} min-h-20`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What this group is used for"
              />
            </Field>
            <button type="submit" className={buttonPrimary}>Add category</button>
            {error && <p className="text-sm text-red-600">{error}</p>}
          </form>
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="mb-4 font-semibold text-slate-900">Categories ({categories.length})</h2>
          {categories.length === 0 ? (
            <EmptyState text="No categories yet." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {categories.map((c) => {
                const count = medicines.filter((m) => m.categoryId === c.id).length;
                return (
                  <li key={c.id} className="flex items-start justify-between gap-4 py-3">
                    <div>
                      <p className="font-medium text-slate-900">{c.name}</p>
                      <p className="text-sm text-slate-500">{c.description || "No description"}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                      {count} medicine{count === 1 ? "" : "s"}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
