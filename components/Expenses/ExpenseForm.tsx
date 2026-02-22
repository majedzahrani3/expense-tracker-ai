"use client";

import { useState } from "react";
import { Expense, Category } from "@/lib/types";
import { CATEGORIES, CATEGORY_ICONS } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { format } from "date-fns";

interface ExpenseFormProps {
  initial?: Expense;
  onSubmit: (data: Omit<Expense, "id" | "createdAt">) => void;
  onCancel?: () => void;
  isLoading?: boolean;
}

interface FormErrors {
  amount?: string;
  description?: string;
  date?: string;
}

export function ExpenseForm({ initial, onSubmit, onCancel, isLoading }: ExpenseFormProps) {
  const today = format(new Date(), "yyyy-MM-dd");

  const [amount, setAmount] = useState(initial?.amount?.toString() || "");
  const [category, setCategory] = useState<Category>(initial?.category || "Food");
  const [description, setDescription] = useState(initial?.description || "");
  const [date, setDate] = useState(initial?.date || today);
  const [errors, setErrors] = useState<FormErrors>({});

  function validate(): boolean {
    const newErrors: FormErrors = {};
    const amountNum = parseFloat(amount);

    if (!amount || isNaN(amountNum)) {
      newErrors.amount = "Please enter a valid amount";
    } else if (amountNum <= 0) {
      newErrors.amount = "Amount must be greater than 0";
    } else if (amountNum > 1000000) {
      newErrors.amount = "Amount seems too large";
    }

    if (!description.trim()) {
      newErrors.description = "Description is required";
    } else if (description.trim().length > 200) {
      newErrors.description = "Description must be under 200 characters";
    }

    if (!date) {
      newErrors.date = "Date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      amount: parseFloat(parseFloat(amount).toFixed(2)),
      category,
      description: description.trim(),
      date,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Amount */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Amount <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">
            $
          </span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={`w-full pl-8 pr-4 py-2.5 border rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
              errors.amount ? "border-red-300 bg-red-50" : "border-slate-200 bg-white"
            }`}
          />
        </div>
        {errors.amount && (
          <p className="mt-1 text-xs text-red-500">{errors.amount}</p>
        )}
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Category <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border text-xs font-medium transition-all ${
                category === cat
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span className="text-xl">{CATEGORY_ICONS[cat]}</span>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Description <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          placeholder="What did you spend on?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={200}
          className={`w-full px-4 py-2.5 border rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
            errors.description ? "border-red-300 bg-red-50" : "border-slate-200 bg-white"
          }`}
        />
        <div className="flex justify-between mt-1">
          {errors.description ? (
            <p className="text-xs text-red-500">{errors.description}</p>
          ) : (
            <span />
          )}
          <p className="text-xs text-slate-400">{description.length}/200</p>
        </div>
      </div>

      {/* Date */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Date <span className="text-red-500">*</span>
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          max={today}
          className={`w-full px-4 py-2.5 border rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
            errors.date ? "border-red-300 bg-red-50" : "border-slate-200 bg-white"
          }`}
        />
        {errors.date && (
          <p className="mt-1 text-xs text-red-500">{errors.date}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" loading={isLoading} className="flex-1">
          {initial ? "Update Expense" : "Add Expense"}
        </Button>
      </div>
    </form>
  );
}
