"use client";

import { useState } from "react";
import { CloudConnection, DestinationId } from "@/lib/cloudExport";
import { cn } from "@/lib/cn";
import { Check, Link2, MoreHorizontal, RefreshCw, Unlink, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { format, parseISO } from "date-fns";

interface CloudConnectionsProps {
  connections: CloudConnection[];
  onConnect: (id: DestinationId, email: string) => void;
  onDisconnect: (id: DestinationId) => void;
  onSync: (id: DestinationId) => void;
}

const DEMO_EMAILS: Record<DestinationId, string> = {
  "google-sheets": "user@gmail.com",
  dropbox: "user@dropbox.com",
  onedrive: "user@outlook.com",
  notion: "user@notion.so",
  email: "user@example.com",
  local: "",
};

const STORAGE_INFO: Record<DestinationId, { used: string; total: string } | undefined> = {
  "google-sheets": { used: "2.3 GB", total: "15 GB" },
  dropbox: { used: "4.1 GB", total: "2 TB" },
  onedrive: { used: "18 GB", total: "1 TB" },
  notion: undefined,
  email: undefined,
  local: undefined,
};

const FEATURE_TAGS: Record<DestinationId, string[]> = {
  "google-sheets": ["Real-time sync", "Formulas preserved", "Auto-update"],
  dropbox: ["Version history", "Offline access", "Team sharing"],
  onedrive: ["Office integration", "Co-authoring", "Version history"],
  notion: ["Database sync", "Rich formatting", "Linked views"],
  email: ["Schedule delivery", "PDF attachment", "Custom template"],
  local: [],
};

export function CloudConnections({
  connections,
  onConnect,
  onDisconnect,
  onSync,
}: CloudConnectionsProps) {
  const [connecting, setConnecting] = useState<DestinationId | null>(null);
  const [syncing, setSyncing] = useState<DestinationId | null>(null);
  const [justConnected, setJustConnected] = useState<DestinationId | null>(null);

  const connectedCount = connections.filter((c) => c.connected).length;

  async function handleConnect(id: DestinationId) {
    setConnecting(id);
    await new Promise((r) => setTimeout(r, 1500));
    onConnect(id, DEMO_EMAILS[id]);
    setConnecting(null);
    setJustConnected(id);
    setTimeout(() => setJustConnected(null), 2000);
  }

  async function handleSync(id: DestinationId) {
    setSyncing(id);
    await new Promise((r) => setTimeout(r, 1000));
    onSync(id);
    setSyncing(null);
  }

  return (
    <div className="space-y-5">
      {/* Status bar */}
      <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-100">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100">
          <Zap size={16} className="text-indigo-600" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-indigo-800">
            {connectedCount} of {connections.length} services connected
          </p>
          <p className="text-xs text-indigo-600">
            {connectedCount === 0
              ? "Connect a service to enable cloud exports and sync"
              : "Your data syncs automatically after each export"}
          </p>
        </div>
        {connectedCount > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-medium text-emerald-700">Live</span>
          </div>
        )}
      </div>

      {/* Connection cards */}
      <div className="space-y-3">
        {connections.map((conn) => (
          <ServiceCard
            key={conn.id}
            connection={conn}
            isConnecting={connecting === conn.id}
            isSyncing={syncing === conn.id}
            justConnected={justConnected === conn.id}
            features={FEATURE_TAGS[conn.id]}
            storageInfo={STORAGE_INFO[conn.id]}
            onConnect={() => handleConnect(conn.id)}
            onDisconnect={() => onDisconnect(conn.id)}
            onSync={() => handleSync(conn.id)}
          />
        ))}
      </div>

      <p className="text-xs text-slate-400 text-center">
        Connections are simulated for demo purposes.
        In production, OAuth flows would authenticate each service.
      </p>
    </div>
  );
}

function ServiceCard({
  connection,
  isConnecting,
  isSyncing,
  justConnected,
  features,
  storageInfo,
  onConnect,
  onDisconnect,
  onSync,
}: {
  connection: CloudConnection;
  isConnecting: boolean;
  isSyncing: boolean;
  justConnected: boolean;
  features: string[];
  storageInfo?: { used: string; total: string };
  onConnect: () => void;
  onDisconnect: () => void;
  onSync: () => void;
}) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div
      className={cn(
        "p-4 rounded-xl border transition-all duration-200",
        connection.connected
          ? "border-emerald-200 bg-emerald-50/40"
          : "border-slate-200 bg-white hover:border-slate-300"
      )}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl mt-0.5 shrink-0">{connection.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-slate-800">{connection.name}</span>
            {connection.connected && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Connected
              </span>
            )}
            {justConnected && (
              <span className="text-xs text-emerald-600 font-medium animate-pulse">
                Just connected!
              </span>
            )}
          </div>

          {connection.connected && connection.accountEmail && (
            <p className="text-xs text-slate-500 mt-0.5">{connection.accountEmail}</p>
          )}

          {/* Feature tags */}
          {features.length > 0 && !connection.connected && (
            <div className="flex flex-wrap gap-1 mt-2">
              {features.map((f) => (
                <span
                  key={f}
                  className="text-xs px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded"
                >
                  {f}
                </span>
              ))}
            </div>
          )}

          {/* Storage bar */}
          {connection.connected && storageInfo && (
            <div className="mt-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-500">Storage</span>
                <span className="text-xs text-slate-500">
                  {storageInfo.used} / {storageInfo.total}
                </span>
              </div>
              <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-400 rounded-full"
                  style={{ width: "18%" }}
                />
              </div>
            </div>
          )}

          {/* Last sync */}
          {connection.connected && connection.lastSync && (
            <p className="text-xs text-slate-400 mt-2">
              {isSyncing
                ? "Syncing…"
                : `Last synced ${format(parseISO(connection.lastSync), "MMM d 'at' h:mm a")}`}
            </p>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1 shrink-0">
          {connection.connected ? (
            <>
              <button
                onClick={onSync}
                disabled={isSyncing}
                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors disabled:opacity-40"
                title="Sync now"
              >
                <RefreshCw size={14} className={cn(isSyncing && "animate-spin")} />
              </button>
              <div className="relative">
                <button
                  onClick={() => setShowMenu((v) => !v)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <MoreHorizontal size={14} />
                </button>
                {showMenu && (
                  <div className="absolute right-0 top-8 z-10 bg-white rounded-lg shadow-lg border border-slate-200 py-1 min-w-[140px]">
                    <button
                      onClick={() => { onDisconnect(); setShowMenu(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <Unlink size={14} />
                      Disconnect
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              onClick={onConnect}
              loading={isConnecting}
              className="text-xs"
            >
              {isConnecting ? (
                "Connecting…"
              ) : (
                <>
                  <Link2 size={13} />
                  Connect
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
