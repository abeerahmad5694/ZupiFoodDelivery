"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ButtonSpinner } from "@/components/ui/spinner";

/**
 * Forces the admin to change the default password before using the panel.
 * Runs client-side so it knows the current path — a server-side redirect
 * from the layout caused an infinite loop on /admin/settings itself.
 */
export function PasswordGate({ mustChange, children }: { mustChange: boolean; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const onSettings = pathname.startsWith("/admin/settings");
  const blocked = mustChange && !onSettings;

  useEffect(() => {
    if (blocked) router.replace("/admin/settings?change=1");
  }, [blocked, router]);

  if (blocked) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
        <ButtonSpinner className="h-7 w-7 text-brand-red" />
        <p className="text-sm font-bold text-gray-500">Please set your new password to continue…</p>
        <button
          onClick={() => router.replace("/admin/settings?change=1")}
          className="rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white"
        >
          Set New Password
        </button>
      </div>
    );
  }
  return <>{children}</>;
}
