import { destroySession } from "@/lib/auth";
import { withError, ok } from "@/lib/http";

export const POST = withError(async () => {
  await destroySession();
  return ok({ ok: true });
});
