"use server";

export async function verifyEditModePassword(password: string) {
  const expected = process.env.EDIT_MODE_PASSWORD || "Rahan@175";
  return password === expected;
}
