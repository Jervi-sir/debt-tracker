"use client";

import * as React from "react";
import { DeleteTransactionButton } from "@/app/transactions/components/delete-transaction-button";
import { TransactionForm } from "@/app/transactions/components/transaction-form";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deleteTransaction } from "@/lib/db/transactions-actions";
import { cn } from "@/lib/utils";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  FileText,
  ImageIcon,
  LayoutGrid,
  List,
  Pencil,
} from "lucide-react";

export const TransactionTable = ({
  filteredTransactions,
  selectedAccount,
  accounts,
  paymentMethods,
}: {
  filteredTransactions: any;
  selectedAccount: any;
  accounts: any;
  paymentMethods: any;
}) => {
  const STORAGE_KEY = "transaction-table-view-mode";
  const [viewMode, setViewMode] = React.useState<"cards" | "table">("cards");
  const [isLoaded, setIsLoaded] = React.useState(false);

  React.useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "table" || saved === "cards") {
      setViewMode(saved);
    }
    setIsLoaded(true);
  }, []);

  React.useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, viewMode);
    }
  }, [viewMode, isLoaded]);

  if (!isLoaded) return null;

  function formatTransactionAmount(amount: string, currency: string) {
    return `${currency} ${Number(amount).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  const EmptyState = () => (
    <div className="py-20 text-center space-y-4">
      <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
        <FileText size={40} />
      </div>
      <h3 className="text-xl font-bold">
        {selectedAccount
          ? `No transactions for ${selectedAccount.name}`
          : "No transactions recorded"}
      </h3>
      <p className="text-muted-foreground max-w-xs mx-auto">
        {selectedAccount
          ? "Try another account or record a new transaction for this person."
          : "Start recording your debt history by adding a new transaction."}
      </p>
      <TransactionForm
        accounts={accounts}
        paymentMethods={paymentMethods}
        defaultAccountId={selectedAccount?.id}
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest px-4">
          All Transactions
        </div>
        <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl">
          <button
            onClick={() => setViewMode("cards")}
            className={cn(
              "p-1.5 rounded-lg transition-all",
              viewMode === "cards"
                ? "bg-white dark:bg-zinc-700 shadow-sm text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <LayoutGrid size={16} />
          </button>
          <button
            onClick={() => setViewMode("table")}
            className={cn(
              "p-1.5 rounded-lg transition-all",
              viewMode === "table"
                ? "bg-white dark:bg-zinc-700 shadow-sm text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {filteredTransactions.length === 0 ? (
        <EmptyState />
      ) : viewMode === "cards" ? (
        <div className="space-y-4">
          {filteredTransactions.map((tx: any) => (
            <div
              key={tx.id}
              className="group bg-white dark:bg-[#09090B] flex items-center px-4 py-6 rounded-3xl ring-1 ring-border hover:ring-primary/40 transition-all cursor-pointer relative overflow-hidden"
            >
              <div className="flex-[2] flex items-center gap-4">
                <div
                  className={cn(
                    "h-12 w-12 rounded-2xl flex items-center justify-center border",
                    tx.type === "RECEIVE"
                      ? "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10 dark:border-emerald-500/10"
                      : "bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-500/10 dark:border-rose-500/10",
                  )}
                >
                  {tx.type === "RECEIVE" ? (
                    <ArrowDownLeft size={20} />
                  ) : (
                    <ArrowUpRight size={20} />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-md font-bold text-muted-foreground uppercase py-0.5 px-1.5 bg-zinc-100 dark:bg-zinc-800 rounded">
                      {tx.paymentMethod.name}
                    </p>
                    <p className="font-bold text-sm leading-none">
                      {tx.account.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {tx.note || ""}
                    </p>
                    {tx.attachmentUrl && (
                      <a
                        href={tx.attachmentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 text-[10px] bg-blue-50 text-blue-600 dark:bg-blue-500/10 py-1 px-2 rounded-full font-bold hover:underline"
                      >
                        <ImageIcon size={10} /> PROOF
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex-1 hidden sm:flex items-center gap-2 text-muted-foreground">
                <CalendarDays className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {new Date(tx.date).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>

              <div className="flex-1 text-right">
                <p
                  className={cn(
                    "text-xl font-black tabular-nums tracking-tighter",
                    tx.type === "RECEIVE"
                      ? "text-emerald-600"
                      : "text-rose-600",
                  )}
                >
                  {tx.type === "RECEIVE" ? "+" : "-"}
                  {formatTransactionAmount(tx.amount, tx.currency)}
                </p>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">
                  {tx.type}
                </span>
              </div>

              <div className="ml-4 flex w-24 items-center justify-end gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                <TransactionForm
                  accounts={accounts}
                  paymentMethods={paymentMethods}
                  mode="edit"
                  transaction={{
                    id: tx.id,
                    accountId: tx.accountId,
                    accountName: tx.account.name,
                    paymentMethodId: tx.paymentMethodId,
                    amount: tx.amount,
                    currency: tx.currency,
                    type: tx.type,
                    note: tx.note,
                    attachmentUrl: tx.attachmentUrl,
                    date: tx.date,
                  }}
                  trigger={
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-9 w-9 rounded-full p-0 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-500/20"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  }
                />
                <DeleteTransactionButton
                  action={async () => {
                    await deleteTransaction(tx.id);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#09090B] rounded-3xl ring-1 ring-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-b">
                <TableHead className="w-[100px]">Type</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Account</TableHead>
                <TableHead className="hidden md:table-cell">Note</TableHead>
                <TableHead className="hidden sm:table-cell">Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="w-[100px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.map((tx: any) => (
                <TableRow key={tx.id} className="group h-16">
                  <TableCell>
                    <div
                      className={cn(
                        "h-8 w-8 rounded-lg flex items-center justify-center border",
                        tx.type === "RECEIVE"
                          ? "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10 dark:border-emerald-500/10"
                          : "bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-500/10 dark:border-rose-500/10",
                      )}
                    >
                      {tx.type === "RECEIVE" ? (
                        <ArrowDownLeft size={14} />
                      ) : (
                        <ArrowUpRight size={14} />
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase py-0.5 px-1.5 bg-zinc-100 dark:bg-zinc-800 rounded">
                      {tx.paymentMethod.name}
                    </span>
                  </TableCell>
                  <TableCell className="font-bold">{tx.account.name}</TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground max-w-[200px] truncate">
                    <div className="flex items-center gap-2">
                      {tx.note || "-"}
                      {tx.attachmentUrl && (
                        <a
                          href={tx.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600"
                        >
                          <ImageIcon size={14} />
                        </a>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-muted-foreground">
                    {new Date(tx.date).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                  </TableCell>
                  <TableCell className="text-right tabular-nums font-black tracking-tight">
                    <span
                      className={
                        tx.type === "RECEIVE"
                          ? "text-emerald-600"
                          : "text-rose-600"
                      }
                    >
                      {tx.type === "RECEIVE" ? "+" : "-"}
                      {formatTransactionAmount(tx.amount, tx.currency)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <TransactionForm
                        accounts={accounts}
                        paymentMethods={paymentMethods}
                        mode="edit"
                        transaction={{
                          id: tx.id,
                          accountId: tx.accountId,
                          accountName: tx.account.name,
                          paymentMethodId: tx.paymentMethodId,
                          amount: tx.amount,
                          currency: tx.currency,
                          type: tx.type,
                          note: tx.note,
                          attachmentUrl: tx.attachmentUrl,
                          date: tx.date,
                        }}
                        trigger={
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 rounded-full p-0 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-500/20"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        }
                      />
                      <DeleteTransactionButton
                        action={async () => {
                          await deleteTransaction(tx.id);
                        }}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};
