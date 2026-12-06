import { connectDB } from "@/lib/mongodb";
import { getCurrentUser, unauthorized } from "@/lib/auth";
import { Meeting } from "@/models/Meeting";

// 只回傳「自己」的會議列表（最新在前）
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  await connectDB();
  const docs = await Meeting.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .limit(100)
    .select("title createdAt durationSec status ai.summary audio.filename audio.size")
    .lean();

  return Response.json({
    meetings: docs.map((m) => ({
      id: String(m._id),
      title: m.title,
      createdAt: m.createdAt,
      durationSec: m.durationSec ?? null,
      status: m.status,
      summary: m.ai?.summary ?? null,
      audioFilename: m.audio?.filename ?? null,
      audioSize: m.audio?.size ?? null,
    })),
  });
}
