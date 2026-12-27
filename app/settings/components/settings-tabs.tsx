"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Search,
  Trash,
  UserCircle,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useEditMode } from "@/components/edit-mode-provider";
import { AccountForm } from "@/app/people/components/account-form";
import { PaymentMethodForm } from "@/app/settings/components/payment-method-form";
import { deletePaymentMethod } from "@/lib/db/payment-methods-actions";
import { deleteAccount } from "@/lib/db/accounts-actions";

type PaymentMethod = {
  id: string;
  name: string;
  balance: string;
};

type Account = {
  id: string;
  name: string;
  description: string | null;
  balance: string;
};

type TabKey = "payments" | "people";

function formatAmount(amount: number) {
  return Math.abs(amount).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function SettingsTabs({
  paymentMethods,
  accounts,
  initialTab = "payments",
}: {
  paymentMethods: PaymentMethod[];
  accounts: Account[];
  initialTab?: TabKey;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isEditMode } = useEditMode();

  const [activeTab, setActiveTab] = React.useState<TabKey>(initialTab);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleTabChange = (tab: TabKey) => {
    setActiveTab(tab);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handleDeletePaymentMethod = async (pm: PaymentMethod) => {
    const confirmed = window.confirm(
      `Delete payment method "${pm.name}"? This cannot be undone.`,
    );
    if (!confirmed) return;

    setDeletingId(pm.id);
    try {
      await deletePaymentMethod(pm.id);
      toast.success("Payment method deleted");
    } catch {
      toast.error("Failed to delete payment method");
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteAccount = async (acc: Account) => {
    const confirmed = window.confirm(
      `Delete "${acc.name}" and their related transactions? This cannot be undone.`,
    );
    if (!confirmed) return;

    setDeletingId(acc.id);
    try {
      await deleteAccount(acc.id);
      toast.success("Person deleted");
    } catch {
      toast.error("Failed to delete person");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredAccounts = accounts.filter((acc) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      acc.name.toLowerCase().includes(q) ||
      (acc.description?.toLowerCase().includes(q) ?? false)
    );
  });

  return (
    <div className="space-y-8">
      {/* Top tab bar + active tab create button */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Manage payments and people"
          className="flex items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "payments"}
            onClick={() => handleTabChange("payments")}
            className={cn(
              "inline-flex items-center gap-2 border-2 px-4 py-2 font-mono text-xs font-black uppercase tracking-wider transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
              activeTab === "payments"
                ? "border-black bg-[#fde047] text-black shadow-[3px_3px_0px_0px_#000] dark:border-zinc-600 dark:bg-[#facc15] dark:text-black dark:shadow-[3px_3px_0px_0px_#000]"
                : "border-black bg-white text-black hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#141416] dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
            )}
          >
            <Wallet className="h-3.5 w-3.5" />
            <span>Payments</span>
            <span className="border border-current px-1.5 py-0.5 text-[10px]">
              {paymentMethods.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "people"}
            onClick={() => handleTabChange("people")}
            className={cn(
              "inline-flex items-center gap-2 border-2 px-4 py-2 font-mono text-xs font-black uppercase tracking-wider transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
              activeTab === "people"
                ? "border-black bg-[#fde047] text-black shadow-[3px_3px_0px_0px_#000] dark:border-zinc-600 dark:bg-[#facc15] dark:text-black dark:shadow-[3px_3px_0px_0px_#000]"
                : "border-black bg-white text-black hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#141416] dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
            )}
          >
            <Users className="h-3.5 w-3.5" />
            <span>People</span>
            <span className="border border-current px-1.5 py-0.5 text-[10px]">
              {accounts.length}
            </span>
          </button>
        </div>

        {isEditMode && (
          <div>
            {activeTab === "payments" ? <PaymentMethodForm /> : <AccountForm />}
          </div>
        )}
      </div>

      {/* PAYMENTS TAB */}
      {activeTab === "payments" && (
        <section className="space-y-6">
          <div className="border-2 border-black bg-white p-6 shadow-[5px_5px_0px_0px_#000] dark:border-zinc-700 dark:bg-[#141416] dark:shadow-[5px_5px_0px_0px_#000]">
            <h2 className="font-mono text-lg font-black uppercase tracking-tight">
              Payment Methods
            </h2>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              Check balances and manage your Bank, Cash, and Card sources.
            </p>
          </div>

          {paymentMethods.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 border-2 border-dashed border-black bg-white py-20 text-center dark:border-zinc-700 dark:bg-[#141416]">
              <div className="flex h-16 w-16 items-center justify-center border-2 border-black bg-[#fde047] text-black dark:border-zinc-600 dark:bg-[#1e1b0a] dark:text-[#facc15]">
                <Wallet className="h-8 w-8" />
              </div>
              <p className="font-mono text-sm font-bold uppercase text-muted-foreground">
                No payment methods added yet.
              </p>
              {isEditMode && <PaymentMethodForm />}
            </div>
          ) : (
            <div className="overflow-hidden border-2 border-black bg-white shadow-[6px_6px_0px_0px_#000] dark:border-zinc-700 dark:bg-[#141416] dark:shadow-[6px_6px_0px_0px_#000]">
              <Table>
                <TableHeader>
                  <TableRow className="border-b-2 border-black bg-zinc-100 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#1c1c1f] dark:hover:bg-[#1c1c1f]">
                    <TableHead className="font-mono text-[11px] font-black uppercase tracking-widest text-black dark:text-zinc-300">
                      Method
                    </TableHead>
                    <TableHead className="w-[100px] font-mono text-[11px] font-black uppercase tracking-widest text-black dark:text-zinc-300">
                      Status
                    </TableHead>
                    {isEditMode && <TableHead className="w-[80px]"></TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paymentMethods.map((pm) => {
                    return (
                      <TableRow
                        key={pm.id}
                        className="h-14 border-b border-black/15 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/40"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center border-2 border-black bg-zinc-100 text-black dark:border-zinc-700 dark:bg-[#1c1c1f] dark:text-zinc-200">
                              <Wallet className="h-4 w-4" />
                            </div>
                            <span className="font-mono text-xs font-black uppercase tracking-wider">
                              {pm.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="border-2 border-black bg-emerald-300 px-2 py-0.5 font-mono text-[10px] font-black uppercase text-black dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-400">
                            Active
                          </span>
                        </TableCell>
                        {isEditMode && (
                          <TableCell>
                            <div className="flex items-center justify-end">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={deletingId === pm.id}
                                onClick={() => handleDeletePaymentMethod(pm)}
                                aria-label={`Delete ${pm.name}`}
                                className="h-8 w-8 border-2 border-black bg-white p-0 text-black hover:bg-rose-400 dark:border-zinc-700 dark:bg-[#1c1c1f] dark:text-rose-400 dark:hover:border-rose-500/50 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                              >
                                <Trash className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </section>
      )}

      {/* PEOPLE TAB */}
      {activeTab === "people" && (
        <section className="space-y-6">
          <div className="border-2 border-black bg-white p-6 shadow-[5px_5px_0px_0px_#000] dark:border-zinc-700 dark:bg-[#141416] dark:shadow-[5px_5px_0px_0px_#000]">
            <h2 className="font-mono text-lg font-black uppercase tracking-tight">
              {accounts.length}{" "}
              {accounts.length === 1 ? "Person" : "People"}
            </h2>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              Manage everyone you interact with financially.
            </p>
          </div>

          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="SEARCH PEOPLE BY NAME..."
              className="h-11 w-full border-2 border-black bg-white pl-10 pr-4 font-mono text-xs font-bold uppercase outline-none transition-shadow focus:shadow-[3px_3px_0px_0px_#000] dark:border-zinc-700 dark:bg-[#141416] dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:shadow-[3px_3px_0px_0px_#000]"
            />
          </div>

          {filteredAccounts.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 border-2 border-dashed border-black bg-white py-20 text-center dark:border-zinc-700 dark:bg-[#141416]">
              <div className="flex h-16 w-16 items-center justify-center border-2 border-black bg-[#fde047] text-black dark:border-zinc-600 dark:bg-[#1e1b0a] dark:text-[#facc15]">
                <UserCircle className="h-8 w-8" />
              </div>
              <p className="font-mono text-sm font-bold uppercase text-muted-foreground">
                {searchQuery
                  ? `No people match "${searchQuery}"`
                  : "No people added yet."}
              </p>
              {isEditMode && !searchQuery && <AccountForm />}
            </div>
          ) : (
            <div className="overflow-hidden border-2 border-black bg-white shadow-[6px_6px_0px_0px_#000] dark:border-zinc-700 dark:bg-[#141416] dark:shadow-[6px_6px_0px_0px_#000]">
              <Table>
                <TableHeader>
                  <TableRow className="border-b-2 border-black bg-zinc-100 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#1c1c1f] dark:hover:bg-[#1c1c1f]">
                    <TableHead className="font-mono text-[11px] font-black uppercase tracking-widest text-black dark:text-zinc-300">
                      Person
                    </TableHead>
                    <TableHead className="hidden font-mono text-[11px] font-black uppercase tracking-widest text-black dark:text-zinc-300 sm:table-cell">
                      Notes
                    </TableHead>
                    <TableHead className="font-mono text-[11px] font-black uppercase tracking-widest text-black dark:text-zinc-300">
                      Net Balance
                    </TableHead>
                    {isEditMode && <TableHead className="w-[100px]"></TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAccounts.map((acc) => {
                    const balance = Number(acc.balance);
                    const isPositive = balance >= 0;

                    return (
                      <TableRow
                        key={acc.id}
                        className="h-14 border-b border-black/15 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/40"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center border-2 border-black bg-zinc-100 font-mono text-xs font-black uppercase text-black dark:border-zinc-700 dark:bg-[#1c1c1f] dark:text-zinc-100">
                              {acc.name[0]}
                            </div>
                            <span className="font-mono text-xs font-black uppercase tracking-wider">
                              {acc.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden max-w-[260px] truncate font-mono text-xs text-muted-foreground sm:table-cell">
                          {acc.description || "-"}
                        </TableCell>
                        <TableCell>
                          <div className="inline-flex items-center gap-2">
                            <span
                              className={cn(
                                "font-mono text-sm font-black tracking-tight tabular-nums",
                                isPositive
                                  ? "text-emerald-700 dark:text-emerald-400"
                                  : "text-rose-700 dark:text-rose-400",
                              )}
                            >
                              {isPositive ? "+" : "-"}DZD {formatAmount(balance)}
                            </span>
                            <span
                              className={cn(
                                "inline-flex h-6 w-6 items-center justify-center border-2 border-black text-black",
                                isPositive
                                  ? "bg-emerald-300 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-400"
                                  : "bg-rose-300 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-400",
                              )}
                            >
                              {isPositive ? (
                                <ArrowDownLeft className="h-3 w-3" strokeWidth={2.5} />
                              ) : (
                                <ArrowUpRight className="h-3 w-3" strokeWidth={2.5} />
                              )}
                            </span>
                          </div>
                        </TableCell>
                        {isEditMode && (
                          <TableCell>
                            <div className="flex items-center justify-end gap-1.5">
                              <AccountForm
                                account={{
                                  id: acc.id,
                                  name: acc.name,
                                  description: acc.description,
                                }}
                                trigger={
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    aria-label={`Edit ${acc.name}`}
                                    className="h-8 w-8 border-2 border-black bg-white p-0 text-black hover:bg-sky-300 dark:border-zinc-700 dark:bg-[#1c1c1f] dark:text-sky-400 dark:hover:border-sky-500/50 dark:hover:bg-sky-500/15 dark:hover:text-sky-300"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </Button>
                                }
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={deletingId === acc.id}
                                onClick={() => handleDeleteAccount(acc)}
                                aria-label={`Delete ${acc.name}`}
                                className="h-8 w-8 border-2 border-black bg-white p-0 text-black hover:bg-rose-400 dark:border-zinc-700 dark:bg-[#1c1c1f] dark:text-rose-400 dark:hover:border-rose-500/50 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                              >
                                <Trash className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
