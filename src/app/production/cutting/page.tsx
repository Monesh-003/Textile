import React from "react";
import { PortalLayout } from "@/components/PortalLayout";
import { ProductionBoard } from "@/components/ProductionBoard";
import { prisma } from "@/lib/prisma";

export default async function CuttingSectionPage() {
  const jobs = await prisma.productionJob.findMany({
    include: {
      order: { include: { customer: true } },
    },
    orderBy: { startedAt: "desc" },
  });

  const serialized = jobs.map((j) => ({
    id: j.id,
    jobNumber: j.jobNumber,
    targetQty: j.targetQty,
    rejectedQty: j.rejectedQty,
    currentStage: j.currentStage,
    status: j.status,
    order: {
      orderNumber: j.order.orderNumber,
      customer: {
        shopName: j.order.customer.shopName,
        city: j.order.customer.city,
      },
    },
  }));

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#C2593F]">
            Section Login • Cutting
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0F172A]">
            Cutting Section Queue
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Fabric roll allocation and shirt panel cutting queue. Completing a batch automatically notifies Stitching.
          </p>
        </div>

        <ProductionBoard jobs={serialized} focusStage="CUTTING" />
      </div>
    </PortalLayout>
  );
}
