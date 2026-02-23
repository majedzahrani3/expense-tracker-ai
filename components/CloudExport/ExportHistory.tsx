"use client";

import { ExportHistoryItem, EXPORT_TEMPLATES, CLOUD_CONNECTIONS } from "@/lib/cloudExport";
import { cn } from "@/lib/cn";
import { AlertCircle, CheckCircle2, Clock, Download, RefreshCw, Trash2, Zap } from "lucide-react";
import { format, parseISO, formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/Button";

interface ExportHistoryProps {
  history: ExportHistoryItem[];
  onClear: () => void;
  onRetry: (item: ExportHistoryItem) => void;
}

const STATUS_CONFIG = {
  completed: {
    icon: CheckCircle2,
    color: "text-emerald-500",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    label: "Completed",
  },
  failed: {
    icon: AlertCircle,
    color: "text-red-500",
    bg: "bg-red-50",
    border: "border-red-200",
    label: "Failed",
  },
  processing: {
    icon: Zap,
    color: "text-blue-500",
    bg: "bg-blue-50",
    border: "border-blue-200",
    label: "Processing",
  },
  scheduled: {
    icon: Clock,
    color: "text-amber-500",
    bg: "bg-amber-50",
    border: "border-amber-200",
    label: "Scheduled",
  },
};

const FORMAT_COLORS: Record<string, string> = {
  csv: "bg-emerald-100 text-emerald-700",
  json: "bg-violet-100 text-violet-700",
  pdf: "bg-red-100 text-red-700",
  xlsx: "bg-blue-100 text-blue-700",
};

export function ExportHistory({ history, onClear, onRetry }: ExportHistoryProps) {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-3">
          <Clock size={24} className="text-slate-400" />
        </div>
        <p className="text-sm font-semibold text-slate-600">No export history yet</p>
        <p className="text-xs text-slate-400 mt-1 max-w-[240px]">
          Run an export from the Templates or Email tab and it will appear here.
        </p>
      </div>
    );
  }

  const completedCount = history.filter((h) => h.status === "completed").length;
  const failedCount = history.filter((h) => h.status === "failed").length;

  return (
    <div className="space-y-4">
      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2">
        <StatChip label="Total" value={history.length} />
        <StatChip label="Completed" value={completedCount} color="text-emerald-600" />
        <StatChip label="Failed" value={failedCount} color={failedCount > 0 ? "text-red-600" : "text-slate-600"} />
      </div>

      {/* History list */}
      <div className="space-y-2">
        {history.map((item) => {
          const status = STATUS_CONFIG[item.status];
          const StatusIcon = status.icon;
          const template = EXPORT_TEMPLATES.find((t) => t.id === item.templateId);

          return (
            <div
              key={item.id}
              className={cn(
                "p-3.5 rounded-xl border flex items-start gap-3",
                item.status === "processing"
                  ? "border-blue-200 bg-blue-50/50 animate-pulse"
                  : "border-slate-200 bg-white"
              )}
            >
              {/* Status icon */}
              <div
                className={cn(
                  "flex items-center justify-center w-7 h-7 rounded-full shrink-0 mt-0.5",
                  status.bg
                )}
              >
                <StatusIcon
                  size={14}
                  className={cn(
                    status.color,
                    item.status === "processing" && "animate-spin"
                  )}
                />
              </div>

              <div className="flex-1 min-w-0">
                {/* Title row */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-slate-700">
                    {template?.icon ?? "📄"} {item.templateName}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-medium px-1.5 py-0.5 rounded uppercase tracking-wide",
                      FORMAT_COLORS[item.format] ?? "bg-slate-100 text-slate-600"
                    )}
                  >
                    {item.format}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-medium px-1.5 py-0.5 rounded-full",
                      status.bg,
                      status.color
                    )}
                  >
                    {status.label}
                  </span>
                </div>

                {/* Destination */}
                <p className="text-xs text-slate-500 mt-0.5">
                  → {item.destinationName}
                </p>

                {/* Meta row */}
                <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                  <span className="text-xs text-slate-400">
                    {item.recordCount} record{item.recordCount !== 1 ? "s" : ""}
                    {item.fileSize && ` · ${item.fileSize}`}
                  </span>
                  <span className="text-xs text-slate-400">
                    {formatDistanceToNow(parseISO(item.createdAt), { addSuffix: true })}
                  </span>
                  {item.completedAt && (
                    <span className="text-xs text-slate-400">
                      {format(parseISO(item.completedAt), "MMM d 'at' h:mm a")}
                    </span>
                  )}
                </div>

                {item.errorMessage && (
                  <p className="text-xs text-red-600 mt-1.5 bg-red-50 px-2 py-1 rounded">
                    {item.errorMessage}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="shrink-0 flex items-center gap-1">
                {item.status === "failed" && (
                  <button
                    onClick={() => onRetry(item)}
                    className="p-1.5 rounded-lg text-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    title="Retry"
                  >
                    <RefreshCw size={14} />
                  </button>
                )}
                {item.status === "completed" && item.destinationId === "local" && (
                  <button
                    onClick={() => onRetry(item)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                    title="Download again"
                  >
                    <Download size={14} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Clear button */}
      <button
        onClick={onClear}
        className="w-full flex items-center justify-center gap-1.5 py-2 text-xs text-slate-400 hover:text-red-500 transition-colors"
      >
        <Trash2 size={12} />
        Clear history
      </button>
    </div>
  );
}

function StatChip({
  label,
  value,
  color = "text-slate-700",
}: {
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <div className="text-center p-2.5 rounded-lg bg-slate-50 border border-slate-200">
      <p className={cn("text-lg font-bold", color)}>{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
