import "server-only";

import { redirect } from "next/navigation";
import type { Role } from "@/generated/prisma/client";
import { getCurrentUser } from "./session";

/**
 * Requires an authenticated user.
 * Redirects unauthenticated visitors to the login page.
 */
export async function requireAuth(redirectTo = "/login") {
  const user = await getCurrentUser();

  if (!user) {
    redirect(redirectTo);
  }

  return user;
}

/**
 * Requires an authenticated user with one of the allowed roles.
 * Redirects unauthenticated visitors to login
 * and unauthorized users to the fallback page.
 */
export async function requireRole(
  allowedRoles: Role | Role[],
  redirectTo = "/",
  loginRedirectTo = "/login",
) {
  const user = await requireAuth(loginRedirectTo);

  const roles = Array.isArray(allowedRoles)
    ? allowedRoles
    : [allowedRoles];

  if (!roles.includes(user.role)) {
    redirect(redirectTo);
  }

  return user;
}
