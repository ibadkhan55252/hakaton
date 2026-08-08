import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    status: { type: String, enum: ["active", "banned"], default: "active" },
    profile: {
      age: Number,
      sex: { type: String, enum: ["male", "female"] },
      heightCm: Number,
      weightKg: Number,
      allergies: { type: [String], default: [] },
      dietaryPrefs: { type: [String], default: [] },
      activityLevel: {
        type: String,
        enum: ["sedentary", "light", "moderate", "active"],
      },
      equipment: { type: String, enum: ["home", "gym"] },
    },
    goal: {
      type: String,
      enum: ["weight_loss", "weight_gain", "muscle_gain", "maintenance"],
    },
    onboardingComplete: { type: Boolean, default: false },
    currentStreak: { type: Number, default: 0 },
    bestStreak: { type: Number, default: 0 },
    fitnessScore: { type: Number, default: 0 },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", userSchema);
