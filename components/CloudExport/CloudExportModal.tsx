"use client";

import { useState, useEffect } from "react";
import { X, Layers, Cloud, Mail, Share2, Clock, History, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { Expense } from "@/lib/types";
import { useCloudExport } from "@/hooks/useCloudExport";
import { ExportTemplates } from "./ExportTemplates";
import { CloudConnections } from "./CloudConnections";
import { EmailExport } from "./EmailExport";
import { SharePanel } from "./SharePanel";
import { BackupScheduler } from "./BackupScheduler";
import { ExportHistory } from "./ExportHistory";
import { TemplateId, DestinationId } from "@/lib/cloudExport";
import toast from "react-hot-toast";

interface CloudExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

type Tab = "templates" | "connections" | "email" | "share" | "schedule" | "history";

interface TabDef {
  id: Tab;
  label: string;
  icon: React.ElementType;
  badge?: (ctx: ReturnType<typeof useCloudExport>) => number | undefined;
}

const TABS: TabDef[] = [
  { id: "templates", label: "Export", icon: Layers },
  {
    id: "connections",
    label: "Connect",
    icon: Cloud,
    badge: (ctx) => {
      const n = ctx.connections.filter((c) => c.connected).length;
      return n > 0 ? n : undefined;
    },
  },
  { id: "email", label: "Email", icon: Mail },
  {
    id: "share",
    label: "Share",
    icon: Share2,
    badge: (ctx) => (ctx.shareLinks.length > 0 ? ctx.shareLinks.length : undefined),
  },
  {
    id: "schedule",
    label: "Schedule",
    icon: Clock,
    badge: (ctx) => {
      const n = ctx.schedules.filter((s) => s.enabled).length;
      return n > 0 ? n : undefined;
    },
  },
  {
    id: "history",
    label: "History",
    icon: History,
    badge: (ctx) => (ctx.history.length > 0 ? ctx.history.length : undefined),
  },
];

export function CloudExportModal({ isOpen, onClose, expenses }: CloudExportModalProps) {
  const [activeTab, setActiveTab] = useState<Tab>("templates");
  const [isExporting, setIsExporting] = useState(false);
  const ctx = useCloudExport(expenses);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!isOpen) return null;

  async function handleExport(templateId: TemplateId, destinationId: DestinationId) {
    setIsExporting(true);
    try {
      const result = await ctx.runExport(templateId, destinationId, expenses);
      if (result.status === "completed") {
        toast.success(
          destinationId === "local"
            ? `Downloaded ${result.recordCount} expenses`
            : `Exported to ${result.destinationName}`
        );
        setActiveTab("history");
      }
    } catch {
      toast.error("Export failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  }

  function handleRetry(item: Parameters<typeof ctx.retryExport>[0]) {
    handleExport(item.templateId, item.destinationId);
  }

  const connectedCount = ctx.connections.filter((c) => c.connected).length;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full sm:max-w-2xl max-h-[92vh] sm:max-h-[85vh] flex flex-col bg-white sm:rounded-2xl shadow-2xl overflow-hidden">
        {/* Gradient header */}
        <div className="relative bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 px-6 py-5 shrink-0">
          {/* Decorative blobs */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-4 -right-4 w-28 h-28 bg-white/10 rounded-full blur-2xl" />
            <div className="absolute bottom-0 left-8 w-20 h-20 bg-indigo-400/20 rounded-full blur-xl" />
          </div>

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles size={16} className="text-indigo-200" />
                <span className="text-xs font-semibold text-indigo-200 uppercase tracking-widest">
                  Export Center
                </span>
              </div>
              <h2 className="text-xl font-bold text-white">Data Hub</h2>
              <p className="text-sm text-indigo-200 mt-0.5">
                {expenses.length} expense{expenses.length !== 1 ? "s" : ""} ready ·{" "}
                {connectedCount} service{connectedCount !== 1 ? "s" : ""} connected
              </p>
            </div>

            {/* Quick-status pills */}
            <div className="flex flex-col items-end gap-1.5">
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors"
              >
                <X size={18} />
              </button>
              {connectedCount > 0 && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 text-xs font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Syncing
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-0.5 px-4 pt-3 pb-0 border-b border-slate-100 shrink-0 overflow-x-auto scrollbar-hide">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const badge = tab.badge?.(ctx);
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px",
                  isActive
                    ? "border-indigo-600 text-indigo-700"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                )}
              >
                <Icon size={15} />
                <span className="hidden sm:inline">{tab.label}</span>
                {badge !== undefined && (
                  <span
                    className={cn(
                      "inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold",
                      isActive
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-slate-100 text-slate-600"
                    )}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === "templates" && (
            <ExportTemplates
              expenses={expenses}
              connections={ctx.connections}
              onExport={handleExport}
              isExporting={isExporting}
            />
          )}
          {activeTab === "connections" && (
            <CloudConnections
              connections={ctx.connections}
              onConnect={ctx.connectService}
              onDisconnect={ctx.disconnectService}
              onSync={ctx.simulateSync}
            />
          )}
          {activeTab === "email" && (
            <EmailExport
              expenses={expenses}
              onExport={handleExport}
              isExporting={isExporting}
            />
          )}
          {activeTab === "share" && (
            <SharePanel
              shareLinks={ctx.shareLinks}
              onCreateLink={ctx.createShareLink}
              onRevokeLink={ctx.revokeShareLink}
            />
          )}
          {activeTab === "schedule" && (
            <BackupScheduler
              schedules={ctx.schedules}
              connections={ctx.connections}
              onAdd={ctx.addSchedule}
              onToggle={ctx.toggleSchedule}
              onDelete={ctx.deleteSchedule}
            />
          )}
          {activeTab === "history" && (
            <ExportHistory
              history={ctx.history}
              onClear={ctx.clearHistory}
              onRetry={handleRetry}
            />
          )}
        </div>
      </div>
    </div>
  );
}
