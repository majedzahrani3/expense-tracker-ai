import { Expense } from "./types";
import { STORAGE_KEY } from "./constants";

export function getExpenses(): Expense[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (error) {
    console.error("Failed to save expenses:", error);
  }
}

export function addExpenseToStorage(expense: Expense): Expense[] {
  const expenses = getExpenses();
  const updated = [expense, ...expenses];
  saveExpenses(updated);
  return updated;
}

export function updateExpenseInStorage(updated: Expense): Expense[] {
  const expenses = getExpenses();
  const newExpenses = expenses.map((e) => (e.id === updated.id ? updated : e));
  saveExpenses(newExpenses);
  return newExpenses;
}

export function deleteExpenseFromStorage(id: string): Expense[] {
  const expenses = getExpenses();
  const newExpenses = expenses.filter((e) => e.id !== id);
  saveExpenses(newExpenses);
  return newExpenses;
}
