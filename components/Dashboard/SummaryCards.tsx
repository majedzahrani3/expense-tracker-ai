"use client";

import { Expense } from "@/lib/types";
import { formatCurrency, getTotalAmount, getCurrentMonthExpenses, getCategorySummaries } from "@/lib/utils";
import { TrendingUp, DollarSign, Calendar, Tag } from "lucide-react";
import { CATEGORY_ICONS } from "@/lib/constants";

interface SummaryCardsProps {
  expenses: Expense[];
}

export function SummaryCards({ expenses }: SummaryCardsProps) {
  const totalAll = getTotalAmount(expenses);
  const monthlyExpenses = getCurrentMonthExpenses(expenses);
  const monthlyTotal = getTotalAmount(monthlyExpenses);
  const categorySummaries = getCategorySummaries(expenses);
  const topCategory = categorySummaries[0];

  const cards = [
    {
      title: "Total Spending",
      value: formatCurrency(totalAll),
      subtitle: `${expenses.length} expenses`,
      icon: DollarSign,
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
      valuColor: "text-slate-800",
    },
    {
      title: "This Month",
      value: formatCurrency(monthlyTotal),
      subtitle: `${monthlyExpenses.length} expenses this month`,
      icon: Calendar,
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
      valuColor: "text-slate-800",
    },
    {
      title: "Top Category",
      value: topCategory
        ? `${CATEGORY_ICONS[topCategory.category]} ${topCategory.category}`
        : "—",
      subtitle: topCategory
        ? `${formatCurrency(topCategory.total)} (${topCategory.percentage.toFixed(0)}%)`
        : "No expenses yet",
      icon: Tag,
      iconBg: "bg-amber-100",
      iconColor: "text-amber-600",
      valuColor: "text-slate-800",
    },
    {
      title: "Avg per Expense",
      value: expenses.length > 0 ? formatCurrency(totalAll / expenses.length) : "—",
      subtitle: `Across all ${expenses.length} records`,
      icon: TrendingUp,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      valuColor: "text-slate-800",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium text-slate-500">{card.title}</p>
            <div className={`p-2 rounded-lg ${card.iconBg}`}>
              <card.icon size={18} className={card.iconColor} />
            </div>
          </div>
          <p className={`text-2xl font-bold ${card.valuColor} mb-1`}>{card.value}</p>
          <p className="text-xs text-slate-400">{card.subtitle}</p>
        </div>
      ))}
    </div>
  );
}
