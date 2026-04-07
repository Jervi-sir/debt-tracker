import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { HugeiconsIcon } from "@hugeicons/react";
import { MoneyReceiveFlowIcon, SentIcon } from "@hugeicons/core-free-icons";

interface StatCardProps {
  title: string;
  value: string;
  description?: string;
  icon: React.ReactNode;
  trend?: {
    value: string;
    type: "up" | "down";
  };
}

export function StatCard({
  title,
  value,
  description,
  icon,
  trend,
}: StatCardProps) {
  return (
    <Card className="overflow-hidden border-none shadow-none bg-white dark:bg-[#09090B] ring-1 ring-border rounded-3xl">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          {title}
        </CardTitle>
        <div className="p-3 bg-primary/5 rounded-2xl text-primary flex items-center justify-center">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold tracking-tight mb-1">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground opacity-80">
            {description}
          </p>
        )}
        {trend && (
          <div className="flex items-center gap-1 mt-3">
            {trend.type === "up" ? (
              <HugeiconsIcon
                icon={SentIcon}
                className="w-3.5 h-3.5 text-emerald-500"
              />
            ) : (
              <HugeiconsIcon
                icon={MoneyReceiveFlowIcon}
                className="w-3.5 h-3.5 text-rose-500"
              />
            )}
            <span
              className={cn(
                "text-xs font-semibold",
                trend.type === "up" ? "text-emerald-500" : "text-rose-500",
              )}
            >
              {trend.value}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
