import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser, unauthorized } from "@/lib/auth";
import { Meeting } from "@/models/Meeting";

// 受保護的錄音檔：驗證擁有者後，由伺服器代為向 Blob 取檔再串流給瀏覽器
// （支援 Range，讓 <audio> 可以拖曳進度）
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return new Response("Not found", { status: 404 });

  await connectDB();
  const m = await Meeting.findOne({ _id: id, userId: user.id }).select("audio").lean();
  if (!m?.audio?.url) return new Response("Not found", { status: 404 });

  const range = request.headers.get("range");
  const upstream = await fetch(m.audio.url, { headers: range ? { range } : {} });
  if (!upstream.ok && upstream.status !== 206) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  for (const h of ["content-type", "content-length", "content-range", "accept-ranges"]) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }
  if (m.audio.contentType && !headers.get("content-type")) headers.set("content-type", m.audio.contentType);
  headers.set("cache-control", "private, no-store");

  return new Response(upstream.body, { status: upstream.status, headers });
}
