"use client";

import { useState } from "react";
import {
  ScheduledExport,
  TemplateId,
  DestinationId,
  ScheduleFrequency,
  EXPORT_TEMPLATES,
  CLOUD_CONNECTIONS,
} from "@/lib/cloudExport";
import { cn } from "@/lib/cn";
import { Bell, Calendar, Clock, Pause, Play, Plus, Trash2, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { format, parseISO } from "date-fns";

interface BackupSchedulerProps {
  schedules: ScheduledExport[];
  connections: { id: DestinationId; name: string; connected: boolean }[];
  onAdd: (t: TemplateId, d: DestinationId, f: ScheduleFrequency) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const FREQ_LABELS: Record<ScheduleFrequency, { label: string; desc: string; icon: string }> = {
  daily: { label: "Daily", desc: "Every day at midnight", icon: "⏰" },
  weekly: { label: "Weekly", desc: "Every Monday at 9 AM", icon: "📅" },
  monthly: { label: "Monthly", desc: "First of each month", icon: "🗓️" },
};

export function BackupScheduler({
  schedules,
  connections,
  onAdd,
  onToggle,
  onDelete,
}: BackupSchedulerProps) {
  const [showForm, setShowForm] = useState(false);
  const [templateId, setTemplateId] = useState<TemplateId>("full-export");
  const [destinationId, setDestinationId] = useState<DestinationId>("local");
  const [frequency, setFrequency] = useState<ScheduleFrequency>("weekly");

  const destinations = [
    { id: "local" as DestinationId, name: "Local download", connected: true },
    ...connections.filter((c) => c.id !== "email"),
  ];

  function handleAdd() {
    onAdd(templateId, destinationId, frequency);
    setShowForm(false);
  }

  const enabledCount = schedules.filter((s) => s.enabled).length;

  return (
    <div className="space-y-5">
      {/* Status bar */}
      <div
        className={cn(
          "flex items-center gap-3 p-3 rounded-xl border",
          enabledCount > 0
            ? "bg-indigo-50 border-indigo-100"
            : "bg-slate-50 border-slate-200"
        )}
      >
        <div
          className={cn(
            "flex items-center justify-center w-8 h-8 rounded-full",
            enabledCount > 0 ? "bg-indigo-100" : "bg-slate-200"
          )}
        >
          <Bell size={15} className={enabledCount > 0 ? "text-indigo-600" : "text-slate-400"} />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-800">
            {enabledCount > 0
              ? `${enabledCount} active backup${enabledCount !== 1 ? "s" : ""}`
              : "No scheduled backups"}
          </p>
          <p className="text-xs text-slate-500">
            {enabledCount > 0
              ? "Your data is being backed up automatically"
              : "Set up automatic exports so you never lose track"}
          </p>
        </div>
        {enabledCount > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-medium text-emerald-700">Active</span>
          </div>
        )}
      </div>

      {/* Add schedule form */}
      {showForm ? (
        <div className="p-4 rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/30 space-y-4 animate-in slide-in-from-top-2 duration-200">
          <p className="text-sm font-semibold text-indigo-700">New scheduled backup</p>

          {/* Frequency */}
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-2">Frequency</label>
            <div className="grid grid-cols-3 gap-2">
              {(["daily", "weekly", "monthly"] as ScheduleFrequency[]).map((f) => {
                const info = FREQ_LABELS[f];
                return (
                  <button
                    key={f}
                    onClick={() => setFrequency(f)}
                    className={cn(
                      "p-2.5 rounded-lg border text-center transition-all",
                      frequency === f
                        ? "border-indigo-400 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    )}
                  >
                    <div className="text-lg">{info.icon}</div>
                    <div className="text-xs font-semibold mt-0.5">{info.label}</div>
                    <div className="text-xs text-slate-400 leading-tight mt-0.5">{info.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Template */}
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1.5">Template</label>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value as TemplateId)}
              className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-indigo-400"
            >
              {EXPORT_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.icon} {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Destination */}
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1.5">Destination</label>
            <div className="flex flex-wrap gap-2">
              {destinations.map((d) => (
                <button
                  key={d.id}
                  onClick={() => d.connected && setDestinationId(d.id)}
                  disabled={!d.connected}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium border transition-all",
                    destinationId === d.id
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : d.connected
                      ? "bg-white text-slate-600 border-slate-200 hover:border-indigo-300"
                      : "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed"
                  )}
                >
                  {d.name}
                  {!d.connected && " (not connected)"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleAdd} size="sm" className="flex-1">
              <Zap size={14} />
              Create backup
            </Button>
            <Button
              onClick={() => setShowForm(false)}
              size="sm"
              variant="secondary"
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/30 transition-all text-sm font-medium"
        >
          <Plus size={16} />
          Add scheduled backup
        </button>
      )}

      {/* Existing schedules */}
      {schedules.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Your schedules
          </h4>
          {schedules.map((schedule) => {
            const template = EXPORT_TEMPLATES.find((t) => t.id === schedule.templateId);
            const dest = destinations.find((d) => d.id === schedule.destinationId);
            const freqInfo = FREQ_LABELS[schedule.frequency];
            return (
              <div
                key={schedule.id}
                className={cn(
                  "p-3 rounded-xl border flex items-start gap-3 transition-opacity",
                  schedule.enabled
                    ? "border-slate-200 bg-white"
                    : "border-slate-100 bg-slate-50 opacity-60"
                )}
              >
                <span className="text-xl mt-0.5">{template?.icon ?? "📄"}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-slate-700">
                      {template?.name ?? schedule.templateId}
                    </span>
                    <span
                      className={cn(
                        "text-xs px-1.5 py-0.5 rounded-full font-medium",
                        schedule.enabled
                          ? "bg-indigo-100 text-indigo-700"
                          : "bg-slate-200 text-slate-500"
                      )}
                    >
                      {freqInfo.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    → {dest?.name ?? schedule.destinationId}
                  </p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Calendar size={11} />
                      Next: {format(parseISO(schedule.nextRun), "MMM d, yyyy")}
                    </span>
                    {schedule.lastRun && (
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock size={11} />
                        Last: {format(parseISO(schedule.lastRun), "MMM d")}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => onToggle(schedule.id)}
                    className={cn(
                      "p-1.5 rounded-lg transition-colors",
                      schedule.enabled
                        ? "text-amber-500 hover:bg-amber-50"
                        : "text-emerald-500 hover:bg-emerald-50"
                    )}
                    title={schedule.enabled ? "Pause" : "Resume"}
                  >
                    {schedule.enabled ? <Pause size={14} /> : <Play size={14} />}
                  </button>
                  <button
                    onClick={() => onDelete(schedule.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Delete schedule"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {schedules.length === 0 && !showForm && (
        <p className="text-center text-sm text-slate-400 py-2">
          No schedules yet. Automate your backups so your data is always safe.
        </p>
      )}
    </div>
  );
}
