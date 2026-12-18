import React from "react";
import Link from "next/link";
import { PortalLayout } from "@/components/PortalLayout";
import { DashboardCharts } from "@/components/DashboardCharts";
import { prisma } from "@/lib/prisma";
import { formatINR, formatDate } from "@/lib/utils";
import {
  ShoppingBag,
  Scissors,
  AlertTriangle,
  IndianRupee,
  ArrowUpRight,
  Users,
  Shirt,
} from "lucide-react";

export default async function DashboardPage() {
  const [
    orders,
    productionJobs,
    materials,
    finishedStockAgg,
    customers,
    employeesCount,
  ] = await Promise.all([
    prisma.order.findMany({
      include: { customer: true },
      orderBy: { orderDate: "desc" },
      take: 5,
    }),
    prisma.productionJob.findMany({
      where: { status: "ACTIVE" },
      include: { order: { include: { customer: true } } },
    }),
    prisma.material.findMany(),
    prisma.finishedStock.aggregate({ _sum: { quantity: true } }),
    prisma.customer.findMany(),
    prisma.employee.count(),
  ]);

  const lowStockMaterials = materials.filter(
    (m) => m.currentStock <= m.reorderLevel
  );
  const totalPendingReceivables = customers.reduce(
    (acc, c) => acc + c.pendingBalance,
    0
  );
  const totalActiveShirts = productionJobs.reduce(
    (acc, j) => acc + j.targetQty,
    0
  );

  const stageCounts = [
    "CUTTING",
    "STITCHING",
    "IRONING",
    "QC",
    "PACKING",
    "DISPATCH",
  ].map((stage) => ({
    stage,
    count: productionJobs.filter((j) => j.currentStage === stage).length,
  }));

  return (
    <PortalLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C2593F]">
              Shri Palani Murugan Garments • Pallipalayam
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.02em] text-[#0F172A] sm:text-3xl">
              Executive Operations Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/orders"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white transition duration-200 hover:bg-[#1E293B] active:scale-[0.98]"
            >
              Manage Orders
              <ArrowUpRight className="h-3.5 w-3.5 text-amber-400" />
            </Link>
            <Link
              href="/production"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(15,23,42,0.1)] bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] transition duration-200 hover:bg-[#F3EFE8] active:scale-[0.98]"
            >
              Production Floor
            </Link>
          </div>
        </div>

        {/* KPI Grid: Weight + Color + Tabular-Nums Hierarchy */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-[rgba(15,23,42,0.08)] bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Active Production
              </span>
              <Scissors className="h-4 w-4 text-[#C2593F]" />
            </div>
            <p className="mt-2.5 font-mono text-[28px] font-bold leading-none tracking-tight text-[#0F172A] tabular-nums">
              {totalActiveShirts}
              <span className="ml-1.5 font-sans text-xs font-medium text-slate-400">
                shirts
              </span>
            </p>
            <p className="mt-2 text-xs font-medium text-emerald-700">
              {productionJobs.length} live factory batches
            </p>
          </div>

          <div className="rounded-2xl border border-[rgba(15,23,42,0.08)] bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Finished Shirt Stock
              </span>
              <Shirt className="h-4 w-4 text-[#0F172A]" />
            </div>
            <p className="mt-2.5 font-mono text-[28px] font-bold leading-none tracking-tight text-[#0F172A] tabular-nums">
              {finishedStockAgg._sum.quantity ?? 0}
              <span className="ml-1.5 font-sans text-xs font-medium text-slate-400">
                ready pcs
              </span>
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Packed &amp; ready for retail dispatch
            </p>
          </div>

          <div className="rounded-2xl border border-[rgba(15,23,42,0.08)] bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Pending Receivables
              </span>
              <IndianRupee className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2.5 font-mono text-[28px] font-bold leading-none tracking-tight text-[#0F172A] tabular-nums">
              {formatINR(totalPendingReceivables)}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Across {customers.filter((c) => c.pendingBalance > 0).length} retail
              shops
            </p>
          </div>

          <div className="rounded-2xl border border-[rgba(15,23,42,0.08)] bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Low Stock Alerts
              </span>
              <AlertTriangle className="h-4 w-4 text-rose-600" />
            </div>
            <p className="mt-2.5 font-mono text-[28px] font-bold leading-none tracking-tight text-[#0F172A] tabular-nums">
              {lowStockMaterials.length}
              <span className="ml-1.5 font-sans text-xs font-medium text-slate-400">
                materials
              </span>
            </p>
            <p className="mt-2 text-xs text-slate-500">
              {employeesCount} active factory employees
            </p>
          </div>
        </div>

        {/* 6-Stage Pipeline Strip */}
        <div className="rounded-2xl border border-[#E7E2DA] bg-[#0F172A] p-5 text-white shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold tracking-wide text-white">
                Live 6-Stage Production Pipeline
              </h2>
              <p className="text-xs text-slate-400">
                Cutting → Stitching → Ironing → QC → Packing → Dispatch
              </p>
            </div>
            <Link
              href="/production"
              className="text-xs font-semibold text-amber-400 hover:underline"
            >
              Open Floor Board →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {stageCounts.map((s, idx) => (
              <div
                key={s.stage}
                className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-amber-400">
                    0{idx + 1}
                  </span>
                  <span className="rounded-full bg-[#C2593F]/20 px-2 py-0.5 font-mono text-xs font-bold text-[#E07A5F]">
                    {s.count}
                  </span>
                </div>
                <p className="mt-2 text-xs font-bold tracking-wide text-white">
                  {s.stage}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Charts */}
        <DashboardCharts />

        {/* Bottom Tables: Recent Orders + Low Stock */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-xs lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-[#C2593F]" />
                <h3 className="text-base font-bold text-[#0F172A]">
                  Recent Bulk &amp; Direct Orders
                </h3>
              </div>
              <Link
                href="/orders"
                className="text-xs font-semibold text-[#C2593F] hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E7E2DA] text-xs uppercase text-slate-500">
                    <th className="pb-2.5 font-semibold">Order</th>
                    <th className="pb-2.5 font-semibold">Retail Shop</th>
                    <th className="pb-2.5 font-semibold">Due</th>
                    <th className="pb-2.5 font-semibold">Status</th>
                    <th className="pb-2.5 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E2DA]/60">
                  {orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-[#FAF8F5]">
                      <td className="py-3 font-mono text-xs font-bold text-[#0F172A]">
                        {ord.orderNumber}
                      </td>
                      <td className="py-3 text-xs font-medium text-slate-700">
                        {ord.customer.shopName}
                      </td>
                      <td className="py-3 text-xs text-slate-500">
                        {formatDate(ord.dueDate)}
                      </td>
                      <td className="py-3">
                        <span className="rounded-full bg-[#0F172A]/5 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F172A]">
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-3 text-right font-mono text-xs font-bold text-[#0F172A]">
                        {formatINR(ord.totalAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-xs lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#C2593F]" />
                <h3 className="text-base font-bold text-[#0F172A]">
                  Raw Material Reorder Watch
                </h3>
              </div>
              <Link
                href="/inventory"
                className="text-xs font-semibold text-[#C2593F] hover:underline"
              >
                Inventory
              </Link>
            </div>
            <div className="space-y-3">
              {lowStockMaterials.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  All raw materials are above reorder levels.
                </p>
              ) : (
                lowStockMaterials.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50/70 p-3.5"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {m.name}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {m.code} • Reorder at {m.reorderLevel} {m.unit}
                      </p>
                    </div>
                    <span className="rounded-lg bg-rose-600 px-2.5 py-1 font-mono text-xs font-bold text-white">
                      {m.currentStock} {m.unit}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
