"use client";

import { useRouter } from "next/navigation";
import { useExpenses } from "@/hooks/useExpenses";
import { ExpenseForm } from "@/components/Expenses/ExpenseForm";
import { Expense } from "@/lib/types";
import toast from "react-hot-toast";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function AddExpensePage() {
  const router = useRouter();
  const { addExpense } = useExpenses();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(data: Omit<Expense, "id" | "createdAt">) {
    setIsLoading(true);
    try {
      addExpense(data);
      toast.success("Expense added successfully!");
      router.push("/expenses");
    } catch {
      toast.error("Failed to add expense. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6">
        <Link
          href="/expenses"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-4 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Expenses
        </Link>
        <h1 className="text-2xl font-bold text-slate-800">Add New Expense</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Fill in the details below to record a new expense.
        </p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <ExpenseForm onSubmit={handleSubmit} isLoading={isLoading} />
      </div>
    </div>
  );
}
