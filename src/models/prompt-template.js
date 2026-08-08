import mongoose from "mongoose";

const promptTemplateSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      enum: ["diet_plan", "workout_plan", "chat_system", "progress_insights"],
    },
    content: { type: String, required: true }, // with {{placeholders}}
    version: { type: Number, default: 1 },
    variables: { type: [String], default: [] }, // placeholder names
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    history: [
      {
        version: Number,
        content: String,
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.PromptTemplate ||
  mongoose.model("PromptTemplate", promptTemplateSchema);
