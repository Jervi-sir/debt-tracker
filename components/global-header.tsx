"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { BadgeDollarSign, Bell, Search, Settings } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

const NAV_ITEMS = [
  { name: "Overview", href: "/" },
  { name: "People", href: "/people" },
  { name: "Transactions", href: "/transactions" },
  { name: "Payments", href: "/payment-methods" },
];

export const GlobalHeader = ({
  rightComponent,
}: {
  rightComponent?: React.ReactElement;
}) => {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b bg-white/80 dark:bg-black/70 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
        <div className="flex min-h-18 flex-col gap-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:py-0">
          <div className="flex min-w-0 items-center justify-between gap-3">
            <Link href="/" className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-black text-white dark:bg-white dark:text-black shadow-xl ring-1 ring-black/5 dark:ring-white/10">
                <BadgeDollarSign className="w-5 h-5" />
              </div>
              <span className="truncate text-xl font-bold tracking-tight">
                Debt.
              </span>
            </Link>

            <div className="flex items-center gap-2 lg:hidden">
              <button className="rounded-full p-2.5 transition-colors hover:bg-black/5 dark:hover:bg-white/5">
                <Search className="h-5 w-5 text-muted-foreground" />
              </button>
              <button className="relative rounded-full p-2.5 transition-colors hover:bg-black/5 dark:hover:bg-white/5">
                <Bell className="h-5 w-5 text-muted-foreground" />
                <div className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-rose-500 dark:border-black" />
              </button>
            </div>
          </div>

          <nav className="-mx-1 flex items-center gap-2 overflow-x-auto pb-1 lg:mx-0 lg:flex-1 lg:justify-start lg:overflow-visible lg:pb-0">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  pathname === item.href
                    ? "bg-black text-white dark:bg-white dark:text-black"
                    : "text-muted-foreground hover:bg-black/5 hover:text-black dark:hover:bg-white/5 dark:hover:text-white",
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
                className="rounded-full p-2.5 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              >
                <Settings className="h-5 w-5 text-muted-foreground" />
              </Link>
              <ThemeToggle />
              <div className="mx-1 h-8 w-px bg-border" />
            </div>

            <div className="flex w-full min-w-0 items-center justify-end sm:w-auto">
              <div className="w-full sm:w-auto">{rightComponent}</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
