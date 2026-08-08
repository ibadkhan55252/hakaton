import { requireUser, toSafeUser } from "@/lib/auth";
import { withError, ok } from "@/lib/http";

export const GET = withError(async () => {
  const user = await requireUser();
  return ok({ user: toSafeUser(user) });
});
