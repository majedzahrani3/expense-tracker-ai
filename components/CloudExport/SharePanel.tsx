"use client";

import { useState } from "react";
import { ShareLink, TemplateId, EXPORT_TEMPLATES } from "@/lib/cloudExport";
import { cn } from "@/lib/cn";
import { Check, Clock, Copy, Eye, Link2, Lock, QrCode, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { format, parseISO, isPast } from "date-fns";

interface SharePanelProps {
  shareLinks: ShareLink[];
  onCreateLink: (templateId: TemplateId) => ShareLink;
  onRevokeLink: (id: string) => void;
}

// Deterministic QR-code-like grid from a short code
function QRCodeMock({ code }: { code: string }) {
  const seed = code.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const size = 11;
  const cells: boolean[] = [];
  for (let i = 0; i < size * size; i++) {
    const val = ((seed * (i + 1) * 2654435761) >>> 0) % 3;
    cells.push(val > 0);
  }
  // Force finder patterns (top-left, top-right, bottom-left corners)
  const forced = new Set([0,1,2,3,4,5,6,11,22,33,44,55,66]);
  return (
    <div
      className="p-2 bg-white rounded-lg shadow-sm border border-slate-200 inline-block"
      title={`QR for ${code}`}
    >
      <div
        style={{ display: "grid", gridTemplateColumns: `repeat(${size}, 1fr)`, gap: "1px", width: 88, height: 88 }}
      >
        {cells.map((filled, i) => (
          <div
            key={i}
            style={{
              backgroundColor: forced.has(i) || filled ? "#1e293b" : "#f8fafc",
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function SharePanel({ shareLinks, onCreateLink, onRevokeLink }: SharePanelProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>("monthly-summary");
  const [expiryDays, setExpiryDays] = useState<7 | 30 | 0>(7);
  const [passwordProtect, setPasswordProtect] = useState(false);
  const [newLink, setNewLink] = useState<ShareLink | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showQR, setShowQR] = useState<string | null>(null);

  function handleCreate() {
    const link = onCreateLink(selectedTemplate);
    setNewLink(link);
  }

  function handleCopy(link: ShareLink) {
    navigator.clipboard.writeText(link.url).catch(() => {});
    setCopiedId(link.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  const activeLinks = shareLinks.filter(
    (l) => !l.expiresAt || !isPast(parseISO(l.expiresAt))
  );

  return (
    <div className="space-y-5">
      {/* Create new link */}
      <div className="p-4 rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/30 space-y-4">
        <div className="flex items-center gap-2">
          <Link2 size={16} className="text-indigo-500" />
          <p className="text-sm font-semibold text-indigo-700">Create shareable link</p>
        </div>

        {/* Template picker */}
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1.5">Template</label>
          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value as TemplateId)}
            className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-indigo-400"
          >
            {EXPORT_TEMPLATES.filter((t) => t.id !== "custom").map((t) => (
              <option key={t.id} value={t.id}>
                {t.icon} {t.name}
              </option>
            ))}
          </select>
        </div>

        {/* Options row */}
        <div className="flex items-center gap-3 flex-wrap">
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1.5">Expires in</label>
            <div className="flex gap-1">
              {([7, 30, 0] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setExpiryDays(d)}
                  className={cn(
                    "px-2.5 py-1 rounded text-xs font-medium transition-colors",
                    expiryDays === d
                      ? "bg-indigo-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-300"
                  )}
                >
                  {d === 0 ? "Never" : `${d}d`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4">
            <button
              onClick={() => setPasswordProtect((v) => !v)}
              className={cn(
                "w-9 h-5 rounded-full transition-colors relative",
                passwordProtect ? "bg-indigo-500" : "bg-slate-300"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform",
                  passwordProtect ? "translate-x-4" : "translate-x-0.5"
                )}
              />
            </button>
            <label className="text-xs text-slate-600 flex items-center gap-1">
              <Lock size={11} />
              Password protect
            </label>
          </div>
        </div>

        <Button onClick={handleCreate} size="sm" className="w-full">
          <Link2 size={14} />
          Generate link
        </Button>
      </div>

      {/* Newly created link */}
      {newLink && (
        <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 space-y-3 animate-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center gap-2 mb-1">
            <Check size={14} className="text-emerald-600" />
            <p className="text-sm font-semibold text-emerald-700">Link created!</p>
          </div>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-xs bg-white border border-emerald-200 rounded-lg px-2.5 py-2 text-slate-700 truncate">
              {newLink.url}
            </code>
            <button
              onClick={() => handleCopy(newLink)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 transition-colors shrink-0"
            >
              {copiedId === newLink.id ? <Check size={13} /> : <Copy size={13} />}
              {copiedId === newLink.id ? "Copied!" : "Copy"}
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {showQR === newLink.id ? (
                <div className="flex flex-col items-center gap-1">
                  <QRCodeMock code={newLink.shortCode} />
                  <button
                    onClick={() => setShowQR(null)}
                    className="text-xs text-slate-500 hover:text-slate-700"
                  >
                    Hide QR
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowQR(newLink.id)}
                  className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  <QrCode size={13} />
                  Show QR code
                </button>
              )}
            </div>
            {newLink.expiresAt && (
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Clock size={11} />
                Expires {format(parseISO(newLink.expiresAt), "MMM d, yyyy")}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Existing links */}
      {shareLinks.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Active links ({activeLinks.length})
          </h4>
          <div className="space-y-2">
            {shareLinks.map((link) => {
              const expired = link.expiresAt && isPast(parseISO(link.expiresAt));
              const template = EXPORT_TEMPLATES.find((t) => t.id === link.templateId);
              return (
                <div
                  key={link.id}
                  className={cn(
                    "p-3 rounded-lg border flex items-start gap-3",
                    expired
                      ? "border-slate-200 bg-slate-50 opacity-60"
                      : "border-slate-200 bg-white"
                  )}
                >
                  <span className="text-lg mt-0.5">{template?.icon ?? "📄"}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-700 truncate">
                        {template?.name ?? link.templateId}
                      </span>
                      {expired && (
                        <span className="text-xs text-red-500 bg-red-50 px-1.5 py-0.5 rounded font-medium">
                          Expired
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 truncate font-mono mt-0.5">
                      {link.url}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Eye size={11} /> {link.viewCount} views
                      </span>
                      {link.expiresAt && (
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock size={11} />
                          {expired
                            ? "Expired"
                            : `Expires ${format(parseISO(link.expiresAt), "MMM d")}`}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {!expired && (
                      <>
                        <button
                          onClick={() => setShowQR(showQR === link.id ? null : link.id)}
                          className="p-1.5 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                          title="Show QR code"
                        >
                          <QrCode size={14} />
                        </button>
                        <button
                          onClick={() => handleCopy(link)}
                          className="p-1.5 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          title="Copy link"
                        >
                          {copiedId === link.id ? (
                            <Check size={14} className="text-emerald-500" />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => onRevokeLink(link.id)}
                      className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Revoke link"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
            {showQR && shareLinks.find((l) => l.id === showQR) && (
              <div className="flex justify-center p-3 bg-slate-50 rounded-xl border border-slate-200">
                <QRCodeMock code={shareLinks.find((l) => l.id === showQR)!.shortCode} />
              </div>
            )}
          </div>
        </div>
      )}

      {shareLinks.length === 0 && !newLink && (
        <p className="text-center text-sm text-slate-400 py-4">
          No links yet. Create one above to share your expense data with anyone.
        </p>
      )}
    </div>
  );
}
