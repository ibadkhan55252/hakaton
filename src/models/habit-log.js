import mongoose from "mongoose";

const habitLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: String, required: true }, // YYYY-MM-DD (user-local)
    meals: {
      target: Number,
      completed: Number,
    },
    waterMl: {
      target: { type: Number, default: 2500 },
      consumed: { type: Number, default: 0 },
    },
    workoutDone: { type: Boolean, default: false },
    sleepHours: Number,
    completedAll: { type: Boolean, default: false }, // derived
  },
  { timestamps: true }
);

// Unique index: one log per user per day
habitLogSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.models.HabitLog || mongoose.model("HabitLog", habitLogSchema);
