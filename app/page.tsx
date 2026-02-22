"use client";

import { useState } from "react";
import { useExpenses } from "@/hooks/useExpenses";
import { SummaryCards } from "@/components/Dashboard/SummaryCards";
import { SpendingChart } from "@/components/Dashboard/SpendingChart";
import { CategoryBreakdown } from "@/components/Dashboard/CategoryBreakdown";
import { RecentExpenses } from "@/components/Dashboard/RecentExpenses";
import { ExportModal } from "@/components/Export/ExportModal";
import Link from "next/link";
import { PlusCircle, Download } from "lucide-react";

export default function DashboardPage() {
  const { expenses, isLoaded } = useExpenses();
  const [exportOpen, setExportOpen] = useState(false);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Welcome back! Here's your spending overview.
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={() => setExportOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-sm"
            >
              <Download size={16} />
              Export Data
            </button>
            <Link
              href="/add"
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <PlusCircle size={18} />
              Add Expense
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <SummaryCards expenses={expenses} />

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SpendingChart expenses={expenses} />
          <CategoryBreakdown expenses={expenses} />
        </div>

        {/* Recent Expenses */}
        <RecentExpenses expenses={expenses} />
      </div>

      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        expenses={expenses}
      />
    </>
  );
}
