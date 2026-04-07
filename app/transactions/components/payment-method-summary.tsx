"use client";

import * as React from "react";
import { SelectMany, SelectOption } from "@/components/select-many";
import { HugeiconsIcon } from "@hugeicons/react";
import { TransactionIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { LayoutGrid, List } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface PaymentMethod {
  id: string;
  name: string;
  balance: string;
}

interface PaymentMethodSummaryProps {
  leftComponent: React.ReactElement;
  paymentMethods: PaymentMethod[];
}

function formatTransactionAmount(amount: string, currency: string) {
  return `${currency} ${Number(amount).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function PaymentMethodSummary({
  leftComponent,
  paymentMethods,
}: PaymentMethodSummaryProps) {
  const LOCAL_STORAGE_KEY = "debt-tracker-selected-payment-methods";
  const VIEW_STORAGE_KEY = "payment-method-summary-view-mode";
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [viewMode, setViewMode] = React.useState<"grid" | "table">("grid");
  const [isLoaded, setIsLoaded] = React.useState(false);

  // Load from localStorage on mount
  React.useEffect(() => {
    const savedSelected = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedSelected) {
      try {
        const parsed = JSON.parse(savedSelected);
        if (Array.isArray(parsed)) setSelectedIds(parsed);
      } catch (e) {
        console.error("Failed to parse saved payment methods", e);
      }
    }

    const savedView = localStorage.getItem(VIEW_STORAGE_KEY);
    if (savedView === "grid" || savedView === "table") {
      setViewMode(savedView);
    }

    setIsLoaded(true);
  }, []);

  // Save to localStorage when states change
  React.useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(selectedIds));
    }
  }, [selectedIds, isLoaded]);

  React.useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(VIEW_STORAGE_KEY, viewMode);
    }
  }, [viewMode, isLoaded]);

  // Don't render until loaded to prevent flash of empty state or incorrect initial selection
  if (!isLoaded) return null;

  const options: SelectOption[] = paymentMethods.map((pm) => ({
    label: pm.name,
    value: pm.id,
  }));

  const filteredMethods = paymentMethods.filter((pm) =>
    selectedIds.includes(pm.id),
  );

  const totalBalance = filteredMethods.reduce(
    (acc, pm) => acc + Number(pm.balance),
    0,
  );

  return (
    <div className="bg-transparent space-y-6 py-2 pb-0">
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="flex gap-4 flex-1">{leftComponent}</div>

        <div className="w-full sm:w-[280px]">
          <SelectMany
            options={options}
            value={selectedIds}
            onValueChange={setSelectedIds}
            placeholder="Filter methods..."
          />
        </div>
        <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl">
          <button
            onClick={() => setViewMode("grid")}
            className={cn(
              "p-1.5 rounded-lg transition-all",
              viewMode === "grid"
                ? "bg-white dark:bg-zinc-700 shadow-sm text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <LayoutGrid size={14} />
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
            <List size={14} />
          </button>
        </div>
      </div>

      {filteredMethods.length === 0 ? (
        <div className="py-10 border-2 border-dashed border-zinc-100 dark:border-zinc-800 rounded-2xl flex flex-col items-center justify-center text-center">
          <p className="text-xs text-muted-foreground">
            No payment methods selected to show.
          </p>
          <button
            onClick={() => setSelectedIds(paymentMethods.map((pm) => pm.id))}
            className="mt-2 text-xs font-bold text-primary hover:underline"
          >
            Show All
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-sans">
          {filteredMethods.map((pm) => (
            <div
              key={pm.id}
              className="group flex flex-col p-5 rounded-2xl border border-border bg-transparent hover:border-primary/50 transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest group-hover:text-primary transition-colors">
                  {pm.name}
                </span>
              </div>
              <span className="text-xl font-black tracking-tight tabular-nums">
                {formatTransactionAmount(pm.balance, "DZD")}
              </span>
            </div>
          ))}

          {/* Total Card */}
          <div className="group flex flex-col p-5 rounded-2xl border border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-bold text-primary uppercase tracking-widest">
                Total Combined
              </span>
            </div>
            <span className="text-xl font-black tracking-tight tabular-nums text-primary">
              {formatTransactionAmount(totalBalance.toString(), "DZD")}
            </span>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#09090B] rounded-2xl ring-1 ring-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-b">
                <TableHead>Payment Method</TableHead>
                <TableHead className="text-right">Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMethods.map((pm) => (
                <TableRow key={pm.id} className="h-12">
                  <TableCell className="font-bold uppercase text-[10px] tracking-widest">
                    {pm.name}
                  </TableCell>
                  <TableCell className="text-right tabular-nums font-bold tracking-tight text-sm">
                    {formatTransactionAmount(pm.balance, "DZD")}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-primary/5 hover:bg-primary/5">
                <TableCell className="font-bold uppercase text-[10px] tracking-widest text-primary">
                  Total Combined
                </TableCell>
                <TableCell className="text-right tabular-nums font-bold tracking-tight text-sm text-primary">
                  {formatTransactionAmount(totalBalance.toString(), "DZD")}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
