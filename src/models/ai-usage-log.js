import mongoose from "mongoose";

const aiUsageLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    feature: {
      type: String,
      enum: ["plan", "diet_plan", "workout_plan", "chat", "progress_insights"],
      required: true,
    },
    provider: String,
    model: String,
    promptTokens: Number,
    completionTokens: Number,
    latencyMs: Number,
    success: { type: Boolean, default: true },
    error: String,
  },
  { timestamps: true }
);

export default mongoose.models.AiUsageLog ||
  mongoose.model("AiUsageLog", aiUsageLogSchema);
