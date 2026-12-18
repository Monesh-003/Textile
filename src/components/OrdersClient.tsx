"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { formatINR, formatDate } from "@/lib/utils";
import { Plus, Search, X, AlertCircle, CheckCircle2 } from "lucide-react";

interface OrderRow {
  id: string;
  orderNumber: string;
  orderType: string;
  status: string;
  totalAmount: number;
  orderDate: string;
  dueDate: string;
  customer: { shopName: string; city: string };
  items: {
    id: string;
    quantity: number;
    productVariant: { sku: string; size: string; colour: string; product: { name: string } };
  }[];
  productionJobs: { jobNumber: string; currentStage: string }[];
}

export function OrdersClient({
  orders,
  customers,
  variants,
}: {
  orders: OrderRow[];
  customers: { id: string; shopName: string; city: string }[];
  variants: { id: string; sku: string; size: string; colour: string; product: { name: string; basePrice: number } }[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);

  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [orderType, setOrderType] = useState<"BULK" | "DIRECT">("BULK");
  const [productVariantId, setProductVariantId] = useState(variants[0]?.id ?? "");
  const [quantity, setQuantity] = useState(100);
  const [dueDate, setDueDate] = useState("2026-12-30");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const filtered = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customer.shopName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          orderType,
          productVariantId,
          quantity: Number(quantity),
          dueDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, msg: data.error ?? "Failed to create order" });
      } else {
        const shortageNote =
          data.shortages?.length > 0
            ? ` (Material shortage flagged: ${data.shortages.join(", ")})`
            : "";
        setFeedback({
          ok: true,
          msg: `Order ${data.order.orderNumber} created & queued in Cutting!${shortageNote}`,
        });
        setModalOpen(false);
        router.refresh();
      }
    } catch {
      setFeedback({ ok: false, msg: "Network error creating order" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#C2593F]">
            Core Business
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0F172A]">
            Bulk &amp; Direct Orders
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#C2593F] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#AA4931]"
        >
          <Plus className="h-4 w-4" />
          New Shirt Order
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E7E2DA] bg-white p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order number or retail shop..."
            className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] py-2 pl-9 pr-3 text-sm focus:border-[#C2593F] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-slate-700 focus:border-[#C2593F] focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="CONFIRMED">CONFIRMED</option>
          <option value="IN_PRODUCTION">IN_PRODUCTION</option>
          <option value="DISPATCHED">DISPATCHED</option>
        </select>
      </div>

      {/* Mobile Card View (< sm) */}
      <div className="space-y-3 sm:hidden">
        {filtered.map((ord) => {
          const qty = ord.items.reduce((s, i) => s + i.quantity, 0);
          const job = ord.productionJobs[0];
          return (
            <div
              key={ord.id}
              className="rounded-2xl border border-[#E7E2DA] bg-white p-4 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#0F172A]">
                  {ord.orderNumber}
                </span>
                <span className="rounded-full bg-[#C2593F]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#C2593F]">
                  {job ? `${job.currentStage}` : ord.status}
                </span>
              </div>
              <p className="mt-2 text-sm font-bold text-slate-900">
                {ord.customer.shopName}
              </p>
              <p className="text-xs text-slate-500">
                {ord.customer.city} • {qty} pcs ({ord.orderType})
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-[#E7E2DA] pt-2.5 text-xs">
                <span className="text-slate-500">
                  Due {formatDate(ord.dueDate)}
                </span>
                <span className="font-mono font-bold text-[#0F172A]">
                  {formatINR(ord.totalAmount)}
                </span>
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
                <th className="px-5 py-3.5 font-semibold">Order #</th>
                <th className="px-5 py-3.5 font-semibold">Retail Shop</th>
                <th className="px-5 py-3.5 font-semibold">Type</th>
                <th className="px-5 py-3.5 font-semibold">Shirts</th>
                <th className="px-5 py-3.5 font-semibold">Production Stage</th>
                <th className="px-5 py-3.5 font-semibold">Due Date</th>
                <th className="px-5 py-3.5 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E2DA]/60">
              {filtered.map((ord) => {
                const qty = ord.items.reduce((s, i) => s + i.quantity, 0);
                const job = ord.productionJobs[0];
                return (
                  <tr key={ord.id} className="hover:bg-[#FAF8F5]/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#0F172A]">
                      {ord.orderNumber}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-bold text-slate-900">
                        {ord.customer.shopName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {ord.customer.city}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                        {ord.orderType}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-800">
                      {qty} pcs
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C2593F]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#C2593F]">
                        {job ? `${job.jobNumber} • ${job.currentStage}` : ord.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {formatDate(ord.dueDate)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs font-bold text-[#0F172A]">
                      {formatINR(ord.totalAmount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Order Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#0F172A]">
                Create Order &amp; Auto-Reserve BOM
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Retail Shop Customer
                </label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-2.5 text-sm"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.shopName} ({c.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Order Type
                  </label>
                  <select
                    value={orderType}
                    onChange={(e) =>
                      setOrderType(e.target.value as "BULK" | "DIRECT")
                    }
                    className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-2.5 text-sm"
                  >
                    <option value="BULK">BULK</option>
                    <option value="DIRECT">DIRECT</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Quantity (Shirts)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Shirt Design &amp; Variant
                </label>
                <select
                  value={productVariantId}
                  onChange={(e) => setProductVariantId(e.target.value)}
                  className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-2.5 text-sm"
                >
                  {variants.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.product.name} — {v.colour} ({v.size}) [₹{v.product.basePrice}]
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Target Delivery Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-2.5 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#E7E2DA] px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#0F172A] px-5 py-2 text-xs font-bold text-white hover:bg-[#1E293B] disabled:opacity-60"
                >
                  {submitting ? "Creating..." : "Create & Start Cutting"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
