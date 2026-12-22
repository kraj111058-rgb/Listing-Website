"use client";

import { useSignOut } from "@/services/auth";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { MouseEvent } from "react";

export function AuthBackLink() {
  const pathname = usePathname();
  const router = useRouter();
  const { mutate: signOut, isPending } = useSignOut();
  const isResetPasswordPage = pathname === "/reset-password";

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isResetPasswordPage) return;

    event.preventDefault();

    if (isPending) return;

    signOut(
      { scope: "local", silent: true },
      {
        onSuccess: () => {
          router.push("/");
        },
      }
    );
  };

  return (
    <Link
      href="/"
      prefetch={isResetPasswordPage ? false : undefined}
      onClick={handleClick}
      className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors group select-none"
    >
      <ArrowLeft
        size={16}
        className="group-hover:-translate-x-0.5 transition-transform text-slate-500"
      />
      <span>Back</span>
    </Link>
  );
}
