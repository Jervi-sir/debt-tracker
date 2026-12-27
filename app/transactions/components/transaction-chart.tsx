"use client";

import * as React from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

type ChartTransaction = {
  id: string;
  amount: string;
  currency: string;
  type: "SEND" | "RECEIVE";
  date: string | Date;
};

type Granularity = "week" | "month";

type Bucket = {
  key: string;
  label: string;
  fullLabel: string;
  timestamp: number;
  startDate: Date;
  endDate: Date;
  received: number;
  sent: number;
  count: number;
};

type ZoomState = {
  label: string;
  startDate: Date;
  endDate: Date;
  from: Granularity;
};

function startOfWeekMonday(date: Date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function startOfLocalDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function toDateKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatAmount(amount: number, currency: string) {
  return `${currency} ${Math.abs(amount).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatShortNumber(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000)
    return `${(value / 1_000).toFixed(value >= 10_000 ? 0 : 1)}K`;
  return value.toFixed(0);
}

export function TransactionChart({
  transactions,
}: {
  transactions: ChartTransaction[];
}) {
  const currencies = React.useMemo(() => {
    const set = new Set<string>();
    for (const tx of transactions) {
      set.add(tx.currency);
    }
    return Array.from(set);
  }, [transactions]);

  const [selectedCurrency, setSelectedCurrency] = React.useState<string>(
    currencies[0] ?? "DZD",
  );
  const [granularity, setGranularity] = React.useState<Granularity>("month");
  const [zoom, setZoom] = React.useState<ZoomState | null>(null);
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (currencies.length > 0 && !currencies.includes(selectedCurrency)) {
      setSelectedCurrency(currencies[0]);
    }
  }, [currencies, selectedCurrency]);

  // Reset zoom when switching account / transactions list changes significantly
  const activeCurrency = currencies.includes(selectedCurrency)
    ? selectedCurrency
    : (currencies[0] ?? "DZD");

  const buckets = React.useMemo<Bucket[]>(() => {
    const currencyTxs = transactions.filter(
      (tx) => tx.currency === activeCurrency,
    );

    if (zoom) {
      // Zoomed into a specific month or week -> show every day inside it
      const byDay = new Map<
        string,
        { received: number; sent: number; count: number }
      >();

      for (const tx of currencyTxs) {
        const d = startOfLocalDay(new Date(tx.date));
        if (d < zoom.startDate || d > zoom.endDate) continue;
        const key = toDateKey(d);
        const entry = byDay.get(key) ?? { received: 0, sent: 0, count: 0 };
        const amt = Number(tx.amount);
        if (tx.type === "RECEIVE") {
          entry.received += amt;
        } else {
          entry.sent += amt;
        }
        entry.count += 1;
        byDay.set(key, entry);
      }

      const days: Bucket[] = [];
      const cursor = new Date(zoom.startDate);
      while (cursor <= zoom.endDate) {
        const key = toDateKey(cursor);
        const entry = byDay.get(key);
        const dayDate = new Date(cursor);
        days.push({
          key,
          label:
            zoom.from === "week"
              ? dayDate.toLocaleDateString(undefined, {
                  weekday: "short",
                  day: "numeric",
                })
              : String(dayDate.getDate()),
          fullLabel: dayDate.toLocaleDateString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          timestamp: dayDate.getTime(),
          startDate: dayDate,
          endDate: dayDate,
          received: entry?.received ?? 0,
          sent: entry?.sent ?? 0,
          count: entry?.count ?? 0,
        });
        cursor.setDate(cursor.getDate() + 1);
      }

      return days;
    }

    const map = new Map<string, Bucket>();

    for (const tx of currencyTxs) {
      const date = new Date(tx.date);
      let key: string;
      let label: string;
      let fullLabel: string;
      let startDate: Date;
      let endDate: Date;

      if (granularity === "week") {
        startDate = startOfWeekMonday(date);
        endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 6);
        key = toDateKey(startDate);
        label = startDate.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        });
        fullLabel = `${startDate.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        })} – ${endDate.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}`;
      } else {
        const year = date.getFullYear();
        const month = date.getMonth();
        startDate = new Date(year, month, 1);
        endDate = new Date(year, month + 1, 0);
        key = `${year}-${String(month + 1).padStart(2, "0")}`;
        label = startDate.toLocaleDateString(undefined, {
          month: "short",
          year: "2-digit",
        });
        fullLabel = startDate.toLocaleDateString(undefined, {
          month: "long",
          year: "numeric",
        });
      }

      if (!map.has(key)) {
        map.set(key, {
          key,
          label,
          fullLabel,
          timestamp: startDate.getTime(),
          startDate,
          endDate,
          received: 0,
          sent: 0,
          count: 0,
        });
      }

      const bucket = map.get(key)!;
      const amt = Number(tx.amount);
      if (tx.type === "RECEIVE") {
        bucket.received += amt;
      } else {
        bucket.sent += amt;
      }
      bucket.count += 1;
    }

    return Array.from(map.values()).sort((a, b) => a.timestamp - b.timestamp);
  }, [transactions, activeCurrency, granularity, zoom]);

  if (transactions.length === 0 || buckets.length === 0) {
    return null;
  }

  const totalReceived = buckets.reduce((sum, b) => sum + b.received, 0);
  const totalSent = buckets.reduce((sum, b) => sum + b.sent, 0);

  const activeBucket =
    hoveredIndex !== null && buckets[hoveredIndex]
      ? buckets[hoveredIndex]
      : null;

  const displayReceived = activeBucket ? activeBucket.received : totalReceived;
  const displaySent = activeBucket ? activeBucket.sent : totalSent;
  const displayNet = displayReceived - displaySent;

  // SVG dimensions
  const width = 820;
  const height = 220;
  const padLeft = 52;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 30;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const maxValue = Math.max(
    ...buckets.flatMap((b) => [b.received, b.sent]),
    1,
  );
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  const slotW = innerW / buckets.length;
  const groupPad = Math.min(slotW * 0.2, 16);
  const barGap = buckets.length > 24 ? 1 : 4;
  const barW = Math.min(
    Math.max((slotW - groupPad * 2 - barGap) / 2, 2.5),
    36,
  );
  const getCenterX = (index: number) => padLeft + slotW * index + slotW / 2;

  const xTickIndices = (() => {
    const maxLabels = zoom && zoom.from === "month" ? 11 : 8;
    if (buckets.length <= maxLabels) {
      return buckets.map((_, i) => i);
    }
    const indices: number[] = [];
    for (let i = 0; i < maxLabels; i++) {
      indices.push(Math.round((i / (maxLabels - 1)) * (buckets.length - 1)));
    }
    return Array.from(new Set(indices));
  })();

  const handleBucketClick = (bucket: Bucket) => {
    if (zoom) return;

    setZoom({
      label: bucket.fullLabel,
      startDate: bucket.startDate,
      endDate: bucket.endDate,
      from: granularity,
    });
    setHoveredIndex(null);
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {zoom ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setZoom(null);
                  setHoveredIndex(null);
                }}
                className="inline-flex items-center gap-1.5 border-2 border-black bg-[#fde047] px-2.5 py-1 font-mono text-[11px] font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-none dark:border-zinc-600 dark:bg-[#facc15] dark:shadow-[2px_2px_0px_0px_#000]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <div className="border-2 border-black bg-black px-3 py-1 font-mono text-[11px] font-black uppercase tracking-widest text-white dark:border-zinc-700 dark:bg-[#1c1c1f] dark:text-[#facc15]">
                {zoom.label}
              </div>
            </>
          ) : (
            <div className="border-2 border-black bg-black px-3 py-1 font-mono text-[11px] font-black uppercase tracking-widest text-white dark:border-zinc-700 dark:bg-[#1c1c1f] dark:text-[#facc15]">
              {granularity === "week" ? "Weekly Overview" : "Monthly Overview"}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Granularity switcher */}
          <div className="flex items-center border-2 border-black bg-white p-0.5 dark:border-zinc-700 dark:bg-[#141416]">
            {(["week", "month"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => {
                  setGranularity(option);
                  setZoom(null);
                  setHoveredIndex(null);
                }}
                className={cn(
                  "px-3 py-1 font-mono text-[10px] font-black uppercase tracking-wider transition-colors",
                  granularity === option && !zoom
                    ? "bg-[#fde047] text-black dark:bg-[#facc15] dark:text-black"
                    : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
                )}
              >
                {option === "week" ? "Week" : "Month"}
              </button>
            ))}
          </div>

          {currencies.length > 1 &&
            currencies.map((currency) => (
              <button
                key={currency}
                type="button"
                onClick={() => setSelectedCurrency(currency)}
                className={cn(
                  "border-2 px-2.5 py-1 font-mono text-[10px] font-black uppercase tracking-wider transition-all",
                  activeCurrency === currency
                    ? "border-black bg-[#fde047] text-black shadow-[2px_2px_0px_0px_#000] dark:border-zinc-600 dark:bg-[#facc15] dark:text-black dark:shadow-[2px_2px_0px_0px_#000]"
                    : "border-black bg-white text-black hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#141416] dark:text-zinc-300 dark:hover:bg-zinc-800",
                )}
              >
                {currency}
              </button>
            ))}

          <div className="flex items-center gap-3 border-2 border-black bg-white px-2.5 py-1 font-mono text-[10px] font-black uppercase dark:border-zinc-700 dark:bg-[#141416]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 border border-black bg-emerald-300 dark:border-emerald-500/50 dark:bg-emerald-500/40" />
              In
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 border border-black bg-rose-300 dark:border-rose-500/50 dark:bg-rose-500/40" />
              Out
            </span>
          </div>
        </div>
      </div>

      <div className="border-2 border-black bg-white p-5 shadow-[6px_6px_0px_0px_#000] dark:border-zinc-700 dark:bg-[#141416] dark:shadow-[6px_6px_0px_0px_#000]">
        {/* Summary strip */}
        <div className="mb-4 grid grid-cols-1 gap-3 border-b-2 border-black/15 pb-4 sm:grid-cols-3 dark:border-zinc-800">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {activeBucket
                ? `${activeBucket.fullLabel} · In`
                : zoom
                  ? `${zoom.label} · In`
                  : "Total Received"}
            </p>
            <p className="font-mono text-base font-black tabular-nums text-emerald-700 dark:text-emerald-400">
              +{formatAmount(displayReceived, activeCurrency)}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {activeBucket
                ? `${activeBucket.fullLabel} · Out`
                : zoom
                  ? `${zoom.label} · Out`
                  : "Total Sent"}
            </p>
            <p className="font-mono text-base font-black tabular-nums text-rose-700 dark:text-rose-400">
              -{formatAmount(displaySent, activeCurrency)}
            </p>
          </div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {activeBucket
                  ? `${activeBucket.count} ${activeBucket.count === 1 ? "tx" : "txs"} · Net`
                  : "Net"}
              </p>
              <p
                className={cn(
                  "font-mono text-base font-black tabular-nums",
                  displayNet >= 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-rose-700 dark:text-rose-400",
                )}
              >
                {displayNet >= 0 ? "+" : "-"}
                {formatAmount(displayNet, activeCurrency)}
              </p>
            </div>
            {!zoom && (
              <span className="hidden border border-black/20 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-muted-foreground sm:inline-block dark:border-zinc-700">
                Click bar to zoom
              </span>
            )}
          </div>
        </div>

        {/* SVG Bar chart */}
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-56 w-full select-none overflow-visible"
          onMouseLeave={() => setHoveredIndex(null)}
          role="img"
          aria-label={
            zoom
              ? `Daily transactions bar chart for ${zoom.label}`
              : `Transactions bar chart grouped by ${granularity}`
          }
        >
          {/* Horizontal grid lines + Y labels */}
          {yTicks.map((ratio) => {
            const val = maxValue * ratio;
            const y = padTop + innerH - (val / maxValue) * innerH;
            return (
              <g key={ratio}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={padLeft + innerW}
                  y2={y}
                  className={cn(
                    ratio === 0
                      ? "stroke-black dark:stroke-zinc-600"
                      : "stroke-black/15 dark:stroke-zinc-800",
                  )}
                  strokeWidth={ratio === 0 ? 2 : 1}
                  strokeDasharray={ratio === 0 ? undefined : "3 3"}
                />
                <text
                  x={padLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-zinc-500 font-mono text-[10px] font-bold dark:fill-zinc-400"
                >
                  {formatShortNumber(val)}
                </text>
              </g>
            );
          })}

          {/* Hover band */}
          {hoveredIndex !== null && (
            <rect
              x={padLeft + slotW * hoveredIndex}
              y={padTop}
              width={slotW}
              height={innerH}
              className="fill-[#fde047]/30 dark:fill-[#facc15]/10"
            />
          )}

          {/* Bars + exact per-bucket hit areas */}
          {buckets.map((bucket, idx) => {
            const slotX = padLeft + slotW * idx;
            const pairW = barW * 2 + barGap;
            const groupX = getCenterX(idx) - pairW / 2;
            const recH =
              bucket.received > 0
                ? Math.max((bucket.received / maxValue) * innerH, 3)
                : 0;
            const sentH =
              bucket.sent > 0
                ? Math.max((bucket.sent / maxValue) * innerH, 3)
                : 0;
            const isDimmed = hoveredIndex !== null && hoveredIndex !== idx;

            return (
              <g
                key={bucket.key}
                className={cn(
                  "transition-opacity",
                  isDimmed && "opacity-40",
                  !zoom && "cursor-pointer",
                )}
                onMouseEnter={() => setHoveredIndex(idx)}
                onClick={() => handleBucketClick(bucket)}
              >
                <rect
                  x={slotX}
                  y={padTop}
                  width={slotW}
                  height={innerH + padBottom}
                  fill="transparent"
                />
                {recH > 0 && (
                  <rect
                    x={groupX}
                    y={padTop + innerH - recH}
                    width={barW}
                    height={recH}
                    strokeWidth={buckets.length <= 32 ? 1.5 : 0}
                    className="fill-emerald-300 stroke-black dark:fill-emerald-500/45 dark:stroke-emerald-400"
                  />
                )}
                {sentH > 0 && (
                  <rect
                    x={groupX + barW + barGap}
                    y={padTop + innerH - sentH}
                    width={barW}
                    height={sentH}
                    strokeWidth={buckets.length <= 32 ? 1.5 : 0}
                    className="fill-rose-300 stroke-black dark:fill-rose-500/45 dark:stroke-rose-400"
                  />
                )}
              </g>
            );
          })}

          {/* X-axis ticks */}
          {xTickIndices.map((idx) => (
            <text
              key={buckets[idx].key}
              x={getCenterX(idx)}
              y={height - 8}
              textAnchor="middle"
              className="fill-zinc-600 font-mono text-[10px] font-bold uppercase dark:fill-zinc-400"
            >
              {buckets[idx].label}
            </text>
          ))}
        </svg>
      </div>
    </section>
  );
}
