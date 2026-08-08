import mongoose from "mongoose";

const planSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["diet", "workout"], required: true },
    status: { type: String, enum: ["active", "archived"], default: "active" },
    source: { type: String, enum: ["ai", "admin", "template"], default: "ai" },
    goal: {
      type: String,
      enum: ["weight_loss", "weight_gain", "muscle_gain", "maintenance"],
    },
    content: { type: mongoose.Schema.Types.Mixed, required: true },
    promptTemplateKey: String,
    promptVersion: Number,
    model: String,
    tokenUsage: {
      prompt: Number,
      completion: Number,
    },
    flagged: {
      is: { type: Boolean, default: false },
      reason: String,
      by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      at: Date,
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

planSchema.index({ userId: 1, type: 1, status: 1 });

export default mongoose.models.Plan || mongoose.model("Plan", planSchema);
