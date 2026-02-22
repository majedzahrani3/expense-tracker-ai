"use client";

import { useState, useEffect, useCallback } from "react";
import { Expense, ExpenseFilters, Category } from "@/lib/types";
import {
  getExpenses,
  addExpenseToStorage,
  updateExpenseInStorage,
  deleteExpenseFromStorage,
  saveExpenses,
} from "@/lib/storage";
import { filterExpenses, generateId } from "@/lib/utils";

const DEFAULT_FILTERS: ExpenseFilters = {
  category: "All",
  dateFrom: "",
  dateTo: "",
  search: "",
};

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filters, setFilters] = useState<ExpenseFilters>(DEFAULT_FILTERS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = getExpenses();
    setExpenses(stored);
    setIsLoaded(true);
  }, []);

  const addExpense = useCallback(
    (data: Omit<Expense, "id" | "createdAt">) => {
      const expense: Expense = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      const updated = addExpenseToStorage(expense);
      setExpenses(updated);
      return expense;
    },
    []
  );

  const updateExpense = useCallback((updated: Expense) => {
    const newExpenses = updateExpenseInStorage(updated);
    setExpenses(newExpenses);
  }, []);

  const deleteExpense = useCallback((id: string) => {
    const newExpenses = deleteExpenseFromStorage(id);
    setExpenses(newExpenses);
  }, []);

  const clearAllExpenses = useCallback(() => {
    saveExpenses([]);
    setExpenses([]);
  }, []);

  const filteredExpenses = filterExpenses(expenses, filters);

  const updateFilter = useCallback(<K extends keyof ExpenseFilters>(
    key: K,
    value: ExpenseFilters[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  return {
    expenses,
    filteredExpenses,
    filters,
    isLoaded,
    addExpense,
    updateExpense,
    deleteExpense,
    clearAllExpenses,
    updateFilter,
    resetFilters,
  };
}
