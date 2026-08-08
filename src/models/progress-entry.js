import mongoose from "mongoose";

const progressEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    weekOf: String, // YYYY-MM-DD (start of week)
    weightKg: Number,
    photoAssetIds: [String], // image URLs or data URLs
    aiInsights: {
      summary: String,
      changes: [String],
      suggestions: [String],
    },
  },
  { timestamps: true }
);

export default mongoose.models.ProgressEntry || mongoose.model("ProgressEntry", progressEntrySchema);
