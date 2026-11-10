import { prisma } from "@/lib/prisma";

export const STAFF_ROLES = ["ADMIN", "MANAGER", "STAFF", "HR"] as const;

export type Joiner = {
  id: string;
  name: string;
  email: string;
  role: string;
  imageUrl: string | null;
  createdAt: Date;
};

export type WorkforceSnapshot = {
  ok: boolean;
  roleCounts: Record<string, number>;
  statusCounts: Record<string, number>;
  headcount: number;
  newHires: number;
  joiners: Joiner[];
};

export async function loadWorkforce(joinerLimit = 5): Promise<WorkforceSnapshot> {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const where = { role: { in: [...STAFF_ROLES] } };
  try {
    const [byRole, byStatus, newHires, joiners] = await Promise.all([
      prisma.user.groupBy({ by: ["role"], where, _count: { _all: true } }),
      prisma.user.groupBy({ by: ["status"], where, _count: { _all: true } }),
      prisma.user.count({ where: { ...where, createdAt: { gte: thirtyDaysAgo } } }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: joinerLimit,
        select: { id: true, name: true, email: true, role: true, imageUrl: true, createdAt: true },
      }),
    ]);
    const roleCounts = Object.fromEntries(byRole.map((r) => [r.role, r._count._all])) as Record<string, number>;
    const statusCounts = Object.fromEntries(byStatus.map((s) => [s.status, s._count._all])) as Record<string, number>;
    const headcount = Object.values(roleCounts).reduce((a, b) => a + b, 0);
    return { ok: true, roleCounts, statusCounts, headcount, newHires, joiners: joiners as Joiner[] };
  } catch {
    return { ok: false, roleCounts: {}, statusCounts: {}, headcount: 0, newHires: 0, joiners: [] };
  }
}

const dateFmt = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric" });

export function formatHrDate(iso: string | Date) {
  return dateFmt.format(typeof iso === "string" ? new Date(iso) : iso);
}
