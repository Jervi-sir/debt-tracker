"use client";

import { Fragment, useState } from "react";
import { DeleteTransactionButton } from "@/app/transactions/components/delete-transaction-button";
import { TransactionForm } from "@/app/transactions/components/transaction-form";
import { useEditMode } from "@/components/edit-mode-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  ImageIcon,
  Pencil,
} from "lucide-react";
import Image from "next/image";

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
  const { isEditMode } = useEditMode();
  const [previewGallery, setPreviewGallery] = useState<{
    urls: string[];
    index: number;
    title: string;
  } | null>(null);

  function formatTransactionAmount(amount: string | number, currency: string) {
    return `${currency} ${Math.abs(Number(amount)).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  const groupedByMonth = (() => {
    const groups = new Map<
      string,
      {
        key: string;
        label: string;
        timestamp: number;
        transactions: any[];
        totalsByCurrency: Record<string, number>;
      }
    >();

    for (const tx of filteredTransactions) {
      const date = new Date(tx.date);
      const year = date.getFullYear();
      const month = date.getMonth();
      const key = `${year}-${String(month + 1).padStart(2, "0")}`;

      if (!groups.has(key)) {
        groups.set(key, {
          key,
          label: date.toLocaleDateString(undefined, {
            month: "long",
            year: "numeric",
          }),
          timestamp: new Date(year, month, 1).getTime(),
          transactions: [],
          totalsByCurrency: {},
        });
      }

      const group = groups.get(key)!;
      group.transactions.push(tx);

      const signedAmount =
        tx.type === "RECEIVE" ? Number(tx.amount) : -Number(tx.amount);
      group.totalsByCurrency[tx.currency] =
        (group.totalsByCurrency[tx.currency] ?? 0) + signedAmount;
    }

    return Array.from(groups.values()).sort(
      (a, b) => b.timestamp - a.timestamp,
    );
  })();

  const EmptyState = () => (
    <div className="space-y-4 border-2 border-black bg-white py-20 text-center shadow-[6px_6px_0px_0px_#000] dark:border-zinc-700 dark:bg-[#141416] dark:shadow-[6px_6px_0px_0px_#000]">
      <div className="mx-auto flex h-20 w-20 items-center justify-center border-2 border-black bg-[#fde047] text-black shadow-[4px_4px_0px_0px_#000] dark:border-zinc-600 dark:bg-[#1e1b0a] dark:text-[#facc15] dark:shadow-[4px_4px_0px_0px_#000]">
        <FileText size={36} />
      </div>
      <h3 className="font-mono text-xl font-black uppercase tracking-tight">
        {selectedAccount
          ? `No transactions for ${selectedAccount.name}`
          : "No transactions recorded"}
      </h3>
      <p className="mx-auto max-w-xs font-mono text-xs text-muted-foreground">
        {selectedAccount
          ? "Try another account or record a new transaction for this person."
          : "Start recording your debt history by adding a new transaction."}
      </p>
      {isEditMode && (
        <TransactionForm
          accounts={accounts}
          paymentMethods={paymentMethods}
          defaultAccountId={selectedAccount?.id}
        />
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="border-2 border-black bg-black px-3 py-1 font-mono text-[11px] font-black uppercase tracking-widest text-white dark:border-zinc-700 dark:bg-[#1c1c1f] dark:text-[#facc15]">
          All Transactions
        </div>
      </div>

      {filteredTransactions.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {/* Mobile stacked table */}
          <div className="overflow-hidden border-2 border-black bg-white shadow-[5px_5px_0px_0px_#000] sm:hidden dark:border-zinc-700 dark:bg-[#141416] dark:shadow-[5px_5px_0px_0px_#000]">
            {groupedByMonth.map((group) => {
              const currencyEntries = Object.entries(group.totalsByCurrency);

              return (
                <div key={group.key}>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-y-2 border-black bg-[#fde047] px-3.5 py-2.5 text-black first:border-t-0 dark:border-zinc-700 dark:bg-[#1e1b0a] dark:text-[#facc15]">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-black uppercase tracking-widest">
                        {group.label}
                      </span>
                      <span className="border-2 border-black bg-white px-1.5 py-0.5 font-mono text-[10px] font-black uppercase text-black dark:border-zinc-600 dark:bg-[#141416] dark:text-zinc-200">
                        {group.transactions.length}{" "}
                        {group.transactions.length === 1 ? "tx" : "txs"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] font-black tracking-tight tabular-nums">
                      {currencyEntries.map(([currency, total]) => (
                        <span
                          key={currency}
                          className={cn(
                            "border-2 border-black px-1.5 py-0.5",
                            total >= 0
                              ? "bg-emerald-300 text-black dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-400"
                              : "bg-rose-300 text-black dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-400",
                          )}
                        >
                          {total >= 0 ? "+" : "-"}
                          {formatTransactionAmount(total, currency)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="divide-y divide-black/15 dark:divide-zinc-800">
                    {group.transactions.map((tx: any) => {
                      const proofUrls: string[] = [
                        ...(tx.attachmentUrl ? [tx.attachmentUrl] : []),
                        ...(Array.isArray(tx.extraAttachmentUrls)
                          ? tx.extraAttachmentUrls
                          : []),
                      ];

                      return (
                        <div
                          key={tx.id}
                          className="flex items-start justify-between gap-3 px-3.5 py-3"
                        >
                          {/* Left: Name + meta underneath */}
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <p className="truncate text-sm font-black uppercase tracking-tight">
                              {tx.account.name}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="border border-black/30 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-black dark:border-zinc-700 dark:bg-[#1c1c1f] dark:text-zinc-300">
                                {tx.paymentMethod.name}
                              </span>
                              <span className="font-mono text-[10px] font-bold uppercase text-zinc-500 dark:text-zinc-400">
                                {new Date(tx.date).toLocaleDateString(
                                  undefined,
                                  {
                                    month: "short",
                                    day: "numeric",
                                  },
                                )}
                              </span>
                            </div>
                            {tx.note && (
                              <p className="truncate font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                                {tx.note}
                              </p>
                            )}
                          </div>

                          {/* Right: Price + Actions underneath */}
                          <div className="flex shrink-0 flex-col items-end gap-2">
                            <span
                              className={cn(
                                "font-mono text-sm font-black tracking-tight tabular-nums",
                                tx.type === "RECEIVE"
                                  ? "text-emerald-700 dark:text-emerald-400"
                                  : "text-rose-700 dark:text-rose-400",
                              )}
                            >
                              {tx.type === "RECEIVE" ? "+" : "-"}
                              {formatTransactionAmount(tx.amount, tx.currency)}
                            </span>

                            {(proofUrls.length > 0 || isEditMode) && (
                              <div className="flex items-center gap-1.5">
                                {proofUrls.length > 0 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewGallery({
                                        urls: proofUrls,
                                        index: 0,
                                        title: tx.note || tx.account.name,
                                      })
                                    }
                                    aria-label="View proof images"
                                    className="inline-flex h-8 items-center gap-1 border-2 border-black bg-sky-300 px-1.5 text-black dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-400"
                                  >
                                    <ImageIcon size={12} />
                                    {proofUrls.length > 1 && (
                                      <span className="font-mono text-[10px] font-black leading-none">
                                        {proofUrls.length}
                                      </span>
                                    )}
                                  </button>
                                )}
                                {isEditMode && (
                                  <>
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
                                        extraAttachmentUrls:
                                          tx.extraAttachmentUrls ?? [],
                                        date: tx.date,
                                      }}
                                      trigger={
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-8 w-8 border-2 border-black bg-white p-0 text-black hover:bg-sky-300 dark:border-zinc-700 dark:bg-[#1c1c1f] dark:text-sky-400 dark:hover:border-sky-500/50 dark:hover:bg-sky-500/15 dark:hover:text-sky-300"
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
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-hidden border-2 border-black bg-white shadow-[6px_6px_0px_0px_#000] sm:block dark:border-zinc-700 dark:bg-[#141416] dark:shadow-[6px_6px_0px_0px_#000]">
          <Table>
            <TableHeader>
              <TableRow className="border-b-2 border-black bg-zinc-100 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#1c1c1f] dark:hover:bg-[#1c1c1f]">
                <TableHead className="font-mono text-[11px] font-black uppercase tracking-widest text-black dark:text-zinc-300">
                  Account
                </TableHead>
                <TableHead className="font-mono text-[11px] font-black uppercase tracking-widest text-black dark:text-zinc-300">
                  Amount
                </TableHead>
                <TableHead className="hidden font-mono text-[11px] font-black uppercase tracking-widest text-black dark:text-zinc-300 md:table-cell">
                  Note
                </TableHead>
                <TableHead className="hidden font-mono text-[11px] font-black uppercase tracking-widest text-black dark:text-zinc-300 sm:table-cell">
                  Date
                </TableHead>
                <TableHead className="w-[80px] font-mono text-[11px] font-black uppercase tracking-widest text-black dark:text-zinc-300">
                  Type
                </TableHead>
                <TableHead className="font-mono text-[11px] font-black uppercase tracking-widest text-black dark:text-zinc-300">
                  Method
                </TableHead>
                {isEditMode && <TableHead className="w-[100px]"></TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {groupedByMonth.map((group) => {
                const currencyEntries = Object.entries(group.totalsByCurrency);

                return (
                  <Fragment key={group.key}>
                    <TableRow className="border-y-2 border-black bg-[#fde047] text-black hover:bg-[#fde047] dark:border-zinc-700 dark:bg-[#1e1b0a] dark:text-[#facc15] dark:hover:bg-[#1e1b0a]">
                      <TableCell
                        colSpan={isEditMode ? 7 : 6}
                        className="px-4 py-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-xs font-black uppercase tracking-widest">
                              {group.label}
                            </span>
                            <span className="border-2 border-black bg-white px-2 py-0.5 font-mono text-[10px] font-black uppercase text-black dark:border-zinc-600 dark:bg-[#141416] dark:text-zinc-200">
                              {group.transactions.length}{" "}
                              {group.transactions.length === 1
                                ? "tx"
                                : "txs"}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-black tracking-tight tabular-nums">
                            {currencyEntries.map(([currency, total]) => (
                              <span
                                key={currency}
                                className={cn(
                                  "border-2 border-black px-2 py-0.5",
                                  total >= 0
                                    ? "bg-emerald-300 text-black dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-400"
                                    : "bg-rose-300 text-black dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-400",
                                )}
                              >
                                {total >= 0 ? "+" : "-"}
                                {formatTransactionAmount(total, currency)}
                              </span>
                            ))}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>

                    {group.transactions.map((tx: any) => {
                      const proofUrls: string[] = [
                        ...(tx.attachmentUrl ? [tx.attachmentUrl] : []),
                        ...(Array.isArray(tx.extraAttachmentUrls)
                          ? tx.extraAttachmentUrls
                          : []),
                      ];

                      return (
                        <TableRow
                          key={tx.id}
                          className="group h-16 border-b border-black/15 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/40"
                        >
                        <TableCell className="font-bold uppercase tracking-tight">
                          {tx.account.name}
                        </TableCell>
                        <TableCell className="font-mono font-black tracking-tight tabular-nums">
                          <span
                            className={
                              tx.type === "RECEIVE"
                                ? "text-emerald-700 dark:text-emerald-400"
                                : "text-rose-700 dark:text-rose-400"
                            }
                          >
                            {tx.type === "RECEIVE" ? "+" : "-"}
                            {formatTransactionAmount(tx.amount, tx.currency)}
                          </span>
                        </TableCell>
                        <TableCell className="hidden max-w-[220px] truncate text-zinc-600 dark:text-zinc-400 md:table-cell">
                          <div className="flex items-center gap-2">
                            <span className="truncate">{tx.note || "-"}</span>
                            {proofUrls.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewGallery({
                                    urls: proofUrls,
                                    index: 0,
                                    title: tx.note || tx.account.name,
                                  })
                                }
                                aria-label="View proof images"
                                className="inline-flex shrink-0 items-center gap-1 border-2 border-black bg-sky-300 px-1.5 py-1 text-black transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000] dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-400 dark:hover:shadow-[2px_2px_0px_0px_#000]"
                              >
                                <ImageIcon size={12} />
                                {proofUrls.length > 1 && (
                                  <span className="font-mono text-[10px] font-black leading-none">
                                    {proofUrls.length}
                                  </span>
                                )}
                              </button>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="hidden font-mono text-xs font-bold uppercase text-zinc-600 dark:text-zinc-400 sm:table-cell">
                          {new Date(tx.date).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </TableCell>
                        <TableCell>
                          <div
                            className={cn(
                              "flex h-8 w-8 items-center justify-center border-2 border-black text-black",
                              tx.type === "RECEIVE"
                                ? "bg-emerald-300 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-400"
                                : "bg-rose-300 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-400",
                            )}
                          >
                            {tx.type === "RECEIVE" ? (
                              <ArrowDownLeft size={14} strokeWidth={2.5} />
                            ) : (
                              <ArrowUpRight size={14} strokeWidth={2.5} />
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="border-2 border-black bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-black uppercase text-black dark:border-zinc-700 dark:bg-[#1c1c1f] dark:text-zinc-300">
                            {tx.paymentMethod.name}
                          </span>
                        </TableCell>
                        {isEditMode && (
                          <TableCell>
                            <div className="flex items-center justify-end gap-2">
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
                                  extraAttachmentUrls:
                                    tx.extraAttachmentUrls ?? [],
                                  date: tx.date,
                                }}
                                trigger={
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 border-2 border-black bg-white p-0 text-black hover:bg-sky-300 dark:border-zinc-700 dark:bg-[#1c1c1f] dark:text-sky-400 dark:hover:border-sky-500/50 dark:hover:bg-sky-500/15 dark:hover:text-sky-300"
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
                        )}
                      </TableRow>
                      );
                    })}
                  </Fragment>
                );
              })}
            </TableBody>
          </Table>
        </div>
        </>
      )}

      <Dialog
        open={Boolean(previewGallery)}
        onOpenChange={(open) => {
          if (!open) {
            setPreviewGallery(null);
          }
        }}
      >
        <DialogContent className="border-2 border-black bg-white p-4 shadow-[8px_8px_0px_0px_#000] dark:border-zinc-700 dark:bg-[#141416] dark:shadow-[8px_8px_0px_0px_#000] sm:max-w-2xl">
          <DialogHeader className="px-2">
            <DialogTitle className="flex items-center justify-between gap-4 pr-6 font-mono text-sm font-black uppercase tracking-wider">
              <div className="flex min-w-0 items-center gap-2">
                <span className="truncate">
                  {previewGallery?.title || "Proof"}
                </span>
                {previewGallery && previewGallery.urls.length > 1 && (
                  <span className="shrink-0 border-2 border-black bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-black text-black dark:border-zinc-600 dark:bg-[#1c1c1f] dark:text-zinc-200">
                    {previewGallery.index + 1} / {previewGallery.urls.length}
                  </span>
                )}
              </div>
              {previewGallery && (
                <a
                  href={previewGallery.urls[previewGallery.index]}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 border-2 border-black bg-[#fde047] px-2 py-1 font-mono text-[10px] font-black uppercase text-black transition-all hover:shadow-[2px_2px_0px_0px_#000] dark:border-zinc-600 dark:bg-[#facc15]"
                >
                  Open original <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </DialogTitle>
          </DialogHeader>
          {previewGallery && (
            <div className="space-y-3">
              <div className="relative h-[60vh] w-full overflow-hidden border-2 border-black bg-zinc-50 dark:border-zinc-700 dark:bg-[#0c0c0e]">
                <Image
                  src={previewGallery.urls[previewGallery.index]}
                  alt={previewGallery.title || "Transaction proof"}
                  fill
                  className="object-contain"
                />

                {previewGallery.urls.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous image"
                      onClick={() =>
                        setPreviewGallery((prev) =>
                          prev
                            ? {
                                ...prev,
                                index:
                                  (prev.index - 1 + prev.urls.length) %
                                  prev.urls.length,
                              }
                            : null,
                        )
                      }
                      className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center border-2 border-black bg-white text-black shadow-[2px_2px_0px_0px_#000] transition-colors hover:bg-[#fde047] dark:border-zinc-600 dark:bg-[#141416] dark:text-zinc-100 dark:hover:bg-[#facc15] dark:hover:text-black"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next image"
                      onClick={() =>
                        setPreviewGallery((prev) =>
                          prev
                            ? {
                                ...prev,
                                index: (prev.index + 1) % prev.urls.length,
                              }
                            : null,
                        )
                      }
                      className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center border-2 border-black bg-white text-black shadow-[2px_2px_0px_0px_#000] transition-colors hover:bg-[#fde047] dark:border-zinc-600 dark:bg-[#141416] dark:text-zinc-100 dark:hover:bg-[#facc15] dark:hover:text-black"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>

              {previewGallery.urls.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {previewGallery.urls.map((url, idx) => (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() =>
                        setPreviewGallery((prev) =>
                          prev ? { ...prev, index: idx } : null,
                        )
                      }
                      className={cn(
                        "relative h-14 w-14 shrink-0 overflow-hidden border-2 transition-all",
                        previewGallery.index === idx
                          ? "border-black shadow-[2px_2px_0px_0px_#000] dark:border-[#facc15]"
                          : "border-black/25 opacity-60 hover:opacity-100 dark:border-zinc-700",
                      )}
                    >
                      <Image
                        src={url}
                        alt={`Proof ${idx + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
