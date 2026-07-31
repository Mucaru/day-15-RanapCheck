import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function getSession() {
  return await auth();
}

export async function requireAuth() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  return session;
}

export async function requireRole(allowedRoles: string[]) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  if (!allowedRoles.includes(session.user.role)) {
    redirect("/");
  }
  return session;
}