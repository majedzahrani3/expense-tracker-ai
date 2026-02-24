"use client";

import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { useExpenses } from "@/hooks/useExpenses";
import { SpendingInsights } from "@/components/Analytics/SpendingInsights";
import { CategoryTrends } from "@/components/Analytics/CategoryTrends";
import { DayOfWeekChart } from "@/components/Analytics/DayOfWeekChart";
import { TopExpenses } from "@/components/Analytics/TopExpenses";

export default function AnalyticsPage() {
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Analytics</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Deep insights into your spending patterns.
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

      <SpendingInsights expenses={expenses} />

      <CategoryTrends expenses={expenses} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DayOfWeekChart expenses={expenses} />
        <TopExpenses expenses={expenses} />
      </div>
    </div>
  );
}
