import mongoose from "mongoose";

const systemLogSchema = new mongoose.Schema(
  {
    level: { type: String, enum: ["info", "warn", "error"], default: "info" },
    scope: { type: String, required: true },
    message: { type: String, required: true },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

systemLogSchema.index({ level: 1, createdAt: -1 });

export default mongoose.models.SystemLog ||
  mongoose.model("SystemLog", systemLogSchema);
