"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Expense } from "@/lib/types";
import { getMonthlyCategoryData, formatCurrency } from "@/lib/utils";
import { CATEGORIES, CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/constants";

interface Props {
  expenses: Expense[];
}

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    const entries = payload.filter((p: any) => p.value > 0);
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-lg">
        <p className="text-sm font-medium text-slate-700 mb-2">{label}</p>
        {entries.map((p: any) => (
          <div key={p.name} className="flex items-center justify-between gap-4 text-xs">
            <span className="text-slate-600">
              {CATEGORY_ICONS[p.name as keyof typeof CATEGORY_ICONS]} {p.name}
            </span>
            <span className="font-semibold text-slate-800">{formatCurrency(p.value)}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export function CategoryTrends({ expenses }: Props) {
  const data = getMonthlyCategoryData(expenses);

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <h3 className="text-base font-semibold text-slate-800 mb-4">Category Trends</h3>
        <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
          No data yet. Add expenses to see category trends.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <h3 className="text-base font-semibold text-slate-800 mb-0.5">Category Trends</h3>
      <p className="text-xs text-slate-400 mb-4">Spending by category over the last 6 months</p>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="month"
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
          <Legend
            formatter={(value) => (
              <span className="text-xs text-slate-600">
                {CATEGORY_ICONS[value as keyof typeof CATEGORY_ICONS]} {value}
              </span>
            )}
          />
          {CATEGORIES.map((cat) => (
            <Bar
              key={cat}
              dataKey={cat}
              stackId="a"
              fill={CATEGORY_COLORS[cat]}
              maxBarSize={60}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
