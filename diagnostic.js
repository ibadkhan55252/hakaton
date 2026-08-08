#!/usr/bin/env node
/**
 * Comprehensive diagnostic check
 * Verifies all critical systems are working
 */
import fs from "fs";
import { connectDB } from "./src/lib/db.js";
import { env } from "./src/lib/env.js";
import User from "./src/models/user.js";
import Plan from "./src/models/plan.js";
import PromptTemplate from "./src/models/prompt-template.js";
import { hasAiKey, getModelId, getProviderName } from "./src/lib/ai/provider.js";

const checks = {
  passed: [],
  failed: [],
  warnings: [],
};

async function check(name, fn) {
  try {
    await fn();
    checks.passed.push(name);
    console.log(`✓ ${name}`);
  } catch (error) {
    checks.failed.push({ name, error: error.message });
    console.error(`✗ ${name}: ${error.message}`);
  }
}

async function warn(name, fn) {
  try {
    await fn();
  } catch (error) {
    checks.warnings.push({ name, warning: error.message });
    console.warn(`⚠ ${name}: ${error.message}`);
  }
}

async function main() {
  console.log("\n=== AI Fitness Coach — System Diagnostic ===\n");

  // 1. Environment
  console.log("📋 Environment Variables:");
  await check("Environment loaded", async () => {
    if (!env.MONGODB_URI) throw new Error("MONGODB_URI missing");
    if (!env.JWT_SECRET) throw new Error("JWT_SECRET missing");
    if (!env.OPENAI_API_KEY && !env.GOOGLE_GENERATIVE_AI_API_KEY) {
      throw new Error("Neither OPENAI_API_KEY nor GOOGLE_GENERATIVE_AI_API_KEY set");
    }
  });

  // 2. AI Configuration
  console.log("\n🤖 AI Configuration:");
  await check("AI provider configured", () => {
    if (!hasAiKey()) throw new Error("No AI API key configured");
    console.log(`  Provider: ${getProviderName()} (model: ${getModelId()})`);
  });

  // 3. Database Connection
  console.log("\n🗄️  Database:");
  await check("MongoDB connection", async () => {
    await connectDB();
  });

  // 4. Database Collections
  console.log("\n📚 Collections:");
  await check("User model", async () => {
    const count = await User.countDocuments();
    console.log(`  ${count} users found`);
    if (count === 0) throw new Error("No users in database — run 'npm run seed'");
  });

  await check("Plan model", async () => {
    const count = await Plan.countDocuments();
    console.log(`  ${count} plans found`);
  });

  await check("PromptTemplate model", async () => {
    const count = await PromptTemplate.countDocuments();
    console.log(`  ${count} prompt templates found`);
    if (count < 4) throw new Error("Missing prompt templates — run 'npm run seed'");
  });

  // 5. Demo User
  console.log("\n👤 Demo User:");
  await check("Demo user exists", async () => {
    const demo = await User.findOne({ email: "demo@fitness.local" });
    if (!demo) throw new Error("Demo user not found — run 'npm run seed'");
    console.log(`  Email: ${demo.email}`);
    console.log(`  Onboarding: ${demo.onboardingComplete ? "✓ Complete" : "✗ Incomplete"}`);
    if (!demo.onboardingComplete) throw new Error("Demo user onboarding not complete");
    console.log(`  Goal: ${demo.goal}`);
    console.log(`  Profile: age=${demo.profile?.age}, sex=${demo.profile?.sex}, height=${demo.profile?.heightCm}cm, weight=${demo.profile?.weightKg}kg`);
  });

  // 6. Admin User
  console.log("\n🔐 Admin User:");
  await check("Admin user exists", async () => {
    const admin = await User.findOne({ email: env.ADMIN_EMAIL });
    if (!admin) throw new Error(`Admin user not found for ${env.ADMIN_EMAIL} — run 'npm run seed'`);
    console.log(`  Email: ${admin.email}`);
    console.log(`  Role: ${admin.role}`);
  });

  // 7. File System
  console.log("\n📁 File System:");
  await check("Upload directory exists", () => {
    if (!fs.existsSync(env.UPLOAD_DIR)) {
      fs.mkdirSync(env.UPLOAD_DIR, { recursive: true });
    }
  });

  await check("Storage directory writable", async () => {
    const testFile = `${env.UPLOAD_DIR}/.diagnostic-test`;
    fs.writeFileSync(testFile, "test");
    fs.unlinkSync(testFile);
  });

  // 8. Build Check
  console.log("\n🔨 Build Status:");
  await warn("Next.js build output", () => {
    if (!fs.existsSync(".next")) throw new Error(".next directory missing — run 'npm run build'");
  });

  // Summary
  console.log("\n" + "=".repeat(50));
  console.log("SUMMARY");
  console.log("=".repeat(50));
  console.log(`✓ Passed: ${checks.passed.length}`);
  console.log(`✗ Failed: ${checks.failed.length}`);
  console.log(`⚠ Warnings: ${checks.warnings.length}\n`);

  if (checks.failed.length > 0) {
    console.log("❌ FAILURES:");
    checks.failed.forEach(({ name, error }) => {
      console.log(`  • ${name}: ${error}`);
    });
    console.log("\nFix the above and run this diagnostic again.\n");
    process.exit(1);
  }

  if (checks.warnings.length > 0) {
    console.log("⚠️  WARNINGS:");
    checks.warnings.forEach(({ name, warning }) => {
      console.log(`  • ${name}: ${warning}`);
    });
  }

  console.log("✅ All critical systems operational!\n");
  console.log("Next steps:");
  console.log("  1. npm run dev          — Start development server");
  console.log("  2. Open http://localhost:3000");
  console.log("  3. Log in with demo@fitness.local / demo1234");
  console.log("  4. Click 'View plans' → 'Generate Diet Plan'\n");

  process.exit(0);
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
