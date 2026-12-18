import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const STAGES = [
  "CUTTING",
  "STITCHING",
  "IRONING",
  "QC",
  "PACKING",
  "DISPATCH",
] as const;

const advanceSchema = z.object({
  jobId: z.string().min(1),
  rejectedQty: z.number().int().min(0).optional().default(0),
  notes: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role ?? "";
  const allowedRoles = [
    "ADMIN",
    "MANAGER",
    "CUTTING_HEAD",
    "STITCHING_HEAD",
    "IRONING_HEAD",
    "QC_HEAD",
    "PACKING_HEAD",
  ];

  if (!session?.user || !allowedRoles.includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = advanceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const job = await prisma.productionJob.findUnique({
    where: { id: parsed.data.jobId },
    include: {
      order: { include: { items: true } },
      stages: true,
    },
  });

  if (!job || job.status === "COMPLETED") {
    return NextResponse.json(
      { error: "Job not found or already completed" },
      { status: 404 }
    );
  }

  const currentIdx = STAGES.indexOf(
    job.currentStage as (typeof STAGES)[number]
  );
  if (currentIdx === -1) {
    return NextResponse.json({ error: "Invalid stage" }, { status: 400 });
  }

  const nextStage =
    currentIdx < STAGES.length - 1 ? STAGES[currentIdx + 1] : null;
  const userName = session.user.name ?? "Supervisor";

  await prisma.$transaction(async (tx) => {
    // Mark current stage DONE
    await tx.productionStage.update({
      where: {
        productionJobId_stageName: {
          productionJobId: job.id,
          stageName: job.currentStage,
        },
      },
      data: {
        status: "DONE",
        processedQty: job.targetQty - parsed.data.rejectedQty,
        rejectedQty: parsed.data.rejectedQty,
        notes: parsed.data.notes ?? `Completed by ${userName}`,
        updatedBy: userName,
      },
    });

    if (nextStage) {
      await tx.productionStage.update({
        where: {
          productionJobId_stageName: {
            productionJobId: job.id,
            stageName: nextStage,
          },
        },
        data: {
          status: "IN_PROGRESS",
          updatedBy: userName,
        },
      });

      await tx.productionJob.update({
        where: { id: job.id },
        data: {
          currentStage: nextStage,
          rejectedQty: { increment: parsed.data.rejectedQty },
        },
      });

      await tx.notification.create({
        data: {
          title: `${job.jobNumber} moved to ${nextStage}`,
          message: `${job.currentStage} completed for ${job.order.orderNumber}. Ready for ${nextStage}.`,
          type: "STAGE_UPDATE",
        },
      });
    } else {
      // Final DISPATCH stage completed -> mark job & order complete, increase finished stock
      await tx.productionJob.update({
        where: { id: job.id },
        data: {
          status: "COMPLETED",
          completedQty: job.targetQty - job.rejectedQty - parsed.data.rejectedQty,
          completedAt: new Date(),
        },
      });

      await tx.order.update({
        where: { id: job.orderId },
        data: { status: "DISPATCHED" },
      });

      for (const item of job.order.items) {
        await tx.finishedStock.upsert({
          where: { productVariantId: item.productVariantId },
          update: { quantity: { increment: item.quantity } },
          create: {
            productVariantId: item.productVariantId,
            quantity: item.quantity,
          },
        });
      }
    }
  });

  return NextResponse.json({
    ok: true,
    previousStage: job.currentStage,
    nextStage: nextStage ?? "COMPLETED",
  });
}
