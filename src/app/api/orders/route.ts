import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createOrderSchema = z.object({
  customerId: z.string().min(1),
  orderType: z.enum(["BULK", "DIRECT"]),
  productVariantId: z.string().min(1),
  quantity: z.number().int().positive(),
  dueDate: z.string().min(1),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    include: {
      customer: true,
      items: { include: { productVariant: { include: { product: true } } } },
      productionJobs: true,
    },
    orderBy: { orderDate: "desc" },
  });

  return NextResponse.json(orders);
}

export async function POST(req: Request) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || !["ADMIN", "MANAGER"].includes(role ?? "")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid order payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { customerId, orderType, productVariantId, quantity, dueDate } =
    parsed.data;

  const variant = await prisma.productVariant.findUnique({
    where: { id: productVariantId },
    include: { product: true, bomItems: { include: { material: true } } },
  });

  if (!variant) {
    return NextResponse.json({ error: "Variant not found" }, { status: 404 });
  }

  const totalAmount = variant.product.basePrice * quantity;
  const orderNumber = `ORD-2026-${Math.floor(105 + Math.random() * 890)}`;
  const jobNumber = `JOB-2026-${Math.floor(105 + Math.random() * 890)}`;
  const stageNames = [
    "CUTTING",
    "STITCHING",
    "IRONING",
    "QC",
    "PACKING",
    "DISPATCH",
  ];

  const shortages: string[] = [];
  for (const bom of variant.bomItems) {
    const needed = bom.quantityPerShirt * quantity;
    if (bom.material.currentStock - bom.material.reservedStock < needed) {
      shortages.push(`${bom.material.name} (need ${needed.toFixed(1)} ${bom.material.unit})`);
    }
  }

  const order = await prisma.$transaction(async (tx) => {
    const createdOrder = await tx.order.create({
      data: {
        orderNumber,
        customerId,
        orderType,
        status: "IN_PRODUCTION",
        totalAmount,
        dueDate: new Date(dueDate),
        items: {
          create: [
            {
              productVariantId,
              quantity,
              unitPrice: variant.product.basePrice,
            },
          ],
        },
      },
    });

    await tx.productionJob.create({
      data: {
        jobNumber,
        orderId: createdOrder.id,
        targetQty: quantity,
        currentStage: "CUTTING",
        status: "ACTIVE",
        stages: {
          create: stageNames.map((s, idx) => ({
            stageName: s,
            status: idx === 0 ? "IN_PROGRESS" : "PENDING",
            processedQty: 0,
          })),
        },
      },
    });

    // Reserve BOM materials
    for (const bom of variant.bomItems) {
      const needed = bom.quantityPerShirt * quantity;
      await tx.material.update({
        where: { id: bom.materialId },
        data: { reservedStock: { increment: needed } },
      });
    }

    if (shortages.length > 0) {
      await tx.notification.create({
        data: {
          title: `Material Shortage on ${orderNumber}`,
          message: `Shortage flagged for: ${shortages.join(", ")}`,
          type: "ALERT",
        },
      });
    }

    return createdOrder;
  });

  return NextResponse.json({ order, shortages }, { status: 201 });
}
