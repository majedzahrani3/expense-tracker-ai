"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Expense } from "@/lib/types";
import { getCategorySummaries, formatCurrency } from "@/lib/utils";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/constants";

interface CategoryBreakdownProps {
  expenses: Expense[];
}

function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-lg">
        <p className="text-sm font-medium text-slate-700">
          {CATEGORY_ICONS[data.category as keyof typeof CATEGORY_ICONS]} {data.category}
        </p>
        <p className="text-sm text-indigo-600 font-semibold">
          {formatCurrency(data.total)}
        </p>
        <p className="text-xs text-slate-400">{data.percentage.toFixed(1)}%</p>
      </div>
    );
  }
  return null;
}

export function CategoryBreakdown({ expenses }: CategoryBreakdownProps) {
  const summaries = getCategorySummaries(expenses);

  if (summaries.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <h3 className="text-base font-semibold text-slate-800 mb-4">Spending by Category</h3>
        <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
          No data yet. Add expenses to see category breakdown.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <h3 className="text-base font-semibold text-slate-800 mb-4">Spending by Category</h3>
      <div className="flex flex-col lg:flex-row gap-4 items-center">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={summaries}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="total"
            >
              {summaries.map((entry) => (
                <Cell
                  key={entry.category}
                  fill={CATEGORY_COLORS[entry.category]}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="w-full space-y-2">
          {summaries.map((s) => (
            <div key={s.category} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: CATEGORY_COLORS[s.category] }}
                />
                <span className="text-sm text-slate-600">
                  {CATEGORY_ICONS[s.category]} {s.category}
                </span>
              </div>
              <div className="text-right">
                <span className="text-sm font-semibold text-slate-800">
                  {formatCurrency(s.total)}
                </span>
                <span className="text-xs text-slate-400 ml-1">
                  ({s.percentage.toFixed(0)}%)
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
