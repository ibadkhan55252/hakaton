# Testing Guide

## Quick Start (Pre-seeded Users)

### 1. Run the seed script
```bash
npm run seed
```

This creates:
- **Admin user**: `admin@fitness.local` / `change-me` (default from .env.example)
- **Demo user**: `demo@fitness.local` / `demo1234` (fully onboarded)
- **Demo plans**: Diet and workout plans already generated
- **Prompt templates**: System templates for plan generation

### 2. Log in as Demo User
1. Go to http://localhost:3000/login
2. Email: `demo@fitness.local`
3. Password: `demo1234`
4. Should redirect to `/dashboard` (onboarding complete)

### 3. Try Plan Generation
1. On dashboard, click **"View plans"** button
2. Click **"Generate Diet Plan"** or **"Generate Workout Plan"**
3. Should generate a new plan using the AI API key you configured in `.env.local`

## Troubleshooting

### Issue: "Plan generation failed"

**Check 1: Is onboarding complete?**
```bash
curl -X GET http://localhost:3000/api/debug/user \
  -H "Cookie: token=YOUR_JWT_TOKEN"
```
Look for `"onboardingComplete": true`

**Check 2: Is API key configured?**
```bash
grep -E "OPENAI_API_KEY|GOOGLE_GENERATIVE_AI_API_KEY" .env.local
```
Should have at least one API key set.

**Check 3: Is profile data complete?**
The response from `/api/debug/user` should show:
- `profile.age`
- `profile.sex`
- `profile.heightCm`
- `profile.weightKg`
- `profile.activityLevel`
- `profile.equipment`
- `goal` (weight_loss, muscle_gain, maintenance, etc.)

### Issue: Onboarding not saving

1. Visit http://localhost:3000/onboarding
2. Fill out all 4 steps completely
3. Click "Create my AI plan"
4. Should redirect to `/dashboard` (not stay on onboarding)

If stuck on onboarding:
```bash
# Check if profile saved
curl -X GET http://localhost:3000/api/profile
```

## Manual User Creation

To create a new test user manually:

```bash
node -e "
import bcrypt from 'bcryptjs';
import { connectDB } from './src/lib/db.js';
import User from './src/models/user.js';

await connectDB();
const hash = await bcrypt.hash('testpass123', 12);
const user = await User.create({
  name: 'Test User',
  email: 'test@fitness.local',
  passwordHash: hash,
  goal: 'weight_loss',
  onboardingComplete: true,
  profile: {
    age: 30,
    sex: 'male',
    heightCm: 175,
    weightKg: 80,
    activityLevel: 'moderate',
    equipment: 'gym',
    allergies: [],
    dietaryPrefs: [],
  },
});
console.log('Created user:', user.email);
" --input-type=module
```

## Environment Variables Required

Copy `.env.example` to `.env.local` and fill in:

```env
MONGODB_URI=mongodb://localhost:27017/ai-fitness-coach
JWT_SECRET=your-secret-32-chars-minimum
AI_PROVIDER=openai  # or google
OPENAI_API_KEY=sk-...          # Required if using OpenAI
GOOGLE_GENERATIVE_AI_API_KEY=  # Required if using Google
UPLOAD_DIR=./storage/uploads
ADMIN_EMAIL=admin@fitness.local
ADMIN_PASSWORD=change-me
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Useful API Endpoints

**Check current user:**
```bash
curl -X GET http://localhost:3000/api/auth/me
```

**Check onboarding status:**
```bash
curl -X GET http://localhost:3000/api/onboarding
```

**Complete onboarding:**
```bash
curl -X POST http://localhost:3000/api/onboarding \
  -H "Content-Type: application/json" \
  -d '{
    "goal": "weight_loss",
    "profile": {
      "age": 30,
      "sex": "male",
      "heightCm": 175,
      "weightKg": 80,
      "activityLevel": "moderate",
      "equipment": "gym",
      "allergies": [],
      "dietaryPrefs": []
    }
  }'
```

**Generate a plan:**
```bash
curl -X POST http://localhost:3000/api/plans/generate \
  -H "Content-Type: application/json" \
  -d '{ "type": "diet" }'
```

## Dev Server Status

- Dev server running at: http://localhost:3000
- MongoDB should be running at: mongodb://localhost:27017
- Build should pass: `npm run build`
- Linting should pass: `npm run lint`
