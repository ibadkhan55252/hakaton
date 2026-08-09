import { requireUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/user';
import HabitLog from '@/models/habit-log';
import { ok, withError, ApiError } from '@/lib/http';
import { calculateStreaks } from '@/lib/logic/streak';
import { z } from 'zod';

const habitLogSchema = z.object({
  date: z.string(), // YYYY-MM-DD
  meals: z.object({ target: z.number().optional(), completed: z.number().optional() }).optional(),
  waterMl: z.object({ target: z.number().optional(), consumed: z.number().optional() }).optional(),
  workoutDone: z.boolean().optional(),
  sleepHours: z.number().optional(),
});

/**
 * GET /api/habits?from=YYYY-MM-DD&to=YYYY-MM-DD
 */
export const GET = withError(async (request) => {
  const user = await requireUser();
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('from');
  const to = searchParams.get('to');

  await connectDB();

  let query = { userId: user._id };
  if (from && to) {
    query.date = { $gte: from, $lte: to };
  }

  const logs = await HabitLog.find(query).sort({ date: 1 }).lean();

  return ok(logs);
});

/**
 * PUT /api/habits
 * Upsert a day's HabitLog and recalculate streak
 */
export const PUT = withError(async (request) => {
  const user = await requireUser();
  const body = await request.json();

  const { date, meals, waterMl, workoutDone, sleepHours } = habitLogSchema.parse(body);

  await connectDB();

  // Determine completedAll
  let completedAll = true;
  if (meals && meals.target && meals.completed !== undefined) {
    completedAll = completedAll && meals.completed >= meals.target;
  }
  if (waterMl && waterMl.target && waterMl.consumed !== undefined) {
    completedAll = completedAll && waterMl.consumed >= waterMl.target;
  }
  if (workoutDone === false) {
    completedAll = false;
  }
  if (sleepHours === undefined || sleepHours < 7) {
    completedAll = false; // 7+ hours counts as logged (matches tracker UI)
  }

  // Upsert log
  const log = await HabitLog.findOneAndUpdate(
    { userId: user._id, date },
    {
      meals: meals || { target: 3, completed: 0 },
      waterMl: waterMl || { target: 2500, consumed: 0 },
      workoutDone: workoutDone || false,
      sleepHours: sleepHours || 0,
      completedAll,
    },
    { upsert: true, returnDocument: "after" }
  );

  // Recalculate streaks
  const allLogs = await HabitLog.find({ userId: user._id }).sort({ date: 1 }).lean();
  const { currentStreak, bestStreak } = calculateStreaks(allLogs, date);

  // Update user
  await User.findByIdAndUpdate(user._id, {
    currentStreak,
    bestStreak: Math.max(bestStreak, user.bestStreak || 0),
  });

  return ok({ data: log }, 200);
});
