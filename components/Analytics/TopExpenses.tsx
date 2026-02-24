"use client";

import { Expense } from "@/lib/types";
import { getTopExpenses, formatCurrency, formatDate } from "@/lib/utils";
import { CATEGORY_BG_COLORS, CATEGORY_ICONS } from "@/lib/constants";

interface Props {
  expenses: Expense[];
}

export function TopExpenses({ expenses }: Props) {
  const top = getTopExpenses(expenses, 10);

  if (top.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <h3 className="text-base font-semibold text-slate-800 mb-4">Top Expenses</h3>
        <div className="flex items-center justify-center h-24 text-slate-400 text-sm">
          No expenses yet.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <h3 className="text-base font-semibold text-slate-800 mb-0.5">Top Expenses</h3>
      <p className="text-xs text-slate-400 mb-4">Your largest single purchases</p>
      <div className="space-y-1">
        {top.map((expense, i) => (
          <div
            key={expense.id}
            className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0"
          >
            <span className="text-sm font-semibold text-slate-300 w-5 flex-shrink-0 text-center">
              {i + 1}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-700 truncate">{expense.description}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_BG_COLORS[expense.category]}`}
                >
                  {CATEGORY_ICONS[expense.category]} {expense.category}
                </span>
                <span className="text-xs text-slate-400">{formatDate(expense.date)}</span>
              </div>
            </div>
            <span className="text-sm font-bold text-slate-800 flex-shrink-0">
              {formatCurrency(expense.amount)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
