"use client";

import { Expense } from "@/lib/types";
import { ExpenseItem } from "./ExpenseItem";
import { formatDate } from "@/lib/utils";
import { parseISO, format } from "date-fns";

interface ExpenseListProps {
  expenses: Expense[];
  onUpdate: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

function groupByDate(expenses: Expense[]): Record<string, Expense[]> {
  const grouped: Record<string, Expense[]> = {};
  const sorted = [...expenses].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  sorted.forEach((e) => {
    const key = e.date.split("T")[0];
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(e);
  });
  return grouped;
}

export function ExpenseList({ expenses, onUpdate, onDelete }: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-400">
        <div className="text-5xl mb-4">📭</div>
        <p className="text-base font-medium text-slate-500">No expenses found</p>
        <p className="text-sm mt-1">Try adjusting your filters or add a new expense.</p>
      </div>
    );
  }

  const grouped = groupByDate(expenses);
  const dateKeys = Object.keys(grouped);

  return (
    <div className="space-y-6">
      {dateKeys.map((dateKey) => (
        <div key={dateKey}>
          <div className="flex items-center gap-3 mb-3">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {format(parseISO(dateKey), "EEEE, MMMM d, yyyy")}
            </h4>
            <div className="flex-1 h-px bg-slate-100" />
          </div>
          <div className="space-y-2">
            {grouped[dateKey].map((expense) => (
              <ExpenseItem
                key={expense.id}
                expense={expense}
                onUpdate={onUpdate}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
