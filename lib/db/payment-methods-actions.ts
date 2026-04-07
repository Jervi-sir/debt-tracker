"use server";

import { db } from "@/lib/db";
import { paymentMethods } from "@/lib/db/schema";
import { and, asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getOrCreateUser } from "./accounts-actions";

type CreatePaymentMethodInput = {
  name: string;
  initialBalance?: string;
};

function parseBalance(value?: string) {
  const amount = Number(value ?? "0");

  if (!Number.isFinite(amount)) {
    throw new Error("Invalid payment method balance.");
  }

  return amount.toFixed(2);
}

export async function getPaymentMethods() {
  const user = await getOrCreateUser();
  return db.query.paymentMethods.findMany({
    where: eq(paymentMethods.userId, user.id),
    orderBy: [asc(paymentMethods.createdAt)],
  });
}

export async function createPaymentMethod(data: CreatePaymentMethodInput) {
  const user = await getOrCreateUser();
  const name = data.name.trim();

  if (!name) {
    throw new Error("Payment method name is required.");
  }

  const [paymentMethod] = await db.insert(paymentMethods).values({
    userId: user.id,
    name,
    balance: parseBalance(data.initialBalance),
  }).returning();

  revalidatePath("/transactions");
  revalidatePath("/payment-methods");
  revalidatePath("/settings");
  revalidatePath("/");

  return paymentMethod;
}

export async function deletePaymentMethod(id: string) {
  const user = await getOrCreateUser();

  await db
    .delete(paymentMethods)
    .where(and(eq(paymentMethods.id, id), eq(paymentMethods.userId, user.id)));

  revalidatePath("/transactions");
  revalidatePath("/payment-methods");
  revalidatePath("/settings");
  revalidatePath("/");
}
