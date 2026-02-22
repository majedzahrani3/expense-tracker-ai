"use client";

import { useExpenses } from "@/hooks/useExpenses";
import { SummaryCards } from "@/components/Dashboard/SummaryCards";
import { SpendingChart } from "@/components/Dashboard/SpendingChart";
import { CategoryBreakdown } from "@/components/Dashboard/CategoryBreakdown";
import { RecentExpenses } from "@/components/Dashboard/RecentExpenses";
import Link from "next/link";
import { PlusCircle } from "lucide-react";

export default function DashboardPage() {
  const { expenses, isLoaded } = useExpenses();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Welcome back! Here's your spending overview.
          </p>
        </div>
        <Link
          href="/add"
          className="hidden sm:flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <PlusCircle size={18} />
          Add Expense
        </Link>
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
  );
}
