"use client";

import Link from "next/link";
import { Expense } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { CATEGORY_BG_COLORS, CATEGORY_ICONS } from "@/lib/constants";
import { ArrowRight } from "lucide-react";

interface RecentExpensesProps {
  expenses: Expense[];
}

export function RecentExpenses({ expenses }: RecentExpensesProps) {
  const recent = expenses.slice(0, 5);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-slate-800">Recent Expenses</h3>
        <Link
          href="/expenses"
          className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
        >
          View all <ArrowRight size={14} />
        </Link>
      </div>

      {recent.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-slate-400">
          <p className="text-sm">No expenses yet.</p>
          <Link href="/add" className="mt-2 text-sm text-indigo-600 hover:underline">
            Add your first expense
          </Link>
          <Link href="/seed" className="mt-1 text-sm text-slate-400 hover:text-slate-600 hover:underline">
            or load sample data
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {recent.map((expense) => (
            <div
              key={expense.id}
              className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center text-lg flex-shrink-0">
                  {CATEGORY_ICONS[expense.category]}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800 line-clamp-1">
                    {expense.description}
                  </p>
                  <p className="text-xs text-slate-400">{formatDate(expense.date)}</p>
                </div>
              </div>
              <div className="text-right flex-shrink-0 ml-4">
                <p className="text-sm font-semibold text-slate-800">
                  {formatCurrency(expense.amount)}
                </p>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_BG_COLORS[expense.category]}`}
                >
                  {expense.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
