import { SecurityRole } from "@prisma/client";
import { getCurrentUser } from "@/auth";

/**
 * True when the signed-in user is an admin. The `/admin` layout only guards
 * the pages: server actions can be invoked directly by any signed-in user, so
 * every admin-only action must call this itself.
 */
export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.securityRole === SecurityRole.ADMIN;
}

export const notAuthorized = {
  status: "error",
  error: "Not authorized",
} as const;
