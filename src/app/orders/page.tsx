import React from "react";
import { PortalLayout } from "@/components/PortalLayout";
import { OrdersClient } from "@/components/OrdersClient";
import { prisma } from "@/lib/prisma";

export default async function OrdersPage() {
  const [orders, customers, variants] = await Promise.all([
    prisma.order.findMany({
      include: {
        customer: true,
        items: {
          include: {
            productVariant: { include: { product: true } },
          },
        },
        productionJobs: true,
      },
      orderBy: { orderDate: "desc" },
    }),
    prisma.customer.findMany({ orderBy: { shopName: "asc" } }),
    prisma.productVariant.findMany({
      include: { product: true },
      orderBy: { sku: "asc" },
    }),
  ]);

  const serializedOrders = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    orderType: o.orderType,
    status: o.status,
    totalAmount: o.totalAmount,
    orderDate: o.orderDate.toISOString(),
    dueDate: o.dueDate.toISOString(),
    customer: { shopName: o.customer.shopName, city: o.customer.city },
    items: o.items.map((i) => ({
      id: i.id,
      quantity: i.quantity,
      productVariant: {
        sku: i.productVariant.sku,
        size: i.productVariant.size,
        colour: i.productVariant.colour,
        product: { name: i.productVariant.product.name },
      },
    })),
    productionJobs: o.productionJobs.map((j) => ({
      jobNumber: j.jobNumber,
      currentStage: j.currentStage,
    })),
  }));

  return (
    <PortalLayout>
      <OrdersClient
        orders={serializedOrders}
        customers={customers.map((c) => ({
          id: c.id,
          shopName: c.shopName,
          city: c.city,
        }))}
        variants={variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          size: v.size,
          colour: v.colour,
          product: { name: v.product.name, basePrice: v.product.basePrice },
        }))}
      />
    </PortalLayout>
  );
}
