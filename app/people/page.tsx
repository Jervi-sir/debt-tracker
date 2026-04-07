import { getAccounts, deleteAccount } from "@/lib/db/accounts-actions";
import { AccountForm } from "@/app/people/components/account-form";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Pencil, Trash, Search, UserCircle } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  MoneyReceive01Icon,
  SentIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { GlobalHeader } from "@/components/global-header";

export const dynamic = "force-dynamic";

export default async function PeoplePage() {
  const accounts = await getAccounts();

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] dark:bg-[#000000]">
      {/* Top Header */}
      <GlobalHeader
        rightComponent={
          <div className="flex items-center gap-3">
            <AccountForm />
          </div>
        }
      />

      {/* Main Content */}
      <main className="container mx-auto flex-1 py-10 px-6 max-w-5xl space-y-10">
        {/* Intro / Stats */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 bg-white dark:bg-zinc-900 p-8 rounded-3xl border shadow-sm">
          <div className="flex items-center gap-6 text-center sm:text-left">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <HugeiconsIcon icon={UserGroupIcon} size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{accounts.length} People</h2>
              <p className="text-muted-foreground">
                Manage everyone you interact with financially.
              </p>
            </div>
          </div>

          <div className="h-12 w-px bg-border hidden sm:block" />

          <div className="flex items-center gap-10">
            <div className="text-center">
              <p className="text-xs font-bold text-muted-foreground uppercase mb-1">
                Total Owed
              </p>
              <p className="text-xl font-bold text-emerald-600">+$2,400.00</p>
            </div>
            <div className="text-center">
              <p className="text-xs font-bold text-muted-foreground uppercase mb-1">
                Total Due
              </p>
              <p className="text-xl font-bold text-rose-600">-$1,150.00</p>
            </div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="relative group max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-primary transition-colors" />
          <input
            placeholder="Search people by name..."
            className="w-full bg-white dark:bg-zinc-900 border rounded-2xl h-12 pl-11 pr-4 focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
          />
        </div>

        {/* People List */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.length === 0 ? (
            <div className="col-span-full py-20 text-center space-y-4">
              <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
                <UserCircle size={40} />
              </div>
              <h3 className="text-xl font-bold">No people added yet</h3>
              <p className="text-muted-foreground max-w-xs mx-auto">
                Add your first person to start tracking transactions and debts.
              </p>
              <AccountForm />
            </div>
          ) : (
            accounts.map((acc) => (
              <Card
                key={acc.id}
                className="group border-none shadow-none bg-white dark:bg-[#09090B] ring-1 ring-border hover:ring-primary/40 transition-all rounded-3xl overflow-hidden cursor-pointer relative"
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-zinc-100 to-zinc-50 dark:from-white/10 dark:to-white/5 border flex items-center justify-center font-bold text-lg">
                      {acc.name[0]}
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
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
                            className="h-8 w-8 p-0 rounded-full hover:bg-primary/10"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        }
                      />
                      <form
                        action={async () => {
                          "use server";
                          await deleteAccount(acc.id);
                        }}
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 rounded-full hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-600"
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </form>
                    </div>
                  </div>
                  <CardTitle className="mt-4 text-xl group-hover:text-primary transition-colors">
                    {acc.name}
                  </CardTitle>
                  <CardDescription className="line-clamp-1 h-5">
                    {acc.description || "No description"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-white/5 rounded-2xl border border-zinc-100 dark:border-white/5">
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">
                        Net Balance
                      </p>
                      <p
                        className={cn(
                          "text-lg font-black tracking-tight",
                          Number(acc.balance) >= 0
                            ? "text-emerald-600"
                            : "text-rose-600",
                        )}
                      >
                        {Number(acc.balance) >= 0 ? "+" : "-"}$
                        {Math.abs(Number(acc.balance)).toLocaleString()}
                      </p>
                    </div>
                    <div className="h-10 w-10 rounded-full bg-white dark:bg-black/40 border flex items-center justify-center">
                      {Number(acc.balance) >= 0 ? (
                        <HugeiconsIcon
                          icon={MoneyReceive01Icon}
                          size={20}
                          className="text-emerald-600"
                        />
                      ) : (
                        <HugeiconsIcon
                          icon={SentIcon}
                          size={20}
                          className="text-rose-600"
                        />
                      )}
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
