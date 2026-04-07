import {
  getPaymentMethods,
  deletePaymentMethod,
} from "@/lib/db/payment-methods-actions";
import { PaymentMethodForm } from "@/app/settings/components/payment-method-form";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Trash, Wallet } from "lucide-react";
import Link from "next/link";
import { GlobalHeader } from "@/components/global-header";

export const dynamic = "force-dynamic";

export default async function PaymentMethodsPage() {
  const pms = await getPaymentMethods();

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] dark:bg-[#000000]">
      {/* Top Header */}
      <GlobalHeader rightComponent={<PaymentMethodForm />} />

      {/* Main Content */}
      <main className="container mx-auto flex-1 py-10 px-6 max-w-5xl space-y-12">
        {/* Intro Section */}
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Manage Your Money Sources
          </h2>
          <p className="text-muted-foreground mt-1">
            Check balances and manage your Bank, Cash, and Card portfolios.
          </p>
        </div>

        {/* Payment Methods List */}
        <div className="grid gap-6 sm:grid-cols-2">
          {pms.length === 0 ? (
            <div className="col-span-full py-20 text-center border-2 border-dashed rounded-3xl bg-white dark:bg-zinc-900/40">
              <p className="text-muted-foreground mb-4">
                No payment methods added yet.
              </p>
              <PaymentMethodForm />
            </div>
          ) : (
            pms.map((pm) => (
              <Card
                key={pm.id}
                className="border-none shadow-none bg-white dark:bg-[#09090B] ring-1 ring-border group hover:ring-primary/40 transition-all rounded-3xl overflow-hidden cursor-pointer relative"
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="h-12 w-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary">
                      <Wallet size={24} />
                    </div>
                    <form
                      action={async () => {
                        "use server";
                        await deletePaymentMethod(pm.id);
                      }}
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-9 w-9 p-0 rounded-full hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </form>
                  </div>
                  <CardTitle className="mt-4 text-xl">{pm.name}</CardTitle>
                  <CardDescription className="text-[10px] uppercase font-black text-muted-foreground tracking-[0.2em]">
                    Payment Method
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground/60 uppercase mb-1 tracking-wider">
                        Current Balance
                      </p>
                      <p className="text-3xl font-black tabular-nums tracking-tighter">
                        $
                        {Number(pm.balance).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">
                        Linked
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
