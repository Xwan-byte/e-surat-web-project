import { prisma } from "@/lib/prisma";
import { getServerSession, type SessionUser } from "@/lib/auth";

export interface ActiveSessionUser extends SessionUser {
  isActive: boolean;
  committeeName: string | null;
}

function isTransientDbError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { name?: string; code?: string; message?: string };
  return (
    err.name === "PrismaClientInitializationError" ||
    err.code === "P1001" ||
    err.code === "P1017" ||
    Boolean(err.message?.includes("Can't reach database server"))
  );
}

/**
 * Memverifikasi cookie JWT sekaligus memeriksa status aktif, role, dan committeeName terbaru di database.
 */
export async function getActiveSession(): Promise<ActiveSessionUser | null> {
  const session = await getServerSession();
  if (!session) return null;

  const queryUser = () =>
    prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        committeeName: true,
        isActive: true,
      },
    });

  let user;
  try {
    user = await queryUser();
  } catch (error) {
    if (isTransientDbError(error)) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      user = await queryUser();
    } else {
      throw error;
    }
  }

  if (!user || !user.isActive) {
    return null;
  }

  return {
    userId: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    committeeName: user.committeeName,
    isActive: user.isActive,
  };
}

export async function requireAdminSession(): Promise<ActiveSessionUser | null> {
  const session = await getActiveSession();
  if (!session || session.role !== "ADMIN") {
    return null;
  }
  return session;
}
