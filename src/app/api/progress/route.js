import { requireUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import ProgressEntry from '@/models/progress-entry';
import User from '@/models/user';
import AiUsageLog from '@/models/ai-usage-log';
import { ok, withError, ApiError } from '@/lib/http';
import { generateProgressInsights } from '@/lib/ai/progress-insights';
import { getModelId, getProviderName } from '@/lib/ai/provider';
import { z } from 'zod';

/**
 * GET /api/progress
 * Fetch all progress entries for the user
 */
export const GET = withError(async (request) => {
  const user = await requireUser();

  await connectDB();

  const entries = await ProgressEntry.find({ userId: user._id })
    .sort({ weekOf: -1 })
    .lean();

  return ok(entries);
});

/**
 * POST /api/progress
 * Create a new progress entry with photo uploads
 * Accepts FormData with file uploads, or JSON with manual weight entry
 */
export const POST = withError(async (request) => {
  const user = await requireUser();
  await connectDB();

  const contentType = request.headers.get('content-type');
  let weekOf, weightKg, photoAssetIds = [];

  if (contentType?.includes('multipart/form-data')) {
    // Handle file uploads
    const formData = await request.formData();
    const files = formData.getAll('files');

    if (!files.length) {
      throw new ApiError(400, 'No files uploaded');
    }

    // Convert files to base64 data URLs
    for (const file of files) {
      const buffer = await file.arrayBuffer();
      const base64 = Buffer.from(buffer).toString('base64');
      const dataUrl = `data:${file.type};base64,${base64}`;
      photoAssetIds.push(dataUrl);
    }

    // Use current week for auto-uploaded photos
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    weekOf = weekStart.toISOString().split('T')[0];

    // Get user's latest weight or ask them to enter it
    const latestEntry = await ProgressEntry.findOne({ userId: user._id })
      .sort({ weekOf: -1 });
    weightKg = latestEntry?.weightKg || user.profile?.weightKg || 70;
  } else {
    // Handle JSON body
    const body = await request.json();
    const { weekOf: w, weightKg: wkg, photoAssetIds: pids } = body;

    if (!w || wkg === undefined) {
      throw new ApiError(400, 'weekOf and weightKg are required');
    }

    weekOf = w;
    weightKg = wkg;
    photoAssetIds = pids || [];
  }

  // Prevent multiple entries for the same week
  const existing = await ProgressEntry.findOne({ userId: user._id, weekOf });
  if (existing) {
    throw new ApiError(409, 'Entry already exists for this week');
  }

  // Generate AI insights if photos provided
  let aiInsights = null;
  if (photoAssetIds.length > 0) {
    const startTime = Date.now();
    try {
      aiInsights = await generateProgressInsights({
        user,
        photoAssetIds,
        weightKg,
      });

      // Log usage
      await AiUsageLog.create({
        userId: user._id,
        feature: 'progress_insights',
        provider: getProviderName(),
        model: getModelId(),
        promptTokens: 0,
        completionTokens: 0,
        latencyMs: Date.now() - startTime,
        success: true,
      });
    } catch (error) {
      console.error('Error generating insights:', error);
      // Continue without insights rather than failing
      aiInsights = null;
    }
  }

  const entry = await ProgressEntry.create({
    userId: user._id,
    weekOf,
    weightKg,
    photoAssetIds,
    aiInsights,
  });

  // Update user's weight in profile
  await User.updateOne(
    { _id: user._id },
    { 'profile.weightKg': weightKg }
  );

  return ok({ data: entry }, 201);
});
