export type Category =
  | "Food"
  | "Transportation"
  | "Entertainment"
  | "Shopping"
  | "Bills"
  | "Other";

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: string;
  createdAt: string;
}

export interface ExpenseFilters {
  category: Category | "All";
  dateFrom: string;
  dateTo: string;
  search: string;
}

export interface MonthlySummary {
  month: string;
  total: number;
}

export interface CategorySummary {
  category: Category;
  total: number;
  count: number;
  percentage: number;
}
