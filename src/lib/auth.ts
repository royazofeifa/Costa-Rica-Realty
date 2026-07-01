import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Locale } from "./locales";

const cookieName = "crr_admin";

function secret() {
  return process.env.AUTH_SECRET ?? "development-only-secret";
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

function safeEqual(a: string, b: string) {
  const first = Buffer.from(a);
  const second = Buffer.from(b);
  return first.length === second.length && timingSafeEqual(first, second);
}

export async function createAdminSession() {
  const value = `admin.${Date.now()}`;
  const session = `${value}.${sign(value)}`;
  const cookieStore = await cookies();
  cookieStore.set(cookieName, session, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 8,
    path: "/",
  });
}

export async function destroyAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(cookieName);
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  const session = cookieStore.get(cookieName)?.value;
  if (!session) return false;
  const [role, timestamp, signature] = session.split(".");
  if (role !== "admin" || !timestamp || !signature) return false;
  return safeEqual(signature, sign(`${role}.${timestamp}`));
}

export async function requireAdmin(locale: Locale) {
  if (!(await isAdminAuthenticated())) {
    redirect(`/${locale}/admin/login`);
  }
}

export function verifyAdminCredentials(username: string, password: string) {
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPassword) return false;
  return safeEqual(username, expectedUser) && safeEqual(password, expectedPassword);
}
