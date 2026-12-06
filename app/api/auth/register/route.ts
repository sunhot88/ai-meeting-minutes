import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { createSession } from "@/lib/auth";
import { User } from "@/models/User";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const name = String(body?.name ?? "").trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Email 格式不正確" }, { status: 400 });
  }
  if (password.length < 8 || password.length > 72) {
    return Response.json({ error: "密碼需為 8～72 個字元" }, { status: 400 });
  }

  await connectDB();
  try {
    const user = await User.create({
      email,
      name: name || undefined,
      passwordHash: await bcrypt.hash(password, 10),
    });
    await createSession(String(user._id));
    return Response.json({ user: { id: String(user._id), email, name: name || null } }, { status: 201 });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) {
      return Response.json({ error: "此 Email 已註冊" }, { status: 409 });
    }
    throw e;
  }
}
