import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GlobalHeader } from "@/components/global-header";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F4F4F0] text-zinc-950 dark:bg-[#0c0c0e] dark:text-zinc-100">
      <GlobalHeader />

      <main className="container mx-auto flex max-w-3xl flex-1 items-center justify-center px-6 py-16">
        <div className="w-full space-y-6 border-2 border-black bg-white p-8 shadow-[8px_8px_0px_0px_#000] sm:p-12 dark:border-zinc-700 dark:bg-[#141416] dark:shadow-[8px_8px_0px_0px_#000]">
          <div className="inline-block border-2 border-black bg-[#fde047] px-3 py-1 font-mono text-[11px] font-black uppercase tracking-widest text-black dark:border-zinc-600 dark:bg-[#facc15]">
            Note
          </div>

          <h1 className="font-mono text-3xl font-black uppercase leading-tight tracking-tight sm:text-4xl">
            I&apos;m sorry, but I had to keep track so it won&apos;t be
            embarrassed.
          </h1>

          <p className="font-mono text-sm text-zinc-600 dark:text-zinc-400">
            No awkward reminders, no forgotten amounts — just clean records.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/transactions"
              className="inline-flex items-center gap-2 border-2 border-black bg-[#fde047] px-5 py-3 font-mono text-xs font-black uppercase tracking-wider text-black shadow-[4px_4px_0px_0px_#000] transition-all hover:bg-[#facc15] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none dark:border-zinc-600 dark:bg-[#facc15] dark:shadow-[4px_4px_0px_0px_#000]"
            >
              View Transactions
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
