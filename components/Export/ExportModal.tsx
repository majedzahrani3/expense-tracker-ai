"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Expense } from "@/lib/types";
import {
  exportToEnhancedCSV,
  exportToJSON,
  getCategorySummaries,
  getTotalAmount,
  formatCurrency,
} from "@/lib/utils";
import { cn } from "@/lib/cn";
import { FileText, Braces, Download, Filter, Database } from "lucide-react";
import toast from "react-hot-toast";

type ExportFormat = "csv" | "json";
type ExportScope = "filtered" | "all";

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  filteredExpenses: Expense[];
  allExpenses: Expense[];
}

export function ExportModal({
  isOpen,
  onClose,
  filteredExpenses,
  allExpenses,
}: ExportModalProps) {
  const isFiltered = filteredExpenses.length < allExpenses.length;

  const [format, setFormat] = useState<ExportFormat>("csv");
  const [scope, setScope] = useState<ExportScope>(isFiltered ? "filtered" : "all");
  const [includeSummary, setIncludeSummary] = useState(true);

  const expenses = scope === "filtered" ? filteredExpenses : allExpenses;
  const total = getTotalAmount(expenses);
  const categorySummaries = getCategorySummaries(expenses);

  function handleExport() {
    if (expenses.length === 0) {
      toast.error("No expenses to export");
      return;
    }
    if (format === "csv") {
      exportToEnhancedCSV(expenses, { includeSummary });
    } else {
      exportToJSON(expenses, { includeSummary });
    }
    toast.success(`Exported ${expenses.length} expenses as ${format.toUpperCase()}`);
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export Expenses">
      <div className="space-y-5">
        {/* Format */}
        <div>
          <p className="text-sm font-medium text-slate-700 mb-2">Format</p>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                {
                  id: "csv" as ExportFormat,
                  label: "CSV",
                  description: "Spreadsheet-compatible",
                  Icon: FileText,
                },
                {
                  id: "json" as ExportFormat,
                  label: "JSON",
                  description: "Developer-friendly",
                  Icon: Braces,
                },
              ] as const
            ).map(({ id, label, description, Icon }) => (
              <button
                key={id}
                onClick={() => setFormat(id)}
                className={cn(
                  "flex flex-col gap-1 p-3 rounded-xl border-2 text-left transition-all",
                  format === id
                    ? "border-indigo-500 bg-indigo-50"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                )}
              >
                <div className="flex items-center gap-2">
                  <Icon
                    size={16}
                    className={format === id ? "text-indigo-600" : "text-slate-400"}
                  />
                  <span
                    className={cn(
                      "font-semibold text-sm",
                      format === id ? "text-indigo-700" : "text-slate-700"
                    )}
                  >
                    {label}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Scope */}
        <div>
          <p className="text-sm font-medium text-slate-700 mb-2">Data scope</p>
          <div className="space-y-2">
            {isFiltered && (
              <label
                className={cn(
                  "flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all",
                  scope === "filtered"
                    ? "border-indigo-500 bg-indigo-50"
                    : "border-slate-200 hover:border-slate-300"
                )}
              >
                <input
                  type="radio"
                  className="accent-indigo-600"
                  checked={scope === "filtered"}
                  onChange={() => setScope("filtered")}
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <Filter size={13} className="text-slate-400" />
                    <span className="text-sm font-medium text-slate-700">Current view</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {filteredExpenses.length} expenses ·{" "}
                    {formatCurrency(getTotalAmount(filteredExpenses))}
                  </p>
                </div>
              </label>
            )}
            <label
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all",
                scope === "all"
                  ? "border-indigo-500 bg-indigo-50"
                  : "border-slate-200 hover:border-slate-300"
              )}
            >
              <input
                type="radio"
                className="accent-indigo-600"
                checked={scope === "all"}
                onChange={() => setScope("all")}
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <Database size={13} className="text-slate-400" />
                  <span className="text-sm font-medium text-slate-700">All expenses</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {allExpenses.length} expenses · {formatCurrency(getTotalAmount(allExpenses))}
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Options */}
        <div>
          <p className="text-sm font-medium text-slate-700 mb-2">Options</p>
          <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors">
            <div>
              <span className="text-sm font-medium text-slate-700">
                Include summary statistics
              </span>
              <p className="text-xs text-slate-500 mt-0.5">
                {format === "csv"
                  ? "Adds category totals section above expense rows"
                  : "Adds category and monthly breakdown to the JSON"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIncludeSummary((v) => !v)}
              className={cn(
                "relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors ml-4",
                includeSummary ? "bg-indigo-600" : "bg-slate-300"
              )}
            >
              <span
                className={cn(
                  "inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform",
                  includeSummary ? "translate-x-4" : "translate-x-1"
                )}
              />
            </button>
          </label>
        </div>

        {/* Summary preview */}
        {expenses.length > 0 && includeSummary && (
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Preview</p>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Total expenses</span>
                <span className="font-semibold text-slate-700">{expenses.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total amount</span>
                <span className="font-semibold text-slate-700">{formatCurrency(total)}</span>
              </div>
              {categorySummaries.length > 0 && (
                <div className="border-t border-slate-200 pt-2 space-y-1.5">
                  {categorySummaries.slice(0, 4).map((s) => (
                    <div key={s.category} className="flex justify-between">
                      <span className="text-slate-500">{s.category}</span>
                      <span className="text-slate-600">
                        {formatCurrency(s.total)}{" "}
                        <span className="text-slate-400">({s.percentage.toFixed(0)}%)</span>
                      </span>
                    </div>
                  ))}
                  {categorySummaries.length > 4 && (
                    <p className="text-slate-400">
                      +{categorySummaries.length - 4} more categories
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-1">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-1" onClick={handleExport} disabled={expenses.length === 0}>
            <Download size={16} />
            Export {format.toUpperCase()}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
