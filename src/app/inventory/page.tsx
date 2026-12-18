import React from "react";
import { PortalLayout } from "@/components/PortalLayout";
import { prisma } from "@/lib/prisma";
import { formatINR, formatDate } from "@/lib/utils";
import { AlertTriangle, Boxes, Shirt, History } from "lucide-react";

export default async function InventoryPage() {
  const [materials, finishedStock, ledger] = await Promise.all([
    prisma.material.findMany({ orderBy: { code: "asc" } }),
    prisma.finishedStock.findMany({
      include: { productVariant: { include: { product: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.stockLedger.findMany({
      include: { material: true },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
  ]);

  return (
    <PortalLayout>
      <div className="space-y-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#C2593F]">
            Materials &amp; Inventory
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0F172A]">
            Raw Materials, Finished Goods &amp; Stock Ledger
          </h1>
        </div>

        {/* Raw Materials */}
        <section className="rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <Boxes className="h-4 w-4 text-[#C2593F]" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Raw Material Stock (Cloth, Buttons, Thread, Collars)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E7E2DA] text-xs uppercase text-slate-500">
                <tr>
                  <th className="pb-3 font-semibold">Code</th>
                  <th className="pb-3 font-semibold">Material</th>
                  <th className="pb-3 font-semibold">Category</th>
                  <th className="pb-3 text-right font-semibold">In Stock</th>
                  <th className="pb-3 text-right font-semibold">Reserved</th>
                  <th className="pb-3 text-right font-semibold">Unit Cost</th>
                  <th className="pb-3 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E2DA]/60">
                {materials.map((m) => {
                  const isLow = m.currentStock <= m.reorderLevel;
                  return (
                    <tr key={m.id} className="hover:bg-[#FAF8F5]">
                      <td className="py-3 font-mono text-xs font-bold text-[#0F172A]">
                        {m.code}
                      </td>
                      <td className="py-3 text-xs font-semibold text-slate-800">
                        {m.name}
                      </td>
                      <td className="py-3 text-xs text-slate-500">
                        {m.category}
                      </td>
                      <td className="py-3 text-right font-mono text-xs font-bold text-[#0F172A]">
                        {m.currentStock} {m.unit}
                      </td>
                      <td className="py-3 text-right font-mono text-xs text-slate-500">
                        {m.reservedStock} {m.unit}
                      </td>
                      <td className="py-3 text-right font-mono text-xs text-slate-700">
                        {formatINR(m.unitCost)}
                      </td>
                      <td className="py-3 text-right">
                        {isLow ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                            <AlertTriangle className="h-3 w-3" />
                            Low Stock
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            Healthy
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Finished Goods & Stock Ledger */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-xs lg:col-span-5">
            <div className="mb-4 flex items-center gap-2">
              <Shirt className="h-4 w-4 text-[#C2593F]" />
              <h2 className="text-base font-bold text-[#0F172A]">
                Finished Shirt Stock
              </h2>
            </div>
            <div className="space-y-2.5">
              {finishedStock.map((fs) => (
                <div
                  key={fs.id}
                  className="flex items-center justify-between rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">
                      {fs.productVariant.product.name}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {fs.productVariant.sku} • {fs.productVariant.colour} ({fs.productVariant.size})
                    </p>
                  </div>
                  <span className="rounded-lg bg-[#0F172A] px-2.5 py-1 font-mono text-xs font-bold text-amber-400">
                    {fs.quantity} pcs
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-xs lg:col-span-7">
            <div className="mb-4 flex items-center gap-2">
              <History className="h-4 w-4 text-[#C2593F]" />
              <h2 className="text-base font-bold text-[#0F172A]">
                Immutable Stock In/Out Ledger
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E7E2DA] text-xs uppercase text-slate-500">
                  <tr>
                    <th className="pb-2.5 font-semibold">Date</th>
                    <th className="pb-2.5 font-semibold">Material</th>
                    <th className="pb-2.5 font-semibold">Type</th>
                    <th className="pb-2.5 text-right font-semibold">Qty</th>
                    <th className="pb-2.5 font-semibold">Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E2DA]/60">
                  {ledger.map((row) => (
                    <tr key={row.id} className="hover:bg-[#FAF8F5]">
                      <td className="py-2.5 text-xs text-slate-500">
                        {formatDate(row.createdAt)}
                      </td>
                      <td className="py-2.5 text-xs font-semibold text-slate-800">
                        {row.material.name}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                            row.movementType === "IN"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {row.movementType}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-mono text-xs font-bold text-[#0F172A]">
                        {row.quantity} {row.material.unit}
                      </td>
                      <td className="py-2.5 font-mono text-xs text-slate-600">
                        {row.reference}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </PortalLayout>
  );
}
