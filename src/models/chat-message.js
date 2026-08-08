import mongoose from "mongoose";

const chatMessageSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    flagged: {
      is: { type: Boolean, default: false },
      reason: String,
      by: mongoose.Schema.Types.ObjectId, // admin who flagged
    },
    tokenUsage: {
      prompt: Number,
      completion: Number,
    },
  },
  { timestamps: true }
);

// Index for efficient history retrieval
chatMessageSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.models.ChatMessage || mongoose.model("ChatMessage", chatMessageSchema);
