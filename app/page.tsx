import {
  SentIcon,
  Wallet01Icon,
  UserGroupIcon,
  TransactionIcon,
  MoneyReceive01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownLeft, UserPlus, ImageIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { getTransactions } from "@/lib/db/transactions-actions";
import { getAccounts } from "@/lib/db/accounts-actions";
import { getPaymentMethods } from "@/lib/db/payment-methods-actions";
import { TransactionForm } from "@/app/transactions/components/transaction-form";
import { GlobalHeader } from "@/components/global-header";

type CurrencyCode = "DZD" | "EUR" | "USD" | "USDT" | "OTHER";

export const dynamic = "force-dynamic";

const CURRENCY_ORDER: CurrencyCode[] = ["DZD", "EUR", "USD", "USDT", "OTHER"];

function formatMoney(amount: number, currency: string) {
  return `${currency} ${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getOrderedCurrencyEntries(values: Map<string, number>) {
  return [...values.entries()]
    .filter(([, amount]) => Math.abs(amount) > 0.004)
    .sort(([currencyA], [currencyB]) => {
      const indexA = CURRENCY_ORDER.indexOf(currencyA as CurrencyCode);
      const indexB = CURRENCY_ORDER.indexOf(currencyB as CurrencyCode);

      if (indexA === -1 && indexB === -1) {
        return currencyA.localeCompare(currencyB);
      }

      if (indexA === -1) {
        return 1;
      }

      if (indexB === -1) {
        return -1;
      }

      return indexA - indexB;
    });
}

function CurrencyBreakdown({
  entries,
  emptyLabel,
  tone = "neutral",
}: {
  entries: Array<[string, number]>;
  emptyLabel: string;
  tone?: "neutral" | "positive" | "negative";
}) {
  if (entries.length === 0) {
    return <div className="text-sm text-muted-foreground">{emptyLabel}</div>;
  }

  return (
    <div className="space-y-2">
      {entries.map(([currency, amount]) => (
        <div key={currency} className="flex items-center justify-between gap-3">
          <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            {currency}
          </span>
          <span
            className={cn(
              "text-lg font-black tabular-nums tracking-tight",
              tone === "positive" && "text-emerald-600",
              tone === "negative" && "text-rose-600",
            )}
          >
            {tone === "positive" ? "+" : tone === "negative" ? "-" : ""}
            {formatMoney(Math.abs(amount), currency)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default async function Home() {
  const [transactions, accounts, paymentMethods] = await Promise.all([
    getTransactions(),
    getAccounts(),
    getPaymentMethods(),
  ]);

  const recentTransactions = transactions.slice(0, 5);
  const netByCurrency = new Map<string, number>();
  const receivableByCurrency = new Map<string, number>();
  const payableByCurrency = new Map<string, number>();
  const accountCurrencyBalances = new Map<string, Map<string, number>>();

  for (const transaction of transactions) {
    const amount = Number(transaction.amount);
    const signedAmount = transaction.type === "SEND" ? amount : -amount;

    netByCurrency.set(
      transaction.currency,
      (netByCurrency.get(transaction.currency) ?? 0) + signedAmount,
    );

    if (signedAmount > 0) {
      receivableByCurrency.set(
        transaction.currency,
        (receivableByCurrency.get(transaction.currency) ?? 0) + signedAmount,
      );
    } else if (signedAmount < 0) {
      payableByCurrency.set(
        transaction.currency,
        (payableByCurrency.get(transaction.currency) ?? 0) + Math.abs(signedAmount),
      );
    }

    const accountBalances =
      accountCurrencyBalances.get(transaction.accountId) ?? new Map<string, number>();

    accountBalances.set(
      transaction.currency,
      (accountBalances.get(transaction.currency) ?? 0) + signedAmount,
    );

    accountCurrencyBalances.set(transaction.accountId, accountBalances);
  }

  const topPositions = accounts
    .map((account) => {
      const currencyBalances = accountCurrencyBalances.get(account.id) ?? new Map<string, number>();
      const orderedBalances = getOrderedCurrencyEntries(currencyBalances);
      const magnitude = orderedBalances.reduce(
        (sum, [, amount]) => sum + Math.abs(amount),
        0,
      );

      return {
        ...account,
        balances: orderedBalances,
        magnitude,
      };
    })
    .sort((a, b) => b.magnitude - a.magnitude)
    .slice(0, 5);

  const netEntries = getOrderedCurrencyEntries(netByCurrency);
  const receivableEntries = getOrderedCurrencyEntries(receivableByCurrency);
  const payableEntries = getOrderedCurrencyEntries(payableByCurrency);

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] dark:bg-[#000000] selection:bg-primary/20">
      <GlobalHeader
        rightComponent={
          <TransactionForm accounts={accounts} paymentMethods={paymentMethods} />
        }
      />

      <main className="container mx-auto max-w-5xl flex-1 px-6 py-10">
        <div className="flex flex-col gap-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
              <p className="mt-1 text-muted-foreground">
                Check your pending balances and manage debts by currency.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border bg-white px-4 py-2 text-sm text-muted-foreground dark:bg-zinc-900">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              All systems operational
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="overflow-hidden rounded-3xl border-none bg-white shadow-none ring-1 ring-border dark:bg-[#09090B] lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Net Position
                </CardTitle>
                <div className="flex items-center justify-center rounded-2xl bg-primary/5 p-3 text-primary">
                  <HugeiconsIcon icon={Wallet01Icon} size={20} />
                </div>
              </CardHeader>
              <CardContent>
                <CurrencyBreakdown
                  entries={netEntries}
                  emptyLabel="No balances yet."
                />
                <p className="mt-3 text-xs text-muted-foreground opacity-80">
                  Net receivable or payable split by transaction currency.
                </p>
              </CardContent>
            </Card>

            <Card className="overflow-hidden rounded-3xl border-none bg-white shadow-none ring-1 ring-border dark:bg-[#09090B]">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Receivable
                </CardTitle>
                <div className="flex items-center justify-center rounded-2xl bg-primary/5 p-3 text-primary">
                  <HugeiconsIcon icon={MoneyReceive01Icon} size={20} />
                </div>
              </CardHeader>
              <CardContent>
                <CurrencyBreakdown
                  entries={receivableEntries}
                  emptyLabel="No receivables yet."
                  tone="positive"
                />
              </CardContent>
            </Card>

            <Card className="overflow-hidden rounded-3xl border-none bg-white shadow-none ring-1 ring-border dark:bg-[#09090B]">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Payable
                </CardTitle>
                <div className="flex items-center justify-center rounded-2xl bg-primary/5 p-3 text-primary">
                  <HugeiconsIcon icon={SentIcon} size={20} />
                </div>
              </CardHeader>
              <CardContent>
                <CurrencyBreakdown
                  entries={payableEntries}
                  emptyLabel="No payables yet."
                  tone="negative"
                />
              </CardContent>
            </Card>

            <Card className="overflow-hidden rounded-3xl border-none bg-white shadow-none ring-1 ring-border dark:bg-[#09090B] sm:col-span-2 lg:col-span-4">
              <CardContent className="flex items-center justify-between gap-4 p-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Total Connections
                  </p>
                  <p className="mt-1 text-3xl font-bold tracking-tight">
                    {accounts.length.toString()}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground opacity-80">
                    People you currently track across all currencies.
                  </p>
                </div>
                <div className="flex items-center justify-center rounded-2xl bg-primary/5 p-3 text-primary">
                  <HugeiconsIcon icon={UserGroupIcon} size={20} />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-10 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HugeiconsIcon
                    icon={TransactionIcon}
                    size={22}
                    className="text-zinc-400"
                  />
                  <h3 className="text-xl font-semibold">Recent Transactions</h3>
                </div>
                <Link
                  href="/transactions"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  View full history
                </Link>
              </div>

              <div className="grid gap-4">
                {recentTransactions.length === 0 ? (
                  <div className="rounded-3xl border-2 border-dashed bg-white py-20 text-center dark:bg-zinc-900/50">
                    <p className="text-muted-foreground">No transactions yet.</p>
                  </div>
                ) : (
                  recentTransactions.map((tx) => (
                    <Card
                      key={tx.id}
                      className="group overflow-hidden rounded-3xl border-none bg-white shadow-none ring-1 ring-border transition-all hover:ring-primary/20 dark:bg-[#09090B]"
                    >
                      <CardContent className="flex items-center justify-between p-5">
                        <div className="flex items-center gap-5">
                          <div
                            className={cn(
                              "flex h-14 w-14 items-center justify-center rounded-2xl transition-transform group-hover:scale-105",
                              tx.type === "RECEIVE"
                                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10"
                                : "bg-rose-50 text-rose-600 dark:bg-rose-500/10",
                            )}
                          >
                            {tx.type === "RECEIVE" ? (
                              <ArrowDownLeft size={24} />
                            ) : (
                              <ArrowUpRight size={24} />
                            )}
                          </div>
                          <div>
                            <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                              {tx.account?.name || "Deleted Account"}
                            </p>
                            <div className="mt-0.5 flex items-center gap-2">
                              <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-bold uppercase text-muted-foreground dark:bg-zinc-800">
                                {tx.paymentMethod.name}
                              </span>
                              <span className="h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                              <span className="text-[12px] font-medium uppercase text-zinc-400 dark:text-zinc-500">
                                {new Date(tx.date).toLocaleDateString(undefined, {
                                  month: "short",
                                  day: "numeric",
                                })}
                              </span>
                              {tx.attachmentUrl && (
                                <span className="flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-600 dark:bg-blue-500/10">
                                  <ImageIcon size={10} /> PROOF
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p
                            className={cn(
                              "text-xl font-black tabular-nums tracking-tighter",
                              tx.type === "RECEIVE"
                                ? "text-emerald-600"
                                : "text-rose-600",
                            )}
                          >
                            {tx.type === "RECEIVE" ? "+" : "-"}
                            {formatMoney(Number(tx.amount), tx.currency)}
                          </p>
                          <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-600">
                            {tx.type === "RECEIVE" ? "Received" : "Sent"}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Top Positions</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  asChild
                  className="h-8 rounded-full text-xs"
                >
                  <Link href="/people">
                    <UserPlus className="mr-1 h-3 w-3" /> Add Person
                  </Link>
                </Button>
              </div>

              <Card className="overflow-hidden rounded-3xl border-none bg-white shadow-none ring-1 ring-border dark:bg-[#09090B]">
                <div className="divide-y divide-zinc-100 dark:divide-zinc-900">
                  {topPositions.map((person) => (
                    <div
                      key={person.id}
                      className="group flex items-start justify-between gap-4 p-5 transition-colors hover:bg-zinc-50 dark:hover:bg-white/5"
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={cn(
                            "flex h-11 w-11 items-center justify-center rounded-2xl border border-zinc-100 bg-gradient-to-tr font-bold text-zinc-900 shadow-sm dark:border-white/10 dark:text-zinc-50",
                            person.balances.some(([, amount]) => amount >= 0)
                              ? "from-emerald-500/20 to-emerald-500/5"
                              : "from-rose-500/20 to-rose-500/5",
                          )}
                        >
                          {person.name[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-zinc-900 transition-colors group-hover:text-primary dark:text-zinc-100">
                            {person.name}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {person.balances.length === 0 ? (
                              <span className="text-xs text-muted-foreground">
                                No recorded balances
                              </span>
                            ) : (
                              person.balances.map(([currency, amount]) => (
                                <span
                                  key={`${person.id}-${currency}`}
                                  className={cn(
                                    "rounded-full px-2.5 py-1 text-xs font-bold tabular-nums",
                                    amount >= 0
                                      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10"
                                      : "bg-rose-50 text-rose-600 dark:bg-rose-500/10",
                                  )}
                                >
                                  {amount >= 0 ? "+" : "-"}
                                  {formatMoney(Math.abs(amount), currency)}
                                </span>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {accounts.length === 0 && (
                    <div className="p-10 text-center text-sm text-muted-foreground">
                      No active accounts.
                    </div>
                  )}
                </div>
                <div className="flex justify-center bg-zinc-50/50 p-4 dark:bg-white/5">
                  <Button
                    variant="ghost"
                    asChild
                    className="w-full rounded-2xl py-6 text-sm font-medium"
                  >
                    <Link href="/people">Manage all people</Link>
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
