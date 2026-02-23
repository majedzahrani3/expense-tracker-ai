"use client";

import { useState } from "react";
import { EXPORT_TEMPLATES, ExportTemplate, TemplateId, DestinationId, CLOUD_CONNECTIONS } from "@/lib/cloudExport";
import { cn } from "@/lib/cn";
import { Check, ChevronRight, Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Expense } from "@/lib/types";

interface ExportTemplatesProps {
  expenses: Expense[];
  connections: { id: DestinationId; name: string; connected: boolean }[];
  onExport: (templateId: TemplateId, destinationId: DestinationId) => Promise<void>;
  isExporting: boolean;
}

const FORMAT_BADGES: Record<string, string> = {
  csv: "bg-emerald-100 text-emerald-700",
  json: "bg-violet-100 text-violet-700",
  pdf: "bg-red-100 text-red-700",
  xlsx: "bg-blue-100 text-blue-700",
};

export function ExportTemplates({ expenses, connections, onExport, isExporting }: ExportTemplatesProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId | null>(null);
  const [selectedDest, setSelectedDest] = useState<DestinationId>("local");
  const [justExported, setJustExported] = useState<TemplateId | null>(null);

  const destinations: { id: DestinationId; label: string; available: boolean }[] = [
    { id: "local", label: "Download locally", available: true },
    ...connections
      .filter((c) => c.id !== "email")
      .map((c) => ({ id: c.id, label: c.name, available: c.connected })),
  ];

  async function handleRun() {
    if (!selectedTemplate) return;
    await onExport(selectedTemplate, selectedDest);
    setJustExported(selectedTemplate);
    setTimeout(() => setJustExported(null), 2500);
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">
          Choose a template
        </h3>
        <div className="grid grid-cols-1 gap-3">
          {EXPORT_TEMPLATES.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              selected={selectedTemplate === template.id}
              justExported={justExported === template.id}
              onClick={() => setSelectedTemplate(template.id)}
            />
          ))}
        </div>
      </div>

      {selectedTemplate && (
        <div className="animate-in slide-in-from-bottom-2 duration-200">
          <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">
            Send to
          </h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {destinations.map((d) => (
              <button
                key={d.id}
                onClick={() => d.available && setSelectedDest(d.id)}
                disabled={!d.available}
                className={cn(
                  "px-3 py-1.5 rounded-full text-sm font-medium border transition-all",
                  selectedDest === d.id
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : d.available
                    ? "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
                    : "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed"
                )}
              >
                {d.label}
                {!d.available && (
                  <span className="ml-1.5 text-xs opacity-60">Not connected</span>
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={handleRun}
              loading={isExporting}
              disabled={isExporting || expenses.length === 0}
              className="flex-1"
            >
              {isExporting ? (
                "Exporting…"
              ) : (
                <>
                  <Download size={16} />
                  Export {expenses.length} expense{expenses.length !== 1 ? "s" : ""}
                </>
              )}
            </Button>
            {expenses.length === 0 && (
              <p className="text-xs text-slate-400">No expenses match your current filters.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function TemplateCard({
  template,
  selected,
  justExported,
  onClick,
}: {
  template: ExportTemplate;
  selected: boolean;
  justExported: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left p-4 rounded-xl border-2 transition-all duration-150 group",
        selected
          ? "border-indigo-500 bg-indigo-50/60 shadow-sm"
          : "border-slate-100 bg-white hover:border-indigo-200 hover:bg-slate-50/60"
      )}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl mt-0.5 shrink-0">{template.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn("font-semibold text-sm", template.accentColor)}>
              {template.name}
            </span>
            <span
              className={cn(
                "text-xs font-medium px-1.5 py-0.5 rounded uppercase tracking-wide",
                FORMAT_BADGES[template.format] ?? "bg-slate-100 text-slate-600"
              )}
            >
              {template.format}
            </span>
            {template.includeSummary && (
              <span className="text-xs bg-amber-100 text-amber-700 font-medium px-1.5 py-0.5 rounded uppercase tracking-wide">
                + summary
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">{template.description}</p>
        </div>
        <div className="shrink-0 mt-1">
          {justExported ? (
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100">
              <Check size={14} className="text-emerald-600" />
            </span>
          ) : selected ? (
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100">
              <Check size={14} className="text-indigo-600" />
            </span>
          ) : (
            <ChevronRight
              size={16}
              className="text-slate-300 group-hover:text-slate-400 transition-colors"
            />
          )}
        </div>
      </div>
    </button>
  );
}
