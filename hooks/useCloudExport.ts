"use client";

import { useState, useEffect, useCallback } from "react";
import { Expense } from "@/lib/types";
import {
  CloudConnection,
  ExportHistoryItem,
  ExportTemplate,
  ScheduledExport,
  ShareLink,
  TemplateId,
  DestinationId,
  ScheduleFrequency,
  EXPORT_TEMPLATES,
  loadConnections,
  saveConnections,
  loadHistory,
  saveHistory,
  loadSchedules,
  saveSchedules,
  loadShareLinks,
  saveShareLinks,
  generateShareLink,
  buildExportCSV,
  buildExportJSON,
  triggerDownload,
  formatFileSize,
  getNextRunDate,
} from "@/lib/cloudExport";
import { format } from "date-fns";

export function useCloudExport(expenses: Expense[]) {
  const [connections, setConnections] = useState<CloudConnection[]>([]);
  const [history, setHistory] = useState<ExportHistoryItem[]>([]);
  const [schedules, setSchedules] = useState<ScheduledExport[]>([]);
  const [shareLinks, setShareLinks] = useState<ShareLink[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setConnections(loadConnections());
    setHistory(loadHistory());
    setSchedules(loadSchedules());
    setShareLinks(loadShareLinks());
    setIsLoaded(true);
  }, []);

  // ── Connections ──────────────────────────────────────────────────────────

  const connectService = useCallback(
    (id: DestinationId, email: string) => {
      const updated = connections.map((c) =>
        c.id === id
          ? { ...c, connected: true, accountEmail: email, lastSync: new Date().toISOString() }
          : c
      );
      setConnections(updated);
      saveConnections(updated);
    },
    [connections]
  );

  const disconnectService = useCallback(
    (id: DestinationId) => {
      const updated = connections.map((c) =>
        c.id === id ? { ...c, connected: false, accountEmail: undefined, lastSync: undefined } : c
      );
      setConnections(updated);
      saveConnections(updated);
    },
    [connections]
  );

  const simulateSync = useCallback(
    (id: DestinationId) => {
      const updated = connections.map((c) =>
        c.id === id ? { ...c, lastSync: new Date().toISOString() } : c
      );
      setConnections(updated);
      saveConnections(updated);
    },
    [connections]
  );

  // ── Export execution ─────────────────────────────────────────────────────

  const runExport = useCallback(
    async (
      templateId: TemplateId,
      destinationId: DestinationId,
      targetExpenses: Expense[] = expenses
    ): Promise<ExportHistoryItem> => {
      const template = EXPORT_TEMPLATES.find((t) => t.id === templateId)!;
      const connection = connections.find((c) => c.id === destinationId);
      const historyItem: ExportHistoryItem = {
        id: Date.now().toString(36),
        templateId,
        templateName: template.name,
        destinationId,
        destinationName: connection?.name ?? "Local",
        format: template.format,
        status: "processing",
        recordCount: targetExpenses.length,
        createdAt: new Date().toISOString(),
      };

      // Optimistic add
      const withProcessing = [historyItem, ...history];
      setHistory(withProcessing);
      saveHistory(withProcessing);

      // Simulate async processing delay
      await new Promise((r) => setTimeout(r, 1200));

      let content = "";
      let mimeType = "text/csv";
      let ext = "csv";

      if (template.format === "json") {
        content = buildExportJSON(targetExpenses, template);
        mimeType = "application/json";
        ext = "json";
      } else {
        content = buildExportCSV(targetExpenses, template);
      }

      const byteSize = new Blob([content]).size;
      const filename = `spendsmart_${template.id}_${format(new Date(), "yyyy-MM-dd")}.${ext}`;

      if (destinationId === "local") {
        triggerDownload(content, filename, mimeType);
      }

      const completed: ExportHistoryItem = {
        ...historyItem,
        status: "completed",
        fileSize: formatFileSize(byteSize),
        completedAt: new Date().toISOString(),
      };

      const finalHistory = [completed, ...history];
      setHistory(finalHistory);
      saveHistory(finalHistory);

      if (connection?.connected) {
        simulateSync(destinationId);
      }

      return completed;
    },
    [connections, history, expenses, simulateSync]
  );

  // ── Schedules ────────────────────────────────────────────────────────────

  const addSchedule = useCallback(
    (templateId: TemplateId, destinationId: DestinationId, frequency: ScheduleFrequency) => {
      const schedule: ScheduledExport = {
        id: Date.now().toString(36),
        templateId,
        destinationId,
        frequency,
        nextRun: getNextRunDate(frequency),
        enabled: true,
        createdAt: new Date().toISOString(),
      };
      const updated = [schedule, ...schedules];
      setSchedules(updated);
      saveSchedules(updated);
      return schedule;
    },
    [schedules]
  );

  const toggleSchedule = useCallback(
    (id: string) => {
      const updated = schedules.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      );
      setSchedules(updated);
      saveSchedules(updated);
    },
    [schedules]
  );

  const deleteSchedule = useCallback(
    (id: string) => {
      const updated = schedules.filter((s) => s.id !== id);
      setSchedules(updated);
      saveSchedules(updated);
    },
    [schedules]
  );

  // ── Share links ──────────────────────────────────────────────────────────

  const createShareLink = useCallback(
    (templateId: TemplateId): ShareLink => {
      const link = generateShareLink(templateId);
      const updated = [link, ...shareLinks];
      setShareLinks(updated);
      saveShareLinks(updated);
      return link;
    },
    [shareLinks]
  );

  const revokeShareLink = useCallback(
    (id: string) => {
      const updated = shareLinks.filter((l) => l.id !== id);
      setShareLinks(updated);
      saveShareLinks(updated);
    },
    [shareLinks]
  );

  // ── History management ───────────────────────────────────────────────────

  const clearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
  }, []);

  const retryExport = useCallback(
    (item: ExportHistoryItem) => {
      return runExport(item.templateId, item.destinationId);
    },
    [runExport]
  );

  return {
    isLoaded,
    connections,
    history,
    schedules,
    shareLinks,
    connectService,
    disconnectService,
    simulateSync,
    runExport,
    addSchedule,
    toggleSchedule,
    deleteSchedule,
    createShareLink,
    revokeShareLink,
    clearHistory,
    retryExport,
  };
}
