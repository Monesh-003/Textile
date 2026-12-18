import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const encoder = new TextEncoder();
  let closed = false;

  const stream = new ReadableStream({
    async start(controller) {
      const sendSnapshot = async () => {
        if (closed) return;
        try {
          const [activeJobs, notifications, materials] = await Promise.all([
            prisma.productionJob.count({ where: { status: "ACTIVE" } }),
            prisma.notification.findMany({
              where: { read: false },
              orderBy: { createdAt: "desc" },
              take: 6,
              select: { id: true, title: true, message: true, type: true },
            }),
            prisma.material.findMany({
              select: { currentStock: true, reorderLevel: true },
            }),
          ]);

          const lowStockCount = materials.filter(
            (m) => m.currentStock <= m.reorderLevel
          ).length;

          const payload = JSON.stringify({
            activeJobs,
            lowStockCount,
            notifications,
            ts: Date.now(),
          });

          controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
        } catch {
          // Ignore transient read errors while closing
        }
      };

      await sendSnapshot();
      const timer = setInterval(sendSnapshot, 4000);

      req.signal.addEventListener("abort", () => {
        closed = true;
        clearInterval(timer);
        try {
          controller.close();
        } catch {
          // already closed
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
