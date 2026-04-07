"use server";

import { db } from "@/lib/db";
import { accounts, users } from "@/lib/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

type AccountInput = {
  name: string;
  description?: string;
};

function normalizeOptionalText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

// Temporary helper to get or create a default user for development
export async function getOrCreateUser() {
  const existingUser = await db.query.users.findFirst();
  if (existingUser) return existingUser;

  const [newUser] = await db.insert(users).values({
    name: "Default User",
    email: "default@example.com",
  }).returning();
  
  return newUser;
}

export async function getAccounts() {
  const user = await getOrCreateUser();
  return db.query.accounts.findMany({
    where: eq(accounts.userId, user.id),
    orderBy: [desc(accounts.updatedAt)],
  });
}

export async function createAccount(data: AccountInput) {
  const user = await getOrCreateUser();
  const name = data.name.trim();

  if (!name) {
    throw new Error("Account name is required.");
  }
  
  const [account] = await db.insert(accounts).values({
    userId: user.id,
    name,
    description: normalizeOptionalText(data.description),
  }).returning();

  revalidatePath("/people");
  revalidatePath("/");

  return account;
}

export async function updateAccount(id: string, data: AccountInput) {
  const user = await getOrCreateUser();
  const name = data.name.trim();

  if (!name) {
    throw new Error("Account name is required.");
  }

  const [account] = await db
    .update(accounts)
    .set({
      name,
      description: normalizeOptionalText(data.description),
      updatedAt: new Date(),
    })
    .where(and(eq(accounts.id, id), eq(accounts.userId, user.id)))
    .returning();

  if (!account) {
    throw new Error("Account not found.");
  }

  revalidatePath("/people");
  revalidatePath("/");

  return account;
}

export async function deleteAccount(id: string) {
  const user = await getOrCreateUser();

  await db
    .delete(accounts)
    .where(and(eq(accounts.id, id), eq(accounts.userId, user.id)));

  revalidatePath("/people");
  revalidatePath("/");
}
