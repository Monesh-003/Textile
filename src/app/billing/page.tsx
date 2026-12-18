import React from "react";
import { PortalLayout } from "@/components/PortalLayout";
import { BillingClient } from "@/components/BillingClient";
import { prisma } from "@/lib/prisma";

export default async function BillingPage() {
  const invoices = await prisma.invoice.findMany({
    include: { customer: true, order: true },
    orderBy: { issuedDate: "desc" },
  });

  const serialized = invoices.map((inv) => ({
    id: inv.id,
    invoiceNumber: inv.invoiceNumber,
    totalAmount: inv.totalAmount,
    paidAmount: inv.paidAmount,
    status: inv.status,
    issuedDate: inv.issuedDate.toISOString(),
    dueDate: inv.dueDate.toISOString(),
    customer: { shopName: inv.customer.shopName, city: inv.customer.city },
    order: { orderNumber: inv.order.orderNumber },
  }));

  return (
    <PortalLayout>
      <BillingClient invoices={serialized} />
    </PortalLayout>
  );
}
