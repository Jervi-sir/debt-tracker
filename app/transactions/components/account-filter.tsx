"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

type AccountFilterProps = {
  accounts: { id: string; name: string }[];
  selectedAccountId?: string;
};

export function AccountFilter({
  accounts,
  selectedAccountId,
}: AccountFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(accountId: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("account", accountId);

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }

  const activeId = selectedAccountId ?? accounts[0]?.id;

  return (
    <div
      role="tablist"
      aria-label="Filter transactions by account"
      className="flex max-w-full items-center gap-2 overflow-x-auto pb-1"
    >
      {accounts.map((tab) => {
        const isActive = activeId === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => handleChange(tab.id)}
            className={cn(
              "whitespace-nowrap border-2 px-3.5 py-1.5 font-mono text-xs font-black uppercase tracking-wider transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
              isActive
                ? "border-black bg-[#fde047] text-black shadow-[3px_3px_0px_0px_#000] dark:border-zinc-600 dark:bg-[#facc15] dark:text-black dark:shadow-[3px_3px_0px_0px_#000]"
                : "border-black bg-white text-black hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#141416] dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
            )}
          >
            {tab.name}
          </button>
        );
      })}
    </div>
  );
}
