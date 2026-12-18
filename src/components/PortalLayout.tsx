import React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell, AppShellUser } from "./AppShell";

export async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const notifications = await prisma.notification.findMany({
    where: { read: false },
    orderBy: { createdAt: "desc" },
    take: 6,
    select: { id: true, title: true, message: true, type: true },
  });

  const user = session.user as AppShellUser;

  return (
    <AppShell user={user} notifications={notifications}>
      {children}
    </AppShell>
  );
}
