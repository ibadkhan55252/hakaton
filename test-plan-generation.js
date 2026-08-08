#!/usr/bin/env node
/**
 * Test plan generation flow end-to-end
 * Simulates what happens when user clicks "Generate plan"
 */
import { connectDB } from "./src/lib/db.js";
import User from "./src/models/user.js";
import { generatePlanForUser, toSafePlan } from "./src/lib/ai/generate-plan.js";

async function main() {
  console.log("\n=== Plan Generation Test ===\n");

  try {
    // 1. Connect to DB
    console.log("1. Connecting to MongoDB...");
    await connectDB();
    console.log("   ✓ Connected\n");

    // 2. Find demo user
    console.log("2. Finding demo user...");
    const user = await User.findOne({ email: "demo@fitness.local" });
    if (!user) throw new Error("Demo user not found");
    console.log(`   ✓ Found: ${user.name} (${user.email})`);
    console.log(`   ✓ Onboarding complete: ${user.onboardingComplete}`);
    console.log(`   ✓ Goal: ${user.goal}`);
    console.log(`   ✓ Profile: ${JSON.stringify(user.profile, null, 2)}\n`);

    // 3. Validate user has complete profile
    console.log("3. Validating user profile...");
    const required = ["age", "sex", "heightCm", "weightKg", "activityLevel", "equipment"];
    for (const field of required) {
      if (!user.profile?.[field]) {
        throw new Error(`Missing profile field: ${field}`);
      }
    }
    console.log("   ✓ All required profile fields present\n");

    // 4. Test Diet Plan Generation
    console.log("4. Generating DIET plan...");
    try {
      const dietPlan = await generatePlanForUser(user, "diet");
      console.log("   ✓ Diet plan generated!");
      console.log(`   ✓ Plan ID: ${dietPlan._id}`);
      console.log(`   ✓ Daily calories: ${dietPlan.content.dailyCalories}`);
      console.log(`   ✓ Macros: P=${dietPlan.content.macros.proteinG}g, C=${dietPlan.content.macros.carbsG}g, F=${dietPlan.content.macros.fatG}g`);
      console.log(`   ✓ Days: ${dietPlan.content.days.length}`);
      console.log(`   ✓ Tokens used: prompt=${dietPlan.tokenUsage.prompt}, completion=${dietPlan.tokenUsage.completion}\n`);
    } catch (error) {
      console.error(`   ✗ DIET PLAN FAILED: ${error.message}\n`);
      throw error;
    }

    // 5. Test Workout Plan Generation
    console.log("5. Generating WORKOUT plan...");
    try {
      const workoutPlan = await generatePlanForUser(user, "workout");
      console.log("   ✓ Workout plan generated!");
      console.log(`   ✓ Plan ID: ${workoutPlan._id}`);
      console.log(`   ✓ Split: ${workoutPlan.content.split}`);
      console.log(`   ✓ Days per week: ${workoutPlan.content.daysPerWeek}`);
      console.log(`   ✓ Days: ${workoutPlan.content.days.length}`);
      console.log(`   ✓ Tokens used: prompt=${workoutPlan.tokenUsage.prompt}, completion=${workoutPlan.tokenUsage.completion}\n`);
    } catch (error) {
      console.error(`   ✗ WORKOUT PLAN FAILED: ${error.message}\n`);
      throw error;
    }

    console.log("✅ All tests passed! Plan generation is working.\n");

  } catch (error) {
    console.error(`\n❌ Test failed: ${error.message}\n`);
    console.error("Debug info:");
    console.error(error.stack);
    process.exit(1);
  }
}

main();
