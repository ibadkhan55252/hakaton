import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/user";
import { loginSchema } from "@/lib/validation/auth";
import { createSession, toSafeUser } from "@/lib/auth";
import { ApiError, withError, ok } from "@/lib/http";

export const POST = withError(async (request) => {
  const body = loginSchema.parse(await request.json());

  await connectDB();
  const user = await User.findOne({ email: body.email });
  // Generic message on bad credentials — never reveal whether the email exists.
  if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) {
    throw new ApiError(401, "Invalid email or password");
  }
  if (user.status === "banned") {
    throw new ApiError(403, "This account has been suspended");
  }

  user.lastLoginAt = new Date();
  await user.save();

  await createSession(user);
  return ok({ user: toSafeUser(user) });
});
