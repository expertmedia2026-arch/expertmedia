import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { HiArrowLeft } from "react-icons/hi2";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/app/admin/_components/AdminShell";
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
      const user = await prisma.user.findUnique({
        where: { email: userEmail },
        select: { name: true, imageUrl: true },
      });
      if (user) {
        displayName = user.name || displayName;
        avatarUrl = user.imageUrl || null;
      }
    } catch {}
  }

  return (
    <AdminShell
      title="HR Dashboard"
      brand={
        <Image
          src="/images/logo2.png"
          alt="Expert Media Solutions"
          width={160}
          height={48}
          className="inline-block w-[55%] max-w-[140px] pt-1 lg:pt-6"
        />
      }
      nav={<HrNav />}
      footer={
        role === "ADMIN" || role === "MANAGER" ? (
          <div className="shrink-0 border-t border-neutral-700/60 p-3">
            <Link
              href="/admin"
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
            >
              <HiArrowLeft className="h-4 w-4" aria-hidden />
              Back to Admin
            </Link>
          </div>
        ) : (
          <div className="border-t border-neutral-700/60 px-5 py-4 text-xs text-neutral-500">EMS HR</div>
        )
      }
      toolbar={
        <>
          <div className="flex min-w-0 items-center gap-2 rounded-full bg-white/5 py-1 pl-1 pr-2 sm:gap-2.5 sm:pr-3">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={displayName}
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-cover ring-2 ring-red-500/30"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-neutral-600 ring-2 ring-red-500/20" />
            )}
            <span className="hidden max-w-[9rem] truncate text-sm text-neutral-200 sm:inline-block">{displayName}</span>
          </div>
          <form action="/api/logout" method="post">
            <button
              type="submit"
              className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20 sm:px-3 sm:text-sm"
            >
              Logout
            </button>
          </form>
        </>
      }
    >
      {children}
    </AdminShell>
  );
}
