"use server";

import { db } from "@/lib/db";
import {
  accounts,
  paymentMethods,
  transactions,
  transactionCurrencyEnum,
  transactionTypeEnum,
} from "@/lib/db/schema";
import { and, desc, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getOrCreateUser } from "./accounts-actions";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const PROOFS_BUCKET = "prrofs";

type TransactionType = (typeof transactionTypeEnum.enumValues)[number];
type TransactionCurrency = (typeof transactionCurrencyEnum.enumValues)[number];

type CreateTransactionInput = {
  accountId: string;
  paymentMethodId: string;
  amount: string;
  currency?: TransactionCurrency;
  type: TransactionType;
  note?: string;
  attachmentUrl?: string | null;
  extraAttachmentUrls?: string[];
  date?: Date;
};

type UpdateTransactionInput = {
  id: string;
  paymentMethodId: string;
  amount: string;
  currency?: TransactionCurrency;
  type: TransactionType;
  note?: string;
  attachmentUrl?: string | null;
  extraAttachmentUrls?: string[];
  removeAttachment?: boolean;
  date?: Date;
};

function normalizeOptionalText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function normalizeUrlList(urls?: string[]) {
  if (!urls?.length) {
    return [];
  }

  return Array.from(
    new Set(
      urls
        .map((url) => url.trim())
        .filter(Boolean),
    ),
  );
}

function parseAmount(value: string) {
  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Transaction amount must be greater than zero.");
  }

  return amount;
}

function getStoragePathFromPublicUrl(url: string) {
  try {
    const { pathname } = new URL(url);
    const publicPrefix = `/storage/v1/object/public/${PROOFS_BUCKET}/`;
    const objectPrefix = `/storage/v1/object/${PROOFS_BUCKET}/`;

    if (pathname.startsWith(publicPrefix)) {
      return decodeURIComponent(pathname.slice(publicPrefix.length));
    }

    if (pathname.startsWith(objectPrefix)) {
      return decodeURIComponent(pathname.slice(objectPrefix.length));
    }

    return null;
  } catch {
    return null;
  }
}

async function deleteProofImage(url: string | null | undefined) {
  if (!url) {
    return;
  }

  const attachmentPath = getStoragePathFromPublicUrl(url);

  if (!attachmentPath) {
    return;
  }

  const { error } = await getSupabaseAdmin().storage
    .from(PROOFS_BUCKET)
    .remove([attachmentPath]);

  if (error) {
    throw new Error(`Failed to delete proof image: ${error.message}`);
  }
}

function getAccountBalanceChange(type: TransactionType, amount: number) {
  return type === "SEND" ? amount : -amount;
}

function getPaymentMethodBalanceChange(type: TransactionType, amount: number) {
  return type === "SEND" ? -amount : amount;
}

export async function getTransactions() {
  const user = await getOrCreateUser();
  const rows = await db
    .select({
      id: transactions.id,
      userId: transactions.userId,
      accountId: transactions.accountId,
      paymentMethodId: transactions.paymentMethodId,
      amount: transactions.amount,
      currency: transactions.currency,
      type: transactions.type,
      note: transactions.note,
      attachmentUrl: transactions.attachmentUrl,
      extraAttachmentUrls: transactions.extraAttachmentUrls,
      date: transactions.date,
      createdAt: transactions.createdAt,
      account: {
        id: accounts.id,
        name: accounts.name,
      },
      paymentMethod: {
        id: paymentMethods.id,
        name: paymentMethods.name,
      },
    })
    .from(transactions)
    .innerJoin(accounts, eq(transactions.accountId, accounts.id))
    .innerJoin(paymentMethods, eq(transactions.paymentMethodId, paymentMethods.id))
    .where(eq(transactions.userId, user.id))
    .orderBy(desc(transactions.date));

  return rows;
}

export async function createTransaction(data: CreateTransactionInput) {
  const user = await getOrCreateUser();
  const amountNum = parseAmount(data.amount);
  const accountBalanceChange = getAccountBalanceChange(data.type, amountNum);
  const paymentMethodBalanceChange = getPaymentMethodBalanceChange(
    data.type,
    amountNum,
  );

  const account = await db.query.accounts.findFirst({
    where: and(eq(accounts.id, data.accountId), eq(accounts.userId, user.id)),
  });

  if (!account) {
    throw new Error("Account not found.");
  }

  const paymentMethod = await db.query.paymentMethods.findFirst({
    where: and(
      eq(paymentMethods.id, data.paymentMethodId),
      eq(paymentMethods.userId, user.id),
    ),
  });

  if (!paymentMethod) {
    throw new Error("Payment method not found.");
  }

  await db.transaction(async (tx) => {
    await tx.insert(transactions).values({
      userId: user.id,
      accountId: data.accountId,
      paymentMethodId: data.paymentMethodId,
      amount: amountNum.toFixed(2),
      currency: data.currency ?? "DZD",
      type: data.type,
      note: normalizeOptionalText(data.note),
      attachmentUrl: normalizeOptionalText(data.attachmentUrl ?? undefined),
      extraAttachmentUrls: normalizeUrlList(data.extraAttachmentUrls),
      date: data.date || new Date(),
    });

    await tx
      .update(accounts)
      .set({
        balance: sql`${accounts.balance} + ${accountBalanceChange.toString()}`,
        updatedAt: new Date(),
      })
      .where(eq(accounts.id, data.accountId));

    await tx
      .update(paymentMethods)
      .set({
        balance: sql`${paymentMethods.balance} + ${paymentMethodBalanceChange.toString()}`,
        updatedAt: new Date(),
      })
      .where(eq(paymentMethods.id, data.paymentMethodId));
  });

  revalidatePath("/transactions");
  revalidatePath("/payment-methods");
  revalidatePath("/people");
  revalidatePath("/settings");
  revalidatePath("/");
}

export async function updateTransaction(data: UpdateTransactionInput) {
  const user = await getOrCreateUser();
  const amountNum = parseAmount(data.amount);

  const existingTransaction = await db.query.transactions.findFirst({
    where: and(eq(transactions.id, data.id), eq(transactions.userId, user.id)),
  });

  if (!existingTransaction) {
    throw new Error("Transaction not found.");
  }

  const paymentMethod = await db.query.paymentMethods.findFirst({
    where: and(
      eq(paymentMethods.id, data.paymentMethodId),
      eq(paymentMethods.userId, user.id),
    ),
  });

  if (!paymentMethod) {
    throw new Error("Payment method not found.");
  }

  const nextAttachmentUrl = data.removeAttachment
    ? null
    : normalizeOptionalText(data.attachmentUrl ?? existingTransaction.attachmentUrl ?? undefined);

  const nextExtraAttachmentUrls =
    data.extraAttachmentUrls !== undefined
      ? normalizeUrlList(data.extraAttachmentUrls)
      : existingTransaction.extraAttachmentUrls;

  await db.transaction(async (tx) => {
    const oldAmount = Number(existingTransaction.amount);
    const oldAccountBalanceChange = getAccountBalanceChange(
      existingTransaction.type,
      oldAmount,
    );
    const oldPaymentMethodBalanceChange = getPaymentMethodBalanceChange(
      existingTransaction.type,
      oldAmount,
    );
    const newAccountBalanceChange = getAccountBalanceChange(data.type, amountNum);
    const newPaymentMethodBalanceChange = getPaymentMethodBalanceChange(
      data.type,
      amountNum,
    );

    await tx
      .update(transactions)
      .set({
        paymentMethodId: data.paymentMethodId,
        amount: amountNum.toFixed(2),
        currency: data.currency ?? existingTransaction.currency,
        type: data.type,
        note: normalizeOptionalText(data.note),
        attachmentUrl: nextAttachmentUrl,
        extraAttachmentUrls: nextExtraAttachmentUrls,
        date: data.date || existingTransaction.date,
      })
      .where(eq(transactions.id, data.id));

    await tx
      .update(accounts)
      .set({
        balance: sql`${accounts.balance} - ${oldAccountBalanceChange.toString()} + ${newAccountBalanceChange.toString()}`,
        updatedAt: new Date(),
      })
      .where(eq(accounts.id, existingTransaction.accountId));

    if (existingTransaction.paymentMethodId === data.paymentMethodId) {
      await tx
        .update(paymentMethods)
        .set({
          balance: sql`${paymentMethods.balance} - ${oldPaymentMethodBalanceChange.toString()} + ${newPaymentMethodBalanceChange.toString()}`,
          updatedAt: new Date(),
        })
        .where(eq(paymentMethods.id, data.paymentMethodId));
    } else {
      await tx
        .update(paymentMethods)
        .set({
          balance: sql`${paymentMethods.balance} - ${oldPaymentMethodBalanceChange.toString()}`,
          updatedAt: new Date(),
        })
        .where(eq(paymentMethods.id, existingTransaction.paymentMethodId));

      await tx
        .update(paymentMethods)
        .set({
          balance: sql`${paymentMethods.balance} + ${newPaymentMethodBalanceChange.toString()}`,
          updatedAt: new Date(),
        })
        .where(eq(paymentMethods.id, data.paymentMethodId));
    }
  });

  const removedProofUrls = new Set<string>();

  if (
    existingTransaction.attachmentUrl &&
    existingTransaction.attachmentUrl !== nextAttachmentUrl
  ) {
    removedProofUrls.add(existingTransaction.attachmentUrl);
  }

  for (const url of existingTransaction.extraAttachmentUrls) {
    if (!nextExtraAttachmentUrls.includes(url) && url !== nextAttachmentUrl) {
      removedProofUrls.add(url);
    }
  }

  for (const url of removedProofUrls) {
    await deleteProofImage(url);
  }

  revalidatePath("/transactions");
  revalidatePath("/payment-methods");
  revalidatePath("/people");
  revalidatePath("/settings");
  revalidatePath("/");
}

export async function deleteTransaction(id: string) {
  const user = await getOrCreateUser();

  const txData = await db.query.transactions.findFirst({
    where: and(eq(transactions.id, id), eq(transactions.userId, user.id)),
  });

  if (!txData) return;

  const proofUrlsToDelete = new Set<string>();

  if (txData.attachmentUrl) {
    proofUrlsToDelete.add(txData.attachmentUrl);
  }

  for (const url of txData.extraAttachmentUrls) {
    proofUrlsToDelete.add(url);
  }

  for (const url of proofUrlsToDelete) {
    await deleteProofImage(url);
  }

  await db.transaction(async (tx) => {
    const amountNum = Number(txData.amount);

    const accountBalanceChange = -getAccountBalanceChange(txData.type, amountNum);
    await tx
      .update(accounts)
      .set({
        balance: sql`${accounts.balance} + ${accountBalanceChange.toString()}`,
        updatedAt: new Date(),
      })
      .where(eq(accounts.id, txData.accountId));

    const paymentMethodBalanceChange = -getPaymentMethodBalanceChange(
      txData.type,
      amountNum,
    );
    await tx
      .update(paymentMethods)
      .set({
        balance: sql`${paymentMethods.balance} + ${paymentMethodBalanceChange.toString()}`,
        updatedAt: new Date(),
      })
      .where(eq(paymentMethods.id, txData.paymentMethodId));

    await tx.delete(transactions).where(eq(transactions.id, id));
  });

  revalidatePath("/transactions");
  revalidatePath("/payment-methods");
  revalidatePath("/people");
  revalidatePath("/settings");
  revalidatePath("/");
}
