"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Expense } from "@/lib/types";
import { getDayOfWeekSpending, formatCurrency } from "@/lib/utils";

interface Props {
  expenses: Expense[];
}

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-lg">
        <p className="text-sm font-medium text-slate-700">{label}</p>
        <p className="text-sm text-indigo-600 font-semibold">{formatCurrency(payload[0].value)}</p>
        <p className="text-xs text-slate-400">{payload[0].payload.count} transactions</p>
      </div>
    );
  }
  return null;
}

export function DayOfWeekChart({ expenses }: Props) {
  const data = getDayOfWeekSpending(expenses);
  const maxDay = data.reduce((max, d) => (d.total > max.total ? d : max), data[0]);

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <h3 className="text-base font-semibold text-slate-800 mb-4">Spending by Day of Week</h3>
        <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
          No data yet. Add expenses to see patterns.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-800">Spending by Day of Week</h3>
          <p className="text-xs text-slate-400 mt-0.5">All-time totals</p>
        </div>
        {maxDay && maxDay.total > 0 && (
          <div className="text-right">
            <p className="text-xs text-slate-400">Peak day</p>
            <p className="text-sm font-bold text-indigo-600">{maxDay.day}</p>
          </div>
        )}
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 12, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${v}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="total" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={50} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
