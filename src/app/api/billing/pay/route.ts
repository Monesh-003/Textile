import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const paySchema = z.object({
  invoiceId: z.string().min(1),
  amount: z.number().positive(),
  method: z.enum(["UPI", "NEFT", "CASH", "CHEQUE"]),
  reference: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role ?? "";
  if (!session?.user || !["ADMIN", "ACCOUNTS"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = paySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payment data" }, { status: 400 });
  }

  const invoice = await prisma.invoice.findUnique({
    where: { id: parsed.data.invoiceId },
  });
  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const newPaid = Math.min(
    invoice.totalAmount,
    invoice.paidAmount + parsed.data.amount
  );
  const newStatus =
    newPaid >= invoice.totalAmount
      ? "PAID"
      : newPaid > 0
        ? "PARTIAL"
        : "UNPAID";

  await prisma.$transaction(async (tx) => {
    await tx.payment.create({
      data: {
        invoiceId: invoice.id,
        customerId: invoice.customerId,
        amount: parsed.data.amount,
        method: parsed.data.method,
        reference: parsed.data.reference,
      },
    });

    await tx.invoice.update({
      where: { id: invoice.id },
      data: {
        paidAmount: newPaid,
        status: newStatus,
      },
    });

    await tx.customer.update({
      where: { id: invoice.customerId },
      data: {
        pendingBalance: {
          decrement: Math.min(parsed.data.amount, invoice.totalAmount - invoice.paidAmount),
        },
      },
    });
  });

  return NextResponse.json({ ok: true, status: newStatus, paidAmount: newPaid });
}
