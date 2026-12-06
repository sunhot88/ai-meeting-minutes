import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { createSession } from "@/lib/auth";
import { User } from "@/models/User";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  await connectDB();
  const user = await User.findOne({ email });
  const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !ok) {
    return Response.json({ error: "Email 或密碼錯誤" }, { status: 401 });
  }

  await createSession(String(user._id));
  return Response.json({ user: { id: String(user._id), email: user.email, name: user.name ?? null } });
}
