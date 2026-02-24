import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval, subMonths } from "date-fns";
import { Expense, MonthlySummary, CategorySummary, ExpenseFilters, Category } from "./types";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  try {
    return format(parseISO(dateString), "MMM dd, yyyy");
  } catch {
    return dateString;
  }
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function filterExpenses(expenses: Expense[], filters: ExpenseFilters): Expense[] {
  return expenses.filter((expense) => {
    if (filters.category !== "All" && expense.category !== filters.category) {
      return false;
    }
    if (filters.search) {
      const search = filters.search.toLowerCase();
      if (
        !expense.description.toLowerCase().includes(search) &&
        !expense.category.toLowerCase().includes(search)
      ) {
        return false;
      }
    }
    if (filters.dateFrom) {
      const expenseDate = parseISO(expense.date);
      const fromDate = parseISO(filters.dateFrom);
      if (expenseDate < fromDate) return false;
    }
    if (filters.dateTo) {
      const expenseDate = parseISO(expense.date);
      const toDate = parseISO(filters.dateTo);
      if (expenseDate > toDate) return false;
    }
    return true;
  });
}

export function getTotalAmount(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function getCurrentMonthExpenses(expenses: Expense[]): Expense[] {
  const now = new Date();
  const start = startOfMonth(now);
  const end = endOfMonth(now);
  return expenses.filter((e) => {
    const date = parseISO(e.date);
    return isWithinInterval(date, { start, end });
  });
}

export function getCategorySummaries(expenses: Expense[]): CategorySummary[] {
  const total = getTotalAmount(expenses);
  const grouped: Record<string, { total: number; count: number }> = {};

  expenses.forEach((e) => {
    if (!grouped[e.category]) {
      grouped[e.category] = { total: 0, count: 0 };
    }
    grouped[e.category].total += e.amount;
    grouped[e.category].count += 1;
  });

  return Object.entries(grouped)
    .map(([category, data]) => ({
      category: category as Category,
      total: data.total,
      count: data.count,
      percentage: total > 0 ? (data.total / total) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

export function getMonthlySummaries(expenses: Expense[]): MonthlySummary[] {
  const grouped: Record<string, number> = {};

  expenses.forEach((e) => {
    const month = format(parseISO(e.date), "yyyy-MM");
    grouped[month] = (grouped[month] || 0) + e.amount;
  });

  return Object.entries(grouped)
    .map(([month, total]) => ({
      month: format(parseISO(month + "-01"), "MMM yyyy"),
      total,
    }))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-6);
}

export function getPreviousMonthExpenses(expenses: Expense[]): Expense[] {
  const now = new Date();
  const start = startOfMonth(subMonths(now, 1));
  const end = endOfMonth(subMonths(now, 1));
  return expenses.filter((e) => {
    const date = parseISO(e.date);
    return isWithinInterval(date, { start, end });
  });
}

export function getTopExpenses(expenses: Expense[], limit = 10): Expense[] {
  return [...expenses].sort((a, b) => b.amount - a.amount).slice(0, limit);
}

export function getMonthlyCategoryData(expenses: Expense[]): Record<string, string | number>[] {
  const grouped: Record<string, Record<string, number>> = {};

  expenses.forEach((e) => {
    const monthKey = format(parseISO(e.date), "yyyy-MM");
    if (!grouped[monthKey]) grouped[monthKey] = {};
    grouped[monthKey][e.category] = (grouped[monthKey][e.category] || 0) + e.amount;
  });

  return Object.entries(grouped)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([monthKey, cats]) => ({
      month: format(parseISO(monthKey + "-01"), "MMM yyyy"),
      ...cats,
    }));
}

export function getDayOfWeekSpending(expenses: Expense[]): { day: string; total: number; count: number }[] {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const grouped: Record<number, { total: number; count: number }> = {};

  expenses.forEach((e) => {
    const dayIndex = parseISO(e.date).getDay();
    if (!grouped[dayIndex]) grouped[dayIndex] = { total: 0, count: 0 };
    grouped[dayIndex].total += e.amount;
    grouped[dayIndex].count += 1;
  });

  return days.map((day, i) => ({
    day,
    total: grouped[i]?.total || 0,
    count: grouped[i]?.count || 0,
  }));
}

export function exportToCSV(expenses: Expense[]): void {
  const headers = ["Date", "Category", "Description", "Amount"];
  const rows = expenses.map((e) => [
    formatDate(e.date),
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
    e.amount.toFixed(2),
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `expenses_${format(new Date(), "yyyy-MM-dd")}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
