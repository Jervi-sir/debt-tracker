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
    <div className="bg-transparent pb-0">
      <div className="flex flex-col sm:flex-row items-center ">
        <div className="flex min-w-0 w-full sm:w-auto sm:flex-1">{leftComponent}</div>

        {/* <div className="w-full sm:w-[280px]">
          <SelectMany
            options={options}
            value={selectedIds}
            onValueChange={setSelectedIds}
            placeholder="Filter methods..."
          />
        </div> */}
        {/* <div className="flex border-2 border-black bg-white p-1 dark:border-zinc-700 dark:bg-[#141416]">
          <button
            onClick={() => setViewMode("grid")}
            className={cn(
              "p-1.5 transition-all",
              viewMode === "grid"
                ? "bg-black text-white dark:bg-[#facc15] dark:text-black"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800",
            )}
          >
            <LayoutGrid size={14} />
          </button>
          <button
            onClick={() => setViewMode("table")}
            className={cn(
              "p-1.5 transition-all",
              viewMode === "table"
                ? "bg-black text-white dark:bg-[#facc15] dark:text-black"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800",
            )}
          >
            <List size={14} />
          </button>
        </div> */}
      </div>

      {filteredMethods.length === 0 ? (
        <></>
        // <div className="flex flex-col items-center justify-center border-2 border-dashed border-black bg-white py-10 text-center dark:border-zinc-700 dark:bg-[#141416]">
        //   <p className="font-mono text-xs font-bold uppercase text-muted-foreground">
        //     No payment methods selected to show.
        //   </p>
        //   <button
        //     onClick={() => setSelectedIds(paymentMethods.map((pm) => pm.id))}
        //     className="mt-3 border-2 border-black bg-[#fde047] px-3 py-1 font-mono text-xs font-black uppercase text-black shadow-[3px_3px_0px_0px_#000] transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none dark:border-zinc-600 dark:bg-[#facc15] dark:shadow-[3px_3px_0px_0px_#000]"
        //   >
        //     Show All
        //   </button>
        // </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMethods.map((pm) => (
            <div
              key={pm.id}
              className="group flex flex-col border-2 border-black bg-white p-5 shadow-[4px_4px_0px_0px_#000] transition-all hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_0px_#000] dark:border-zinc-700 dark:bg-[#141416] dark:shadow-[4px_4px_0px_0px_#000] dark:hover:border-zinc-500"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[11px] font-black uppercase tracking-widest text-zinc-600 dark:text-zinc-400">
                  {pm.name}
                </span>
              </div>
              <span className="font-mono text-xl font-black tracking-tight tabular-nums">
                {formatTransactionAmount(pm.balance, "DZD")}
              </span>
            </div>
          ))}

          {/* Total Card */}
          <div className="group flex flex-col border-2 border-black bg-[#fde047] p-5 text-black shadow-[4px_4px_0px_0px_#000] dark:border-zinc-600 dark:bg-[#1e1b0a] dark:text-[#facc15] dark:shadow-[4px_4px_0px_0px_#000]">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[11px] font-black uppercase tracking-widest">
                Total Combined
              </span>
            </div>
            <span className="font-mono text-xl font-black tracking-tight tabular-nums">
              {formatTransactionAmount(totalBalance.toString(), "DZD")}
            </span>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden border-2 border-black bg-white shadow-[5px_5px_0px_0px_#000] dark:border-zinc-700 dark:bg-[#141416] dark:shadow-[5px_5px_0px_0px_#000]">
          <Table>
            <TableHeader>
              <TableRow className="border-b-2 border-black bg-zinc-100 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#1c1c1f] dark:hover:bg-[#1c1c1f]">
                <TableHead className="font-mono text-[11px] font-black uppercase tracking-widest text-black dark:text-zinc-300">
                  Payment Method
                </TableHead>
                <TableHead className="text-right font-mono text-[11px] font-black uppercase tracking-widest text-black dark:text-zinc-300">
                  Balance
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMethods.map((pm) => (
                <TableRow
                  key={pm.id}
                  className="h-12 border-b border-black/20 dark:border-zinc-800"
                >
                  <TableCell className="font-mono text-xs font-black uppercase tracking-wider">
                    {pm.name}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm font-black tracking-tight tabular-nums">
                    {formatTransactionAmount(pm.balance, "DZD")}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="border-t-2 border-black bg-[#fde047] text-black hover:bg-[#fde047] dark:border-zinc-700 dark:bg-[#1e1b0a] dark:text-[#facc15] dark:hover:bg-[#1e1b0a]">
                <TableCell className="font-mono text-xs font-black uppercase tracking-widest">
                  Total Combined
                </TableCell>
                <TableCell className="text-right font-mono text-sm font-black tracking-tight tabular-nums">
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
