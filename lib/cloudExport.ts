import { format } from "date-fns";
import { Expense, Category } from "./types";
import { formatCurrency, formatDate, getCategorySummaries, getMonthlySummaries, getTotalAmount } from "./utils";

// ─── Types ─────────────────────────────────────────────────────────────────

export type ExportStatus = "completed" | "failed" | "processing" | "scheduled";
export type ExportFormat = "csv" | "json" | "pdf" | "xlsx";
export type DestinationId =
  | "google-sheets"
  | "dropbox"
  | "onedrive"
  | "email"
  | "local"
  | "notion";

export type ScheduleFrequency = "daily" | "weekly" | "monthly";

export type TemplateId =
  | "tax-report"
  | "monthly-summary"
  | "category-analysis"
  | "full-export"
  | "custom";

export interface ExportTemplate {
  id: TemplateId;
  name: string;
  description: string;
  icon: string;
  format: ExportFormat;
  fields: string[];
  groupBy?: "category" | "month" | "none";
  includeCharts: boolean;
  includeSummary: boolean;
  accentColor: string;
}

export interface CloudConnection {
  id: DestinationId;
  name: string;
  icon: string;
  connected: boolean;
  accountEmail?: string;
  lastSync?: string;
  storageUsed?: string;
  storageTotal?: string;
  color: string;
  bgColor: string;
}

export interface ScheduledExport {
  id: string;
  templateId: TemplateId;
  destinationId: DestinationId;
  frequency: ScheduleFrequency;
  nextRun: string;
  lastRun?: string;
  enabled: boolean;
  createdAt: string;
}

export interface ExportHistoryItem {
  id: string;
  templateId: TemplateId;
  templateName: string;
  destinationId: DestinationId;
  destinationName: string;
  format: ExportFormat;
  status: ExportStatus;
  recordCount: number;
  fileSize?: string;
  shareLink?: string;
  createdAt: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface ShareLink {
  id: string;
  url: string;
  shortCode: string;
  templateId: TemplateId;
  expiresAt?: string;
  viewCount: number;
  createdAt: string;
  password?: string;
  includesPersonalData: boolean;
}

// ─── Constants ──────────────────────────────────────────────────────────────

export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: "tax-report",
    name: "Tax Report",
    description: "Formatted for accountants. Includes deductible categories, totals by quarter, and itemized entries.",
    icon: "🧾",
    format: "csv",
    fields: ["date", "category", "description", "amount", "quarter"],
    groupBy: "month",
    includeCharts: false,
    includeSummary: true,
    accentColor: "text-emerald-700",
  },
  {
    id: "monthly-summary",
    name: "Monthly Summary",
    description: "High-level overview per month with category breakdowns and trend indicators.",
    icon: "📅",
    format: "csv",
    fields: ["month", "category", "total", "count", "avg"],
    groupBy: "month",
    includeCharts: true,
    includeSummary: true,
    accentColor: "text-blue-700",
  },
  {
    id: "category-analysis",
    name: "Category Analysis",
    description: "Deep dive into spending by category with percentages, averages, and outlier detection.",
    icon: "📊",
    format: "json",
    fields: ["category", "total", "count", "percentage", "avg", "max", "min"],
    groupBy: "category",
    includeCharts: true,
    includeSummary: true,
    accentColor: "text-violet-700",
  },
  {
    id: "full-export",
    name: "Full Export",
    description: "Complete data export with all fields. Use for backups or migration to another app.",
    icon: "🗄️",
    format: "json",
    fields: ["id", "date", "category", "description", "amount", "createdAt"],
    groupBy: "none",
    includeCharts: false,
    includeSummary: false,
    accentColor: "text-slate-700",
  },
  {
    id: "custom",
    name: "Custom Export",
    description: "Choose exactly what to include. Pick your fields, grouping, and format.",
    icon: "⚙️",
    format: "csv",
    fields: ["date", "category", "description", "amount"],
    groupBy: "none",
    includeCharts: false,
    includeSummary: false,
    accentColor: "text-orange-700",
  },
];

export const CLOUD_CONNECTIONS: CloudConnection[] = [
  {
    id: "google-sheets",
    name: "Google Sheets",
    icon: "📗",
    connected: false,
    color: "text-green-700",
    bgColor: "bg-green-50 border-green-200",
  },
  {
    id: "dropbox",
    name: "Dropbox",
    icon: "📦",
    connected: false,
    color: "text-blue-700",
    bgColor: "bg-blue-50 border-blue-200",
  },
  {
    id: "onedrive",
    name: "OneDrive",
    icon: "☁️",
    connected: false,
    color: "text-sky-700",
    bgColor: "bg-sky-50 border-sky-200",
  },
  {
    id: "notion",
    name: "Notion",
    icon: "📝",
    connected: false,
    color: "text-slate-700",
    bgColor: "bg-slate-50 border-slate-200",
  },
  {
    id: "email",
    name: "Email",
    icon: "✉️",
    connected: false,
    color: "text-violet-700",
    bgColor: "bg-violet-50 border-violet-200",
  },
];

export const STORAGE_KEYS = {
  connections: "spendsmart_connections",
  history: "spendsmart_export_history",
  schedules: "spendsmart_schedules",
  shareLinks: "spendsmart_share_links",
};

// ─── Storage helpers ─────────────────────────────────────────────────────────

export function loadConnections(): CloudConnection[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.connections);
    if (!raw) return CLOUD_CONNECTIONS.map((c) => ({ ...c }));
    const saved: Record<string, Partial<CloudConnection>> = JSON.parse(raw);
    return CLOUD_CONNECTIONS.map((base) => ({ ...base, ...(saved[base.id] ?? {}) }));
  } catch {
    return CLOUD_CONNECTIONS.map((c) => ({ ...c }));
  }
}

export function saveConnections(connections: CloudConnection[]): void {
  const obj: Record<string, Partial<CloudConnection>> = {};
  connections.forEach((c) => {
    obj[c.id] = { connected: c.connected, accountEmail: c.accountEmail, lastSync: c.lastSync };
  });
  localStorage.setItem(STORAGE_KEYS.connections, JSON.stringify(obj));
}

export function loadHistory(): ExportHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveHistory(history: ExportHistoryItem[]): void {
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
}

export function loadSchedules(): ScheduledExport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.schedules);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveSchedules(schedules: ScheduledExport[]): void {
  localStorage.setItem(STORAGE_KEYS.schedules, JSON.stringify(schedules));
}

export function loadShareLinks(): ShareLink[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.shareLinks);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveShareLinks(links: ShareLink[]): void {
  localStorage.setItem(STORAGE_KEYS.shareLinks, JSON.stringify(links));
}

// ─── Export generators ───────────────────────────────────────────────────────

function generateShortCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export function generateShareLink(templateId: TemplateId): ShareLink {
  const shortCode = generateShortCode();
  return {
    id: Date.now().toString(36),
    url: `https://spendsmart.app/shared/${shortCode}`,
    shortCode,
    templateId,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    viewCount: 0,
    createdAt: new Date().toISOString(),
    includesPersonalData: false,
  };
}

export function buildExportCSV(expenses: Expense[], template: ExportTemplate): string {
  if (template.groupBy === "month") {
    const summaries = getMonthlySummaries(expenses);
    const headers = ["Month", "Total", "Transaction Count"];
    const rows = summaries.map((s) => [s.month, s.total.toFixed(2), "—"]);
    return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  }
  if (template.groupBy === "category") {
    const summaries = getCategorySummaries(expenses);
    const headers = ["Category", "Total", "Count", "Percentage", "Average"];
    const rows = summaries.map((s) => [
      s.category,
      s.total.toFixed(2),
      s.count,
      s.percentage.toFixed(1) + "%",
      (s.total / s.count).toFixed(2),
    ]);
    return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  }
  // default flat
  const headers = ["Date", "Category", "Description", "Amount"];
  const rows = expenses.map((e) => [
    formatDate(e.date),
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
    e.amount.toFixed(2),
  ]);
  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

export function buildExportJSON(expenses: Expense[], template: ExportTemplate): string {
  if (template.id === "category-analysis") {
    const summaries = getCategorySummaries(expenses);
    return JSON.stringify(
      {
        generated: new Date().toISOString(),
        totalSpend: getTotalAmount(expenses),
        categories: summaries,
      },
      null,
      2
    );
  }
  return JSON.stringify(
    {
      generated: new Date().toISOString(),
      count: expenses.length,
      total: getTotalAmount(expenses),
      expenses,
    },
    null,
    2
  );
}

export function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

export function getNextRunDate(frequency: ScheduleFrequency): string {
  const d = new Date();
  if (frequency === "daily") d.setDate(d.getDate() + 1);
  else if (frequency === "weekly") d.setDate(d.getDate() + 7);
  else d.setMonth(d.getMonth() + 1);
  return d.toISOString();
}
