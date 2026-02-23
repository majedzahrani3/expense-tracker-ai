"use client";

import { useState } from "react";
import { useExpenses } from "@/hooks/useExpenses";
import { FilterBar } from "@/components/Expenses/FilterBar";
import { ExpenseList } from "@/components/Expenses/ExpenseList";
import { Button } from "@/components/ui/Button";
import { CloudExportModal } from "@/components/CloudExport/CloudExportModal";
import { formatCurrency, getTotalAmount } from "@/lib/utils";
import { Cloud, PlusCircle, Sparkles } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function ExpensesPage() {
  const [showExport, setShowExport] = useState(false);

  const {
    filteredExpenses,
    expenses,
    filters,
    isLoaded,
    updateExpense,
    deleteExpense,
    updateFilter,
    resetFilters,
  } = useExpenses();

  function handleDelete(id: string) {
    deleteExpense(id);
    toast.success("Expense deleted");
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
      </div>
    );
  }

  const totalFiltered = getTotalAmount(filteredExpenses);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Expenses</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {filteredExpenses.length} of {expenses.length} expenses
            {filteredExpenses.length > 0 && (
              <span className="ml-1">· Total: {formatCurrency(totalFiltered)}</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Cloud Export button — the V3 entry point */}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowExport(true)}
            className="relative overflow-hidden group border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50"
          >
            {/* Subtle shimmer */}
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-100/60 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
            <Cloud size={16} className="text-indigo-500" />
            <span className="hidden sm:inline text-indigo-600 font-medium">Export & Share</span>
            <Sparkles size={12} className="text-indigo-400 hidden sm:inline" />
          </Button>

          <Link href="/add">
            <Button size="sm">
              <PlusCircle size={16} />
              <span className="hidden sm:inline">Add Expense</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <FilterBar
        filters={filters}
        onFilterChange={updateFilter}
        onReset={resetFilters}
      />

      {/* List */}
      <ExpenseList
        expenses={filteredExpenses}
        onUpdate={updateExpense}
        onDelete={handleDelete}
      />

      {/* Cloud Export Modal */}
      <CloudExportModal
        isOpen={showExport}
        onClose={() => setShowExport(false)}
        expenses={filteredExpenses}
      />
    </div>
  );
}
