import { Schema, model, models, deleteModel, type InferSchemaType, type Model } from "mongoose";

// 逐字稿的一段話（依發言順序）
const SegmentSchema = new Schema(
  {
    speaker: { type: String, trim: true },
    text: { type: String, required: true },
    startSec: Number, // 該段起始秒數（若有時間戳）
    endSec: Number,
  },
  { _id: false }
);

const ActionItemSchema = new Schema(
  {
    task: { type: String, required: true },
    owner: String,
    dueDate: String, // AI 抓到的原話（例如「週五前」），不一定是標準日期
    done: { type: Boolean, default: false },
  },
  { _id: false }
);

// AI 整理出來的結果
const AiSummarySchema = new Schema(
  {
    summary: String, // 整體摘要
    keyPoints: [String], // 重點
    decisions: [String], // 決議事項
    actionItems: [ActionItemSchema], // 待辦事項
    model: String, // 使用的模型
    generatedAt: Date,
  },
  { _id: false }
);

// 錄音檔（存在 Vercel Blob）。url 只存在伺服器端，不直接給前端，
// 前端一律透過 /api/meetings/[id]/audio 取得（會驗證擁有者）
const AudioSchema = new Schema(
  {
    url: { type: String, required: true },
    pathname: String,
    filename: String, // 使用者原始檔名
    size: Number,
    contentType: String,
  },
  { _id: false }
);

const MeetingSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    meetingDate: { type: Date, default: Date.now, index: true },
    participants: [String],
    durationSec: Number,

    // 逐字稿：完整原文 + 分段（分段為選填，之後可由原文解析）
    transcript: { type: String, required: true },
    segments: [SegmentSchema],
    language: { type: String, default: "zh-TW" },
    source: { type: String, enum: ["paste", "upload", "audio"], default: "paste" },

    status: {
      type: String,
      enum: ["pending", "processing", "done", "failed"],
      default: "pending",
      index: true,
    },
    error: String, // AI 處理失敗時的訊息

    ai: AiSummarySchema,
    audio: AudioSchema,
  },
  { timestamps: true }
);

export type MeetingDoc = InferSchemaType<typeof MeetingSchema>;

// dev 熱重載時避免沿用舊 schema
if (process.env.NODE_ENV !== "production" && models.Meeting) deleteModel("Meeting");

export const Meeting: Model<MeetingDoc> =
  (models.Meeting as Model<MeetingDoc>) || model<MeetingDoc>("Meeting", MeetingSchema);
