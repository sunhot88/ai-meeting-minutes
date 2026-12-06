import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser, unauthorized } from "@/lib/auth";
import { Meeting } from "@/models/Meeting";

// 單筆會議詳情；只有擁有者看得到，別人的 id 一律回 404
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return Response.json({ error: "找不到會議" }, { status: 404 });

  await connectDB();
  const m = await Meeting.findOne({ _id: id, userId: user.id }).lean();
  if (!m) return Response.json({ error: "找不到會議" }, { status: 404 });

  return Response.json({
    meeting: {
      id: String(m._id),
      title: m.title,
      createdAt: m.createdAt,
      durationSec: m.durationSec ?? null,
      status: m.status,
      error: m.error ?? null,
      transcript: m.transcript,
      segments: (m.segments ?? []).map((s) => ({ startSec: s.startSec, endSec: s.endSec, text: s.text })),
      summary: m.ai
        ? {
            summary: m.ai.summary ?? "",
            keyPoints: m.ai.keyPoints ?? [],
            actionItems: (m.ai.actionItems ?? []).map((a) => ({
              task: a.task,
              owner: a.owner ?? null,
              dueDate: a.dueDate ?? null,
            })),
          }
        : null,
      // 不回傳 Blob 的真實 URL，前端用 /api/meetings/[id]/audio
      audio: m.audio ? { filename: m.audio.filename ?? null, size: m.audio.size ?? null } : null,
    },
  });
}
