import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-server";
import {
  UserManagementClient,
  type ManagedUserItem,
} from "@/components/users/user-management-client";

async function UsersLoader() {
  await connection();
  const admin = await requireAdminSession();
  if (!admin) {
    redirect("/dashboard");
  }

  const rows = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      name: true,
      username: true,
      role: true,
      committeeName: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: { letters: true },
      },
    },
  });

  const initialUsers: ManagedUserItem[] = rows.map((r) => ({
    id: r.id,
    name: r.name,
    username: r.username,
    role: r.role,
    committeeName: r.committeeName,
    isActive: r.isActive,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    _count: r._count,
  }));

  return (
    <UserManagementClient
      initialUsers={initialUsers}
      currentAdminId={admin.userId}
    />
  );
}

export default function UsersPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 rounded-xl border border-[#D9D1C3] bg-[#EAE3D6]" />
          <div className="h-96 rounded-xl border border-[#D9D1C3] bg-[#EAE3D6]" />
        </div>
      }
    >
      <UsersLoader />
    </Suspense>
  );
}
