"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { formatINR, formatDate } from "@/lib/utils";
import { IndianRupee, CheckCircle2, X } from "lucide-react";

interface InvoiceRow {
  id: string;
  invoiceNumber: string;
  totalAmount: number;
  paidAmount: number;
  status: string;
  issuedDate: string;
  dueDate: string;
  customer: { shopName: string; city: string };
  order: { orderNumber: string };
}

export function BillingClient({ invoices }: { invoices: InvoiceRow[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<InvoiceRow | null>(null);
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<"UPI" | "NEFT" | "CASH" | "CHEQUE">("NEFT");
  const [reference, setReference] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  function openPayModal(inv: InvoiceRow) {
    setSelected(inv);
    setAmount(Math.max(0, inv.totalAmount - inv.paidAmount));
    setReference("");
    setMsg(null);
  }

  async function submitPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch("/api/billing/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: selected.id,
          amount: Number(amount),
          method,
          reference,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMsg(
          `Payment recorded on ${selected.invoiceNumber} — Status: ${data.status}`
        );
        setSelected(null);
        router.refresh();
      } else {
        setMsg(data.error ?? "Failed to record payment");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#C2593F]">
          Accounts &amp; Receivables
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#0F172A]">
          Billing, Invoices &amp; Customer Payments
        </h1>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{msg}</span>
        </div>
      )}

      {/* Mobile Card View (< sm) */}
      <div className="space-y-3 sm:hidden">
        {invoices.map((inv) => {
          const balance = inv.totalAmount - inv.paidAmount;
          return (
            <div
              key={inv.id}
              className="rounded-2xl border border-[#E7E2DA] bg-white p-4 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#0F172A]">
                  {inv.invoiceNumber}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    inv.status === "PAID"
                      ? "bg-emerald-100 text-emerald-700"
                      : inv.status === "PARTIAL"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-rose-100 text-rose-700"
                  }`}
                >
                  {inv.status}
                </span>
              </div>
              <p className="mt-2 text-sm font-bold text-slate-900">
                {inv.customer.shopName}
              </p>
              <p className="text-xs text-slate-500">
                {inv.order.orderNumber} • Due {formatDate(inv.dueDate)}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-[#E7E2DA] pt-3">
                <div className="text-xs">
                  <span className="text-slate-500">Total: </span>
                  <span className="font-mono font-bold text-[#0F172A]">
                    {formatINR(inv.totalAmount)}
                  </span>
                </div>
                {balance > 0 ? (
                  <button
                    type="button"
                    onClick={() => openPayModal(inv)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <IndianRupee className="h-3 w-3" />
                    Record Pay
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-emerald-600">
                    Settled
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop/Tablet Table (>= sm) */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#E7E2DA] bg-white shadow-xs sm:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E7E2DA] bg-[#FAF8F5] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Invoice #</th>
                <th className="px-5 py-3.5 font-semibold">Retail Shop</th>
                <th className="px-5 py-3.5 font-semibold">Order</th>
                <th className="px-5 py-3.5 font-semibold">Due Date</th>
                <th className="px-5 py-3.5 text-right font-semibold">Total</th>
                <th className="px-5 py-3.5 text-right font-semibold">Paid</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E2DA]/60">
              {invoices.map((inv) => {
                const balance = inv.totalAmount - inv.paidAmount;
                return (
                  <tr key={inv.id} className="hover:bg-[#FAF8F5]">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#0F172A]">
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-bold text-slate-900">
                        {inv.customer.shopName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {inv.customer.city}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                      {inv.order.orderNumber}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {formatDate(inv.dueDate)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs font-bold text-[#0F172A]">
                      {formatINR(inv.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs text-emerald-700">
                      {formatINR(inv.paidAmount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          inv.status === "PAID"
                            ? "bg-emerald-100 text-emerald-700"
                            : inv.status === "PARTIAL"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {balance > 0 ? (
                        <button
                          type="button"
                          onClick={() => openPayModal(inv)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#C2593F]"
                        >
                          <IndianRupee className="h-3 w-3" />
                          Record Pay
                        </button>
                      ) : (
                        <span className="text-xs font-semibold text-emerald-600">
                          Settled
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#0F172A]">
                Record Payment • {selected.invoiceNumber}
              </h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={submitPayment} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Amount (INR)
                </label>
                <input
                  type="number"
                  min={1}
                  max={selected.totalAmount - selected.paidAmount}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-2.5 text-sm font-mono"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Payment Method
                </label>
                <select
                  value={method}
                  onChange={(e) =>
                    setMethod(
                      e.target.value as "UPI" | "NEFT" | "CASH" | "CHEQUE"
                    )
                  }
                  className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-2.5 text-sm"
                >
                  <option value="NEFT">NEFT / RTGS</option>
                  <option value="UPI">UPI</option>
                  <option value="CASH">CASH</option>
                  <option value="CHEQUE">CHEQUE</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Reference / UTR Number
                </label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="e.g. UTR-8829104"
                  className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-2.5 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-xl border border-[#E7E2DA] px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#C2593F] px-5 py-2 text-xs font-bold text-white hover:bg-[#A94A32] disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Confirm Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
