import { getTransactions } from "@/lib/db/transactions-actions";
import { getAccounts } from "@/lib/db/accounts-actions";
import { getPaymentMethods } from "@/lib/db/payment-methods-actions";
import { TransactionForm } from "@/app/transactions/components/transaction-form";
import { AccountFilter } from "@/app/transactions/components/account-filter";

import { GlobalHeader } from "@/components/global-header";
import { PaymentMethodSummary } from "@/app/transactions/components/payment-method-summary";
import { TransactionTable } from "./components/transaction-table";

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    account?: string;
  }>;
}) {
  const { account: accountFilter } = await searchParams;
  const [txs, accounts, paymentMethods] = await Promise.all([
    getTransactions(),
    getAccounts(),
    getPaymentMethods(),
  ]);
  const selectedAccount = accounts.find(
    (account) => account.id === accountFilter,
  );
  const filteredTransactions = selectedAccount
    ? txs.filter((tx) => tx.accountId === selectedAccount.id)
    : txs;

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] dark:bg-[#000000]">
      {/* Top Header */}
      <GlobalHeader
        rightComponent={
          <TransactionForm
            accounts={accounts}
            paymentMethods={paymentMethods}
            defaultAccountId={selectedAccount?.id}
          />
        }
      />

      {/* Main Content */}
      <main className="container mx-auto flex-1 py-10 px-6 max-w-5xl space-y-10">
        {/* Statistics bar */}
        {/* Payment Methods Summary */}
        <PaymentMethodSummary
          leftComponent={
            <AccountFilter
              accounts={accounts}
              selectedAccountId={selectedAccount?.id}
            />
          }
          paymentMethods={paymentMethods}
        />

        {/* Transactions List */}
        <TransactionTable
          filteredTransactions={filteredTransactions}
          selectedAccount={selectedAccount}
          accounts={accounts}
          paymentMethods={paymentMethods}
        />
      </main>
    </div>
  );
}
