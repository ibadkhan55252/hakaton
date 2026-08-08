import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/user";
import { signupSchema } from "@/lib/validation/auth";
import { createSession } from "@/lib/auth";
import { ApiError, withError, ok } from "@/lib/http";

export const POST = withError(async (request) => {
  const body = signupSchema.parse(await request.json());

  await connectDB();
  const existing = await User.findOne({ email: body.email });
  if (existing) throw new ApiError(409, "An account with this email already exists");

  const passwordHash = await bcrypt.hash(body.password, 12);
  const user = await User.create({
    name: body.name,
    email: body.email,
    passwordHash,
  });

  await createSession(user);
  return ok({ user: { id: user._id.toString(), name: user.name, email: user.email } }, 201);
});
