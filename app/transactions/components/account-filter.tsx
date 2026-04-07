"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

type AccountFilterProps = {
  accounts: { id: string; name: string }[];
  selectedAccountId?: string;
};

export function AccountFilter({
  accounts,
  selectedAccountId,
}: AccountFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(accountId: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (accountId === "all") {
      params.delete("account");
    } else {
      params.set("account", accountId);
    }

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <select
      name="account"
      value={selectedAccountId ?? "all"}
      onChange={(event) => handleChange(event.target.value)}
      className="h-8 w-[220px] rounded-lg border bg-white px-1 text-sm font-medium text-zinc-900 shadow-sm outline-none transition-all focus:ring-2 focus:ring-primary/20 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <option value="all">All accounts</option>
      {accounts.map((account) => (
        <option key={account.id} value={account.id}>
          {account.name}
        </option>
      ))}
    </select>
  );
}
