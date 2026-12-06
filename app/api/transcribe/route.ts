import { randomUUID } from "node:crypto";
import { put, del } from "@vercel/blob";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser, unauthorized } from "@/lib/auth";
import { Meeting } from "@/models/Meeting";

const MAX_BYTES = 25 * 1024 * 1024; // OpenAI 單檔上限 25MB
// 只有 whisper-1 支援 verbose_json（含時間軸分段）
const MODEL = "whisper-1";

const SUMMARY_MODEL = "gpt-4o-mini";

const SUMMARY_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string", description: "整場會議的摘要，3~5 句" },
    keyPoints: { type: "array", items: { type: "string" } },
    actionItems: {
      type: "array",
      items: {
        type: "object",
        properties: {
          task: { type: "string" },
          owner: { type: ["string", "null"], description: "負責人，未提及則為 null" },
          dueDate: { type: ["string", "null"], description: "期限（照原話），未提及則為 null" },
        },
        required: ["task", "owner", "dueDate"],
        additionalProperties: false,
      },
    },
  },
  required: ["summary", "keyPoints", "actionItems"],
  additionalProperties: false,
};

async function summarize(apiKey: string, transcript: string) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: SUMMARY_MODEL,
      messages: [
        {
          role: "system",
          content:
            "你是會議記錄助理。根據逐字稿整理摘要、重點與待辦事項。使用與逐字稿相同的語言（中文請用繁體）。只根據逐字稿內容，不要捏造；沒有待辦事項就回傳空陣列。",
        },
        { role: "user", content: transcript },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: "meeting_summary", strict: true, schema: SUMMARY_SCHEMA },
      },
    }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error?.message ?? "AI 整理失敗");
  return JSON.parse(data.choices[0].message.content);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "伺服器未設定 OPENAI_API_KEY" }, { status: 500 });
  }

  let file: FormDataEntryValue | null;
  let title = "";
  try {
    const form = await request.formData();
    file = form.get("file");
    title = String(form.get("title") ?? "").trim().slice(0, 100);
  } catch {
    return Response.json({ error: "請以 multipart/form-data 上傳" }, { status: 400 });
  }

  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "請選擇音檔（欄位名稱 file）" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "檔案超過 25MB 上限" }, { status: 413 });
  }

  const body = new FormData();
  body.append("file", file, file.name);
  body.append("model", MODEL);
  body.append("response_format", "verbose_json");
  body.append("timestamp_granularities[]", "segment");

  let res: Response;
  try {
    res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body,
    });
  } catch {
    return Response.json({ error: "無法連線到 OpenAI" }, { status: 502 });
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    return Response.json(
      { error: data?.error?.message ?? "語音轉文字失敗" },
      { status: res.status === 400 ? 400 : 502 }
    );
  }

  if (!data.text?.trim()) {
    return Response.json({ error: "沒有辨識到任何語音內容" }, { status: 422 });
  }

  let summary = null;
  let summaryError: string | null = null;
  if (data.text?.trim()) {
    try {
      summary = await summarize(apiKey, data.text);
    } catch (e) {
      summaryError = e instanceof Error ? e.message : "AI 整理失敗";
    }
  }

  // 錄音檔存到 Vercel Blob（路徑含使用者 id 與隨機 UUID）
  const ext = (file.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  let audio: { url: string; pathname: string; filename: string; size: number; contentType: string } | null = null;
  let audioError: string | null = null;
  try {
    const blob = await put(`audio/${user.id}/${randomUUID()}.${ext}`, file, {
      access: "public", // 目前的 Blob store 是 public；URL 不會給前端，改走受保護的 audio API
      addRandomSuffix: true,
      contentType: file.type || undefined,
    });
    audio = {
      url: blob.url,
      pathname: blob.pathname,
      filename: file.name,
      size: file.size,
      contentType: file.type,
    };
  } catch (e) {
    audioError = e instanceof Error ? e.message : "錄音檔儲存失敗";
  }

  const segments = (data.segments ?? []).map(
    (seg: { start: number; end: number; text: string }) => ({
      startSec: seg.start,
      endSec: seg.end,
      text: seg.text.trim(),
    })
  );

  // 沒填名稱時，用檔名（去掉副檔名）
  const fallbackTitle = title || file.name.replace(/\.[^.]+$/, "") || "未命名會議";

  // 存進 MongoDB（綁定使用者）
  let id: string | null = null;
  let saveError: string | null = null;
  try {
    await connectDB();
    const meeting = await Meeting.create({
      userId: user.id,
      title: fallbackTitle,
      transcript: data.text,
      segments,
      durationSec: data.duration,
      source: "upload",
      status: summary ? "done" : "failed",
      error: summaryError ?? undefined,
      ai: summary
        ? { ...summary, model: SUMMARY_MODEL, generatedAt: new Date() }
        : undefined,
      audio: audio ?? undefined,
    });
    id = String(meeting._id);
  } catch (e) {
    saveError = e instanceof Error ? e.message : "儲存失敗";
    if (audio) await del(audio.url).catch(() => {}); // 避免留下沒人引用的檔案
  }

  return Response.json({
    id,
    title: fallbackTitle,
    transcript: data.text,
    segments,
    summary,
    summaryError,
    audioError,
    saveError,
    durationSec: data.duration,
    filename: file.name,
    model: MODEL,
  });
}
