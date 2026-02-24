"use client";

import { getDaysInMonth } from "date-fns";
import { TrendingUp, TrendingDown, Minus, Calendar, DollarSign, Zap } from "lucide-react";
import { Expense } from "@/lib/types";
import {
  getCurrentMonthExpenses,
  getPreviousMonthExpenses,
  getTopExpenses,
  getTotalAmount,
  formatCurrency,
} from "@/lib/utils";

interface Props {
  expenses: Expense[];
}

export function SpendingInsights({ expenses }: Props) {
  const thisMonth = getCurrentMonthExpenses(expenses);
  const lastMonth = getPreviousMonthExpenses(expenses);
  const thisMonthTotal = getTotalAmount(thisMonth);
  const lastMonthTotal = getTotalAmount(lastMonth);

  const momChange =
    lastMonthTotal > 0 ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 : null;

  const today = new Date();
  const dayElapsed = today.getDate();
  const dailyAvg = dayElapsed > 0 ? thisMonthTotal / dayElapsed : 0;
  const projected = dailyAvg * getDaysInMonth(today);

  const topExpense = getTopExpenses(expenses, 1)[0];
  const activeDays = new Set(thisMonth.map((e) => e.date)).size;

  const MomIcon = momChange === null ? Minus : momChange > 0 ? TrendingUp : TrendingDown;
  const momColor =
    momChange === null ? "text-slate-400" : momChange > 0 ? "text-red-500" : "text-emerald-500";
  const momBg =
    momChange === null ? "bg-slate-50" : momChange > 0 ? "bg-red-50" : "bg-emerald-50";
  const momSubtitle =
    momChange === null
      ? "No previous month data"
      : momChange > 0
      ? "more than last month"
      : momChange < 0
      ? "less than last month"
      : "same as last month";

  const cards = [
    {
      title: "vs Last Month",
      value: momChange !== null ? `${Math.abs(momChange).toFixed(1)}%` : "—",
      subtitle: momSubtitle,
      icon: MomIcon,
      color: momColor,
      bg: momBg,
    },
    {
      title: "Daily Average",
      value: formatCurrency(dailyAvg),
      subtitle: `this month · projected ${formatCurrency(projected)}`,
      icon: Calendar,
      color: "text-indigo-500",
      bg: "bg-indigo-50",
    },
    {
      title: "Largest Expense",
      value: topExpense ? formatCurrency(topExpense.amount) : "—",
      subtitle: topExpense ? topExpense.description : "No expenses yet",
      icon: DollarSign,
      color: "text-amber-500",
      bg: "bg-amber-50",
    },
    {
      title: "Active Days",
      value: activeDays > 0 ? `${activeDays}` : "—",
      subtitle: "days with spending this month",
      icon: Zap,
      color: "text-purple-500",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div key={card.title} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center mb-3`}>
            <card.icon size={20} className={card.color} />
          </div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">{card.title}</p>
          <p className="text-xl font-bold text-slate-800 mt-1">{card.value}</p>
          <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{card.subtitle}</p>
        </div>
      ))}
    </div>
  );
}
