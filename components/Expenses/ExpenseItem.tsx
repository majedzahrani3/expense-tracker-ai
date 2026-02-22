"use client";

import { useState } from "react";
import { Expense } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { CATEGORY_BG_COLORS, CATEGORY_ICONS } from "@/lib/constants";
import { Pencil, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ExpenseForm } from "./ExpenseForm";
import { Button } from "@/components/ui/Button";

interface ExpenseItemProps {
  expense: Expense;
  onUpdate: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export function ExpenseItem({ expense, onUpdate, onDelete }: ExpenseItemProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  function handleUpdate(data: Omit<Expense, "id" | "createdAt">) {
    onUpdate({ ...expense, ...data });
    setEditOpen(false);
  }

  return (
    <>
      <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all group">
        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-xl flex-shrink-0">
          {CATEGORY_ICONS[expense.category]}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-800 truncate">{expense.description}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_BG_COLORS[expense.category]}`}>
              {expense.category}
            </span>
            <span className="text-xs text-slate-400">{formatDate(expense.date)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <p className="text-base font-semibold text-slate-800">
            {formatCurrency(expense.amount)}
          </p>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => setEditOpen(true)}
              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              title="Edit"
            >
              <Pencil size={15} />
            </button>
            <button
              onClick={() => setDeleteOpen(true)}
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Expense">
        <ExpenseForm
          initial={expense}
          onSubmit={handleUpdate}
          onCancel={() => setEditOpen(false)}
        />
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete Expense">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-slate-800">"{expense.description}"</span>?
            This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setDeleteOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                onDelete(expense.id);
                setDeleteOpen(false);
              }}
              className="flex-1"
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
