"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { BadgeDollarSign, Bell, Search, Settings } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { EditModeToggle } from "./edit-mode-toggle";
import { useEditMode } from "./edit-mode-provider";

const NAV_ITEMS = [
  { name: "Transactions", href: "/transactions" },
  { name: "Settings", href: "/settings" },
];

export const GlobalHeader = ({
  rightComponent,
}: {
  rightComponent?: React.ReactElement;
}) => {
  const pathname = usePathname();
  const { isEditMode } = useEditMode();

  return (
    <header className="sticky top-0 z-50 border-b-2 border-black bg-white dark:border-zinc-700 dark:bg-[#111113]">
      <div className="container mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex min-h-18 flex-col gap-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:py-0">
          <div className="flex min-w-0 items-center justify-between gap-3">
            <Link href="/" className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center border-2 border-black bg-[#fde047] text-black shadow-[3px_3px_0px_0px_#000] dark:border-zinc-600 dark:bg-[#facc15] dark:shadow-[3px_3px_0px_0px_#000]">
                <BadgeDollarSign className="h-5 w-5" />
              </div>
              <span className="truncate font-mono text-xl font-black uppercase tracking-tight">
                Debt.
              </span>
            </Link>

            <div className="flex items-center gap-2 lg:hidden">
              <EditModeToggle />
              <ThemeToggle />
              <button className="border-2 border-black p-2 transition-colors hover:bg-[#fde047] hover:text-black dark:border-zinc-700 dark:hover:border-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100">
                <Search className="h-4 w-4" />
              </button>
              <button className="relative border-2 border-black p-2 transition-colors hover:bg-[#fde047] hover:text-black dark:border-zinc-700 dark:hover:border-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100">
                <Bell className="h-4 w-4" />
                <div className="absolute -right-1 -top-1 h-2.5 w-2.5 border border-black bg-rose-500" />
              </button>
            </div>
          </div>

          <nav className="-mx-1 flex items-center gap-2 overflow-x-auto pb-1 lg:mx-0 lg:flex-1 lg:justify-start lg:overflow-visible lg:pb-0">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "whitespace-nowrap border-2 px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-all",
                  pathname === item.href
                    ? "border-black bg-black text-white shadow-[3px_3px_0px_0px_#fde047] dark:border-zinc-500 dark:bg-[#facc15] dark:text-black dark:shadow-[3px_3px_0px_0px_#000]"
                    : "border-transparent text-zinc-700 hover:border-black hover:bg-[#fde047] hover:text-black dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
            <div className="hidden items-center gap-3 lg:flex">
              <Link
                href={"/settings"}
                className="border-2 border-black p-2 transition-colors hover:bg-[#fde047] hover:text-black dark:border-zinc-700 dark:hover:border-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <Settings className="h-4 w-4" />
              </Link>
              <EditModeToggle />
              <ThemeToggle />
              {isEditMode && rightComponent && (
                <div className="mx-1 h-8 w-0.5 bg-black dark:bg-zinc-700" />
              )}
            </div>

            {isEditMode && rightComponent && (
              <div className="flex w-full min-w-0 items-center justify-end sm:w-auto">
                <div className="w-full sm:w-auto">{rightComponent}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
