import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { HiArrowLeft } from "react-icons/hi2";
import { prisma } from "@/lib/prisma";
import { HrNav } from "./_components/HrNav";

export default async function HrLayout({ children }: { children: ReactNode }) {
  const store = await cookies();
  const role = store.get("role")?.value;
  const userEmail = store.get("userEmail")?.value?.toLowerCase() || "";
  if (role !== "ADMIN" && role !== "MANAGER" && role !== "HR") {
    redirect("/login");
  }

  let avatarUrl: string | null = null;
  let displayName = "Profile";
  if (userEmail) {
    try {
      const user = await prisma.user.findUnique({ where: { email: userEmail }, select: { name: true, imageUrl: true } });
      if (user) {
        displayName = user.name || displayName;
        avatarUrl = user.imageUrl || null;
      }
    } catch {}
  }

  return (
    <div className="flex h-screen overflow-hidden bg-neutral-200 dark:bg-neutral-950">
      <aside className="fixed inset-y-0 left-0 z-20 flex w-[240px] flex-col overflow-y-auto border-r border-neutral-700/80 bg-gradient-to-b from-neutral-900 to-neutral-950 text-neutral-100">
        <div className="mb-6 w-full shrink-0 text-center">
          <Image src="/images/logo2.png" alt="Expert Media Solutions" width={160} height={48} className="inline-block w-[50%] pt-6" />
        </div>
        <HrNav />
        {(role === "ADMIN" || role === "MANAGER") && (
          <div className="shrink-0 border-t border-neutral-700/60 p-3">
            <Link
              href="/admin"
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
            >
              <HiArrowLeft className="h-4 w-4" aria-hidden />
              Back to Admin
            </Link>
          </div>
        )}
      </aside>

      <div className="ml-[240px] flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="flex shrink-0 items-center justify-between border-b border-neutral-700/80 bg-neutral-900 px-6 py-3.5 text-white shadow-sm">
          <div className="text-base font-semibold tracking-tight">HR Dashboard</div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-full bg-white/5 py-1 pl-1 pr-3">
              {avatarUrl ? (
                <Image src={avatarUrl} alt={displayName} width={32} height={32} className="rounded-full object-cover ring-2 ring-red-500/30" />
              ) : (
                <div className="h-8 w-8 rounded-full bg-neutral-600 ring-2 ring-red-500/20" />
              )}
              <span className="hidden text-sm text-neutral-200 sm:inline-block">{displayName}</span>
            </div>
            <form action="/api/logout" method="post">
              <button
                type="submit"
                className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/20"
              >
                Logout
              </button>
            </form>
          </div>
        </div>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
