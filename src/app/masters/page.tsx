import React from "react";
import { PortalLayout } from "@/components/PortalLayout";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/utils";
import { Store, Truck, Shirt } from "lucide-react";

export default async function MastersPage() {
  const [customers, suppliers, products] = await Promise.all([
    prisma.customer.findMany({ orderBy: { shopName: "asc" } }),
    prisma.supplier.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      include: {
        variants: {
          include: { bomItems: { include: { material: true } } },
        },
      },
      orderBy: { code: "asc" },
    }),
  ]);

  return (
    <PortalLayout>
      <div className="space-y-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#C2593F]">
            Master Directories
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0F172A]">
            Retail Shops, Suppliers &amp; Shirt BOM Catalog
          </h1>
        </div>

        {/* Customers & Suppliers */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
              <Store className="h-4 w-4 text-[#C2593F]" />
              <h2 className="text-base font-bold text-[#0F172A]">
                Retail Shop Customers ({customers.length})
              </h2>
            </div>
            <div className="space-y-3">
              {customers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] p-3.5"
                >
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">
                      {c.shopName}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {c.contactPerson} • {c.city} • {c.phone}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase text-slate-400">
                      Pending
                    </p>
                    <p className="font-mono text-xs font-bold text-[#C2593F]">
                      {formatINR(c.pendingBalance)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#C2593F]" />
              <h2 className="text-base font-bold text-[#0F172A]">
                Raw Material Suppliers ({suppliers.length})
              </h2>
            </div>
            <div className="space-y-3">
              {suppliers.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] p-3.5"
                >
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">{s.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {s.materialFocus} • {s.city}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase text-slate-400">
                      Payable
                    </p>
                    <p className="font-mono text-xs font-bold text-[#0F172A]">
                      {formatINR(s.pendingBalance)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Shirt Catalog & BOM */}
        <section className="rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <Shirt className="h-4 w-4 text-[#C2593F]" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Men&apos;s Shirt Design Catalog &amp; Bill of Materials
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {products.map((p) => {
              const sampleBom = p.variants[0]?.bomItems ?? [];
              const margin = p.basePrice - p.costPrice;
              return (
                <div
                  key={p.id}
                  className="rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-[#C2593F]">
                      {p.code}
                    </span>
                    <span className="rounded-md bg-[#0F172A] px-2 py-0.5 text-[10px] font-semibold text-white">
                      {p.type}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-[#0F172A]">
                    {p.name}
                  </h3>
                  <div className="mt-2 flex items-center gap-4 text-xs">
                    <span className="text-slate-600">
                      Sell:{" "}
                      <strong className="font-mono text-[#0F172A]">
                        {formatINR(p.basePrice)}
                      </strong>
                    </span>
                    <span className="text-emerald-700">
                      Margin:{" "}
                      <strong className="font-mono">
                        +{formatINR(margin)}/pc
                      </strong>
                    </span>
                  </div>
                  <div className="mt-3 border-t border-[#E7E2DA] pt-3">
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      BOM Per Shirt ({p.variants.length} sizes/variants)
                    </p>
                    <ul className="space-y-1 text-[11px] text-slate-600">
                      {sampleBom.map((b) => (
                        <li key={b.id} className="flex justify-between">
                          <span className="truncate pr-2">{b.material.name}</span>
                          <span className="font-mono font-semibold text-[#0F172A]">
                            {b.quantityPerShirt} {b.material.unit}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </PortalLayout>
  );
}
