import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readJson, writeJson } from "./cms";

export type Role = "admin" | "editor";
export interface User {
  email: string;
  name: string;
  role: Role;
  hash: string;
  createdAt: string;
}
export type Session = Pick<User, "email" | "name" | "role">;

export const SESSION_COOKIE = "nalanda_admin";
const MAX_AGE_S = 60 * 60 * 12;

function secret(): string {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) throw new Error("AUTH_SECRET must be set (32+ characters).");
  return value;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  return `scrypt:${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, Buffer.from(salt, "hex"), expected.length);
  return timingSafeEqual(expected, actual);
}

const hmac = (data: string) => createHmac("sha256", secret()).update(data).digest("base64url");

export function signSession(email: string, now = Date.now()): string {
  const payload = Buffer.from(JSON.stringify({ email, exp: now + MAX_AGE_S * 1000 })).toString(
    "base64url",
  );
  return `${payload}.${hmac(payload)}`;
}

export function readSessionToken(token: string | undefined, now = Date.now()): string | null {
  const [payload, sig] = token?.split(".") ?? [];
  if (!payload || !sig) return null;
  const expected = Buffer.from(hmac(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  const { email, exp } = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
    email: string;
    exp: number;
  };
  return exp > now ? email : null;
}

export async function getUsers(): Promise<User[]> {
  return (await readJson<User[]>("users")) ?? [];
}

export async function saveUsers(users: User[]): Promise<void> {
  await writeJson("users", users);
}

/**
 * Checks a login. The very first admin comes from ADMIN_EMAIL / ADMIN_PASSWORD
 * and is saved as a normal account on first sign-in; after that the env pair is ignored.
 */
export async function checkLogin(email: string, password: string): Promise<User | null> {
  const users = await getUsers();
  if (users.length === 0) {
    const bootEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const bootPassword = process.env.ADMIN_PASSWORD;
    if (!bootEmail || !bootPassword || email !== bootEmail || password !== bootPassword)
      return null;
    const admin: User = {
      email,
      name: "Administrator",
      role: "admin",
      hash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    await saveUsers([admin]);
    return admin;
  }
  const user = users.find((u) => u.email === email);
  return user && verifyPassword(password, user.hash) ? user : null;
}

export async function startSession(email: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, signSession(email), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_S,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The signed-in user, re-read from the account list so removed accounts lose access at once. */
export async function getSession(): Promise<Session | null> {
  const email = readSessionToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!email) return null;
  const user = (await getUsers()).find((u) => u.email === email);
  return user ? { email: user.email, name: user.name, role: user.role } : null;
}

/** For pages and actions: sends visitors to the login page, refuses editors where an admin is needed. */
export async function requireUser(role?: Role): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (role === "admin" && session.role !== "admin") throw new Error("Only an admin can do this.");
  return session;
}
