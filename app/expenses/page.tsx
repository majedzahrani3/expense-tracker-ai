"use client";

import { useExpenses } from "@/hooks/useExpenses";
import { FilterBar } from "@/components/Expenses/FilterBar";
import { ExpenseList } from "@/components/Expenses/ExpenseList";
import { Button } from "@/components/ui/Button";
import { formatCurrency, getTotalAmount, exportToCSV } from "@/lib/utils";
import { Download, PlusCircle } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function ExpensesPage() {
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

  function handleExport() {
    if (filteredExpenses.length === 0) {
      toast.error("No expenses to export");
      return;
    }
    exportToCSV(filteredExpenses);
    toast.success(`Exported ${filteredExpenses.length} expenses`);
  }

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
          <Button variant="secondary" size="sm" onClick={handleExport}>
            <Download size={16} />
            <span className="hidden sm:inline">Export CSV</span>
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
    </div>
  );
}
