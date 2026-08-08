import mongoose from "mongoose";

const flagSchema = new mongoose.Schema(
  {
    targetType: { type: String, enum: ["plan", "image", "chat_message", "user"], required: true },
    targetId: mongoose.Schema.Types.ObjectId,
    raisedBy: { type: mongoose.Schema.Types.Mixed, required: true }, // 'system' or ObjectId
    reason: String,
    status: { type: String, enum: ["open", "resolved", "dismissed"], default: "open" },
    resolvedBy: mongoose.Schema.Types.ObjectId,
    resolution: String,
  },
  { timestamps: true }
);

flagSchema.index({ status: 1, targetType: 1 });

export default mongoose.models.Flag || mongoose.model("Flag", flagSchema);
