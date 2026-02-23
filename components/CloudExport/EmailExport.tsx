"use client";

import { useState } from "react";
import { TemplateId, EXPORT_TEMPLATES } from "@/lib/cloudExport";
import { cn } from "@/lib/cn";
import { Check, Mail, Plus, Send, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface EmailExportProps {
  expenses: { length: number };
  onExport: (templateId: TemplateId, destinationId: "email") => Promise<void>;
  isExporting: boolean;
}

export function EmailExport({ expenses, onExport, isExporting }: EmailExportProps) {
  const [recipients, setRecipients] = useState<string[]>([]);
  const [inputEmail, setInputEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>("monthly-summary");
  const [subject, setSubject] = useState("SpendSmart — Monthly Expense Report");
  const [message, setMessage] = useState(
    "Hi,\n\nPlease find attached your SpendSmart expense report.\n\nGenerated automatically by SpendSmart."
  );
  const [sent, setSent] = useState(false);
  const [scheduleDelivery, setScheduleDelivery] = useState(false);
  const [deliveryTime, setDeliveryTime] = useState("09:00");

  function addRecipient() {
    const email = inputEmail.trim().toLowerCase();
    if (!email) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("Enter a valid email address");
      return;
    }
    if (recipients.includes(email)) {
      setEmailError("Already added");
      return;
    }
    setRecipients((prev) => [...prev, email]);
    setInputEmail("");
    setEmailError("");
  }

  function removeRecipient(email: string) {
    setRecipients((prev) => prev.filter((r) => r !== email));
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault();
      addRecipient();
    }
  }

  async function handleSend() {
    if (recipients.length === 0) return;
    await onExport(selectedTemplate, "email");
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  }

  const templateOptions = EXPORT_TEMPLATES.filter((t) => t.id !== "custom");

  return (
    <div className="space-y-5">
      {/* Composer header */}
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-violet-100">
          <Mail size={15} className="text-violet-600" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">Email Export</p>
          <p className="text-xs text-slate-500">Send a formatted report directly to any inbox</p>
        </div>
      </div>

      {/* Recipients */}
      <div>
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">
          To
        </label>
        <div
          className={cn(
            "flex flex-wrap gap-1.5 p-2 rounded-lg border min-h-[44px] bg-white transition-colors",
            emailError ? "border-red-300" : "border-slate-200 focus-within:border-indigo-400"
          )}
        >
          {recipients.map((r) => (
            <span
              key={r}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700"
            >
              {r}
              <button onClick={() => removeRecipient(r)} className="hover:text-indigo-900">
                <X size={11} />
              </button>
            </span>
          ))}
          <input
            type="email"
            value={inputEmail}
            onChange={(e) => { setInputEmail(e.target.value); setEmailError(""); }}
            onKeyDown={handleKeyDown}
            onBlur={addRecipient}
            placeholder={recipients.length === 0 ? "Enter email and press Enter…" : "Add another…"}
            className="flex-1 min-w-[160px] text-sm outline-none bg-transparent placeholder-slate-400"
          />
        </div>
        {emailError && <p className="text-xs text-red-500 mt-1">{emailError}</p>}
      </div>

      {/* Template */}
      <div>
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">
          Report Template
        </label>
        <div className="grid grid-cols-2 gap-2">
          {templateOptions.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setSelectedTemplate(t.id);
                setSubject(`SpendSmart — ${t.name}`);
              }}
              className={cn(
                "flex items-center gap-2 p-2.5 rounded-lg border text-left transition-all text-xs",
                selectedTemplate === t.id
                  ? "border-indigo-400 bg-indigo-50 text-indigo-700 font-medium"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              )}
            >
              <span className="text-base">{t.icon}</span>
              <span className="truncate">{t.name}</span>
              {selectedTemplate === t.id && (
                <Check size={12} className="ml-auto shrink-0 text-indigo-500" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Subject */}
      <div>
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">
          Subject
        </label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-indigo-400 focus:outline-none bg-white"
        />
      </div>

      {/* Message */}
      <div>
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">
          Message
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-indigo-400 focus:outline-none bg-white resize-none"
        />
      </div>

      {/* Schedule delivery toggle */}
      <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
        <div>
          <p className="text-sm font-medium text-slate-700">Schedule delivery</p>
          <p className="text-xs text-slate-500">Send at a specific time instead of now</p>
        </div>
        <div className="flex items-center gap-3">
          {scheduleDelivery && (
            <input
              type="time"
              value={deliveryTime}
              onChange={(e) => setDeliveryTime(e.target.value)}
              className="text-sm rounded border border-slate-200 px-2 py-1 bg-white"
            />
          )}
          <button
            onClick={() => setScheduleDelivery((v) => !v)}
            className={cn(
              "w-10 h-5 rounded-full transition-colors relative",
              scheduleDelivery ? "bg-indigo-500" : "bg-slate-300"
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform",
                scheduleDelivery ? "translate-x-5" : "translate-x-0.5"
              )}
            />
          </button>
        </div>
      </div>

      {/* Send button */}
      <Button
        onClick={handleSend}
        loading={isExporting}
        disabled={recipients.length === 0 || isExporting || expenses.length === 0}
        className="w-full"
      >
        {sent ? (
          <>
            <Check size={16} />
            Email sent!
          </>
        ) : (
          <>
            <Send size={16} />
            {scheduleDelivery
              ? `Schedule for ${deliveryTime}`
              : `Send to ${recipients.length || "0"} recipient${recipients.length !== 1 ? "s" : ""}`}
          </>
        )}
      </Button>
    </div>
  );
}
