"use client";

import { useState, useMemo } from "react";
import { format as dateFmt } from "date-fns";
import {
  X,
  Download,
  FileDown,
  FileText,
  FileJson,
  Check,
  Calendar,
  Tag,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import { Expense, Category } from "@/lib/types";
import { CATEGORIES, CATEGORY_ICONS, CATEGORY_BG_COLORS } from "@/lib/constants";
import { ExportFormat, exportAsCSV, exportAsJSON, exportAsPDF } from "@/lib/exportUtils";
import { formatCurrency, formatDate } from "@/lib/utils";
import { cn } from "@/lib/cn";
import toast from "react-hot-toast";

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

const FORMATS: {
  id: ExportFormat;
  label: string;
  ext: string;
  description: string;
  Icon: LucideIcon;
  activeColor: string;
  activeBg: string;
  activeBorder: string;
  dotBg: string;
}[] = [
  {
    id: "csv",
    label: "CSV",
    ext: ".csv",
    description: "Spreadsheet compatible",
    Icon: FileDown,
    activeColor: "text-emerald-700",
    activeBg: "bg-emerald-50",
    activeBorder: "border-emerald-400",
    dotBg: "bg-emerald-500",
  },
  {
    id: "json",
    label: "JSON",
    ext: ".json",
    description: "Developer friendly",
    Icon: FileJson,
    activeColor: "text-blue-700",
    activeBg: "bg-blue-50",
    activeBorder: "border-blue-400",
    dotBg: "bg-blue-500",
  },
  {
    id: "pdf",
    label: "PDF",
    ext: ".pdf",
    description: "Print ready report",
    Icon: FileText,
    activeColor: "text-rose-700",
    activeBg: "bg-rose-50",
    activeBorder: "border-rose-400",
    dotBg: "bg-rose-500",
  },
];

export function ExportModal({ isOpen, onClose, expenses }: ExportModalProps) {
  const today = dateFmt(new Date(), "yyyy-MM-dd");

  const [exportFormat, setExportFormat] = useState<ExportFormat>("csv");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([...CATEGORIES]);
  const [filename, setFilename] = useState(`expenses_${today}`);
  const [isExporting, setIsExporting] = useState(false);
  const [activeTab, setActiveTab] = useState<"options" | "preview">("options");

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      if (!selectedCategories.includes(e.category)) return false;
      if (dateFrom && e.date < dateFrom) return false;
      if (dateTo && e.date > dateTo) return false;
      return true;
    });
  }, [expenses, selectedCategories, dateFrom, dateTo]);

  const totalAmount = useMemo(
    () => filteredExpenses.reduce((s, e) => s + e.amount, 0),
    [filteredExpenses]
  );

  const allSelected = selectedCategories.length === CATEGORIES.length;
  const noneSelected = selectedCategories.length === 0;

  function toggleCategory(cat: Category) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function toggleAll() {
    setSelectedCategories(allSelected ? [] : [...CATEGORIES]);
  }

  async function handleExport() {
    if (filteredExpenses.length === 0) {
      toast.error("No records match the current filters");
      return;
    }
    setIsExporting(true);
    // Brief delay for loading feedback
    await new Promise((r) => setTimeout(r, 650));
    const safeName = filename.trim() || "expenses";
    if (exportFormat === "csv") exportAsCSV(filteredExpenses, safeName);
    else if (exportFormat === "json") exportAsJSON(filteredExpenses, safeName);
    else exportAsPDF(filteredExpenses, safeName);
    setIsExporting(false);
    toast.success(
      `Exported ${filteredExpenses.length} record${filteredExpenses.length !== 1 ? "s" : ""} as ${exportFormat.toUpperCase()}`
    );
    onClose();
  }

  if (!isOpen) return null;

  const activeFmt = FORMATS.find((f) => f.id === exportFormat)!;
  const hasFilters = dateFrom !== "" || dateTo !== "" || !allSelected;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal card */}
      <div className="relative z-10 w-full max-w-3xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* ── Header ── */}
        <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-slate-100 flex-none">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Download size={18} className="text-indigo-600" />
              Export Expenses
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              {expenses.length} total records available
              {hasFilters && (
                <span className="ml-2 text-xs text-indigo-600 font-medium">
                  · filters active
                </span>
              )}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors flex-shrink-0 mt-0.5"
          >
            <X size={18} />
          </button>
        </div>

        {/* ── Format selector ── */}
        <div className="px-6 py-4 border-b border-slate-100 flex-none">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2.5">
            Format
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {FORMATS.map((fmt) => {
              const active = exportFormat === fmt.id;
              return (
                <button
                  key={fmt.id}
                  onClick={() => setExportFormat(fmt.id)}
                  className={cn(
                    "relative flex items-center gap-2.5 px-3 py-2.5 rounded-xl border-2 transition-all text-left",
                    active
                      ? `${fmt.activeBg} ${fmt.activeBorder}`
                      : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                  )}
                >
                  <div
                    className={cn(
                      "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center",
                      active ? "bg-white/70" : "bg-slate-100"
                    )}
                  >
                    <fmt.Icon
                      size={16}
                      className={active ? fmt.activeColor : "text-slate-500"}
                    />
                  </div>
                  <div className="min-w-0">
                    <div
                      className={cn(
                        "text-sm font-semibold leading-none",
                        active ? fmt.activeColor : "text-slate-700"
                      )}
                    >
                      {fmt.label}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 leading-none">
                      {fmt.description}
                    </div>
                  </div>
                  {active && (
                    <div
                      className={cn(
                        "absolute top-2 right-2 w-2 h-2 rounded-full",
                        fmt.dotBg
                      )}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Mobile tabs ── */}
        <div className="lg:hidden flex border-b border-slate-100 flex-none bg-slate-50">
          {(["options", "preview"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "flex-1 py-2.5 text-sm font-medium transition-colors",
                activeTab === tab
                  ? "text-indigo-600 border-b-2 border-indigo-600 bg-white"
                  : "text-slate-500"
              )}
            >
              {tab === "preview"
                ? `Preview (${filteredExpenses.length})`
                : "Options"}
            </button>
          ))}
        </div>

        {/* ── Body: Options + Preview ── */}
        <div className="flex flex-1 min-h-0 overflow-hidden">

          {/* Options panel */}
          <div
            className={cn(
              "flex-none w-full lg:w-64 overflow-y-auto border-r border-slate-100 px-5 py-4 space-y-5",
              activeTab === "preview" ? "hidden lg:block" : "block"
            )}
          >
            {/* Date Range */}
            <section>
              <div className="flex items-center gap-1.5 mb-2.5">
                <Calendar size={13} className="text-slate-400" />
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
                  Date Range
                </span>
              </div>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">From</label>
                  <input
                    type="date"
                    value={dateFrom}
                    max={dateTo || today}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">To</label>
                  <input
                    type="date"
                    value={dateTo}
                    min={dateFrom || undefined}
                    max={today}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                {(dateFrom || dateTo) && (
                  <button
                    onClick={() => { setDateFrom(""); setDateTo(""); }}
                    className="text-xs text-slate-400 hover:text-slate-600 underline"
                  >
                    Clear dates
                  </button>
                )}
              </div>
            </section>

            {/* Categories */}
            <section>
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5">
                  <Tag size={13} className="text-slate-400" />
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
                    Categories
                  </span>
                </div>
                <button
                  onClick={toggleAll}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
                >
                  {allSelected ? "Deselect all" : "Select all"}
                </button>
              </div>
              <div className="space-y-1">
                {CATEGORIES.map((cat) => {
                  const checked = selectedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      onClick={() => toggleCategory(cat)}
                      className={cn(
                        "w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-sm transition-all text-left",
                        checked
                          ? "bg-slate-50 opacity-100"
                          : "opacity-40 hover:opacity-60"
                      )}
                    >
                      <div
                        className={cn(
                          "w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors",
                          checked
                            ? "bg-indigo-600 border-indigo-600"
                            : "border-slate-300 bg-white"
                        )}
                      >
                        {checked && <Check size={9} className="text-white" strokeWidth={3} />}
                      </div>
                      <span className="text-base leading-none">{CATEGORY_ICONS[cat]}</span>
                      <span className="text-slate-700 font-medium text-sm">{cat}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Filename */}
            <section>
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2.5 block">
                Filename
              </label>
              <div className="flex items-center rounded-lg border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent">
                <input
                  type="text"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  placeholder="expenses"
                  className="flex-1 px-3 py-2 text-sm text-slate-700 focus:outline-none bg-white min-w-0"
                />
                <span className="px-2.5 py-2 text-xs text-slate-400 bg-slate-50 border-l border-slate-200 flex-shrink-0 font-mono">
                  {activeFmt.ext}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                File will save as{" "}
                <span className="font-mono text-slate-600">
                  {filename.trim() || "expenses"}{activeFmt.ext}
                </span>
              </p>
            </section>
          </div>

          {/* Preview panel */}
          <div
            className={cn(
              "flex-1 min-w-0 flex flex-col overflow-hidden",
              activeTab === "options" ? "hidden lg:flex" : "flex"
            )}
          >
            {/* Preview bar */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex-none">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "text-sm font-bold tabular-nums",
                    filteredExpenses.length === 0
                      ? "text-red-500"
                      : "text-indigo-600"
                  )}
                >
                  {filteredExpenses.length}
                </span>
                <span className="text-sm text-slate-500">
                  of {expenses.length} records
                </span>
                {noneSelected && (
                  <span className="text-xs text-red-500 font-medium">
                    — no categories selected
                  </span>
                )}
              </div>
              <span className="text-sm font-semibold text-slate-700">
                {formatCurrency(totalAmount)}
              </span>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-y-auto">
              {filteredExpenses.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400 py-12">
                  <span className="text-4xl">🔍</span>
                  <p className="text-sm font-medium text-slate-500">No records match</p>
                  <p className="text-xs text-center px-4">
                    Adjust the date range or select at least one category
                  </p>
                </div>
              ) : (
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="sticky top-0 bg-white shadow-[0_1px_0_#f1f5f9]">
                      {["Date", "Category", "Description", "Amount"].map((h) => (
                        <th
                          key={h}
                          className={cn(
                            "px-4 py-2.5 text-left text-[11px] font-semibold text-slate-400 uppercase tracking-wider",
                            h === "Amount" && "text-right"
                          )}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExpenses.map((e, i) => (
                      <tr
                        key={e.id}
                        className={cn(
                          "hover:bg-indigo-50/40 transition-colors",
                          i % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                        )}
                      >
                        <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap text-xs">
                          {formatDate(e.date)}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={cn(
                              "text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap",
                              CATEGORY_BG_COLORS[e.category]
                            )}
                          >
                            {CATEGORY_ICONS[e.category]} {e.category}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-slate-700 max-w-[180px]">
                          <span className="truncate block">{e.description}</span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-slate-800 whitespace-nowrap tabular-nums">
                          {formatCurrency(e.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex-none">
          {/* Record count badge */}
          <div
            className={cn(
              "inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full",
              filteredExpenses.length === 0
                ? "bg-red-100 text-red-700"
                : "bg-indigo-100 text-indigo-700"
            )}
          >
            <span
              className={cn(
                "w-1.5 h-1.5 rounded-full",
                filteredExpenses.length === 0 ? "bg-red-500" : "bg-indigo-500"
              )}
            />
            {filteredExpenses.length === 0
              ? "No records"
              : `${filteredExpenses.length} record${filteredExpenses.length !== 1 ? "s" : ""} ready`}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              disabled={isExporting}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting || filteredExpenses.length === 0}
              className={cn(
                "flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold text-white transition-all shadow-sm",
                filteredExpenses.length === 0
                  ? "bg-slate-300 cursor-not-allowed"
                  : isExporting
                  ? "bg-indigo-400 cursor-wait"
                  : "bg-indigo-600 hover:bg-indigo-700 active:scale-95"
              )}
            >
              {isExporting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Exporting…
                </>
              ) : (
                <>
                  <activeFmt.Icon size={15} />
                  Export as {activeFmt.label}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
