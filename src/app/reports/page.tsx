import React from "react";
import { PortalLayout } from "@/components/PortalLayout";
import { ReportsCharts } from "@/components/ReportsCharts";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/utils";
import { TrendingUp, Sparkles } from "lucide-react";

export default async function ReportsPage() {
  const [products, ordersCount, invoices] = await Promise.all([
    prisma.product.findMany({ include: { variants: true } }),
    prisma.order.count(),
    prisma.invoice.findMany(),
  ]);

  const totalBilled = invoices.reduce((s, i) => s + i.totalAmount, 0);
  const totalCollected = invoices.reduce((s, i) => s + i.paidAmount, 0);

  // 3-month moving average forecast (Oct: 690, Nov: 620, Dec: 740 -> avg 683)
  const movingAvg = Math.round((690 + 620 + 740) / 3);

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#C2593F]">
            Insight &amp; Forecasting
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0F172A]">
            Analytics, Demand Forecast &amp; P&amp;L Summary
          </h1>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E7E2DA] bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold text-slate-500">
              Total Billed (Active Invoices)
            </p>
            <p className="mt-2 font-mono text-2xl font-extrabold text-[#0F172A]">
              {formatINR(totalBilled)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Across {ordersCount} wholesale &amp; direct orders
            </p>
          </div>
          <div className="rounded-2xl border border-[#E7E2DA] bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold text-slate-500">
              Collected Revenue
            </p>
            <p className="mt-2 font-mono text-2xl font-extrabold text-emerald-700">
              {formatINR(totalCollected)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {totalBilled > 0
                ? `${Math.round((totalCollected / totalBilled) * 100)}% collection rate`
                : "0%"}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E7E2DA] bg-[#0F172A] p-5 text-white shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
              <Sparkles className="h-3.5 w-3.5" />
              3-Month Moving Avg Forecast
            </div>
            <p className="mt-2 font-mono text-2xl font-extrabold">
              {movingAvg} shirts
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Suggested Jan 2027 production target
            </p>
          </div>
        </div>

        <ReportsCharts />

        <div className="rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#C2593F]" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Design Margin Breakdown
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E7E2DA] text-xs uppercase text-slate-500">
                <tr>
                  <th className="pb-2.5 font-semibold">Code</th>
                  <th className="pb-2.5 font-semibold">Shirt Design</th>
                  <th className="pb-2.5 font-semibold">Variants</th>
                  <th className="pb-2.5 text-right font-semibold">Cost</th>
                  <th className="pb-2.5 text-right font-semibold">Selling</th>
                  <th className="pb-2.5 text-right font-semibold">Net Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E2DA]/60">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 font-mono text-xs font-bold text-[#C2593F]">
                      {p.code}
                    </td>
                    <td className="py-3 text-xs font-bold text-[#0F172A]">
                      {p.name}
                    </td>
                    <td className="py-3 text-xs text-slate-500">
                      {p.variants.length} SKUs
                    </td>
                    <td className="py-3 text-right font-mono text-xs text-slate-600">
                      {formatINR(p.costPrice)}
                    </td>
                    <td className="py-3 text-right font-mono text-xs font-semibold text-[#0F172A]">
                      {formatINR(p.basePrice)}
                    </td>
                    <td className="py-3 text-right font-mono text-xs font-bold text-emerald-700">
                      +{formatINR(p.basePrice - p.costPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
