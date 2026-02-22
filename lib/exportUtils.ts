import { format, parseISO } from "date-fns";
import { Expense } from "./types";

export type ExportFormat = "csv" | "json" | "pdf";

function displayDate(dateString: string): string {
  try {
    return format(parseISO(dateString), "MMM dd, yyyy");
  } catch {
    return dateString;
  }
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportAsCSV(expenses: Expense[], filename: string): void {
  const headers = ["Date", "Category", "Description", "Amount"];
  const rows = expenses.map((e) => [
    displayDate(e.date),
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
    e.amount.toFixed(2),
  ]);
  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  triggerDownload(new Blob([csv], { type: "text/csv;charset=utf-8;" }), `${filename}.csv`);
}

export function exportAsJSON(expenses: Expense[], filename: string): void {
  const payload = {
    exported_at: new Date().toISOString(),
    record_count: expenses.length,
    total_amount: parseFloat(expenses.reduce((s, e) => s + e.amount, 0).toFixed(2)),
    expenses: expenses.map((e) => ({
      id: e.id,
      date: e.date,
      category: e.category,
      description: e.description,
      amount: e.amount,
    })),
  };
  triggerDownload(
    new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8;" }),
    `${filename}.json`
  );
}

export function exportAsPDF(expenses: Expense[], filename: string): void {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const generatedAt = format(new Date(), "MMMM d, yyyy 'at' h:mm a");

  const rows = expenses
    .map(
      (e) => `
      <tr>
        <td>${displayDate(e.date)}</td>
        <td><span class="badge">${e.category}</span></td>
        <td class="desc">${e.description.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</td>
        <td class="amount">$${e.amount.toFixed(2)}</td>
      </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${filename}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, sans-serif; color: #1e293b; padding: 48px; font-size: 14px; line-height: 1.5; }
    .header { margin-bottom: 32px; padding-bottom: 24px; border-bottom: 2px solid #e2e8f0; display: flex; justify-content: space-between; align-items: flex-end; }
    .header-left h1 { font-size: 22px; font-weight: 700; color: #4f46e5; }
    .header-left .meta { color: #64748b; font-size: 13px; margin-top: 4px; }
    .header-right { text-align: right; }
    .header-right .total-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #94a3b8; }
    .header-right .total-amount { font-size: 24px; font-weight: 700; color: #4f46e5; }
    table { width: 100%; border-collapse: collapse; }
    thead th { background: #f8fafc; padding: 10px 14px; text-align: left; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; border-bottom: 2px solid #e2e8f0; }
    thead th.right { text-align: right; }
    tbody td { padding: 10px 14px; border-bottom: 1px solid #f1f5f9; color: #334155; vertical-align: middle; }
    tbody tr:last-child td { border-bottom: none; }
    tbody tr:nth-child(even) td { background: #fafafa; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; background: #ede9fe; color: #6d28d9; font-size: 11px; font-weight: 600; }
    .desc { color: #475569; }
    .amount { text-align: right; font-weight: 600; font-variant-numeric: tabular-nums; }
    .footer { margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; color: #94a3b8; font-size: 12px; }
    @media print { body { padding: 24px; } @page { margin: 1.5cm; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="header-left">
      <h1>Expense Report</h1>
      <div class="meta">Generated ${generatedAt} &nbsp;·&nbsp; ${expenses.length} records</div>
    </div>
    <div class="header-right">
      <div class="total-label">Total</div>
      <div class="total-amount">$${total.toFixed(2)}</div>
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Category</th>
        <th>Description</th>
        <th class="right">Amount</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="footer">
    <span>SpendSmart Expense Tracker</span>
    <span>Confidential</span>
  </div>
  <script>setTimeout(() => window.print(), 400);</script>
</body>
</html>`;

  const win = window.open("", "_blank");
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}
