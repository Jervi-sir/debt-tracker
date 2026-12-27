import { getPaymentMethods } from "@/lib/db/payment-methods-actions";
import { getAccounts } from "@/lib/db/accounts-actions";
import { GlobalHeader } from "@/components/global-header";
import { SettingsTabs } from "@/app/settings/components/settings-tabs";

export const dynamic = "force-dynamic";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const [paymentMethods, accounts] = await Promise.all([
    getPaymentMethods(),
    getAccounts(),
  ]);

  const initialTab = tab === "people" ? "people" : "payments";

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F4F0] text-zinc-950 dark:bg-[#0c0c0e] dark:text-zinc-100">
      <GlobalHeader />

      <main className="container mx-auto max-w-5xl flex-1 px-6 py-10">
        <SettingsTabs
          paymentMethods={paymentMethods}
          accounts={accounts}
          initialTab={initialTab}
        />
      </main>
    </div>
  );
}
