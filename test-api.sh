#!/bin/bash
# Test the full API flow: login → get session → test endpoints → generate plan

API="http://localhost:3000"
DEMO_EMAIL="demo@fitness.local"
DEMO_PASS="demo1234"

echo "==================================="
echo "🧪 API Functionality Test"
echo "==================================="
echo ""

# Test 1: Check if server is running
echo "1️⃣  Checking server health..."
if ! curl -s "$API" > /dev/null 2>&1; then
  echo "❌ Server not running at $API"
  exit 1
fi
echo "✓ Server is responding"
echo ""

# Test 2: Login
echo "2️⃣  Testing login..."
LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$DEMO_EMAIL\",\"password\":\"$DEMO_PASS\"}" \
  -c /tmp/cookies.txt)

HTTP_CODE=$(echo "$LOGIN_RESPONSE" | tail -1)
BODY=$(echo "$LOGIN_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" != "200" ]; then
  echo "❌ Login failed (HTTP $HTTP_CODE)"
  echo "Response: $BODY"
  exit 1
fi

echo "✓ Login successful (HTTP $HTTP_CODE)"
echo ""

# Test 3: Check auth/me endpoint
echo "3️⃣  Testing /api/auth/me..."
ME_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$API/api/auth/me" \
  -b /tmp/cookies.txt)

HTTP_CODE=$(echo "$ME_RESPONSE" | tail -1)
BODY=$(echo "$ME_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" != "200" ]; then
  echo "❌ /api/auth/me failed (HTTP $HTTP_CODE)"
  echo "Response: $BODY"
  exit 1
fi

echo "✓ Auth check successful"
ONBOARDING=$(echo "$BODY" | grep -o '"onboardingComplete":[^,}]*')
echo "  $ONBOARDING"
echo ""

# Test 4: Check active plans
echo "4️⃣  Testing /api/plans/active..."
PLANS_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$API/api/plans/active" \
  -b /tmp/cookies.txt)

HTTP_CODE=$(echo "$PLANS_RESPONSE" | tail -1)
BODY=$(echo "$PLANS_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" != "200" ]; then
  echo "⚠️  /api/plans/active failed (HTTP $HTTP_CODE)"
  echo "Response: $BODY"
else
  echo "✓ Plans endpoint working"
  DIET=$(echo "$BODY" | grep -o '"type":"diet"' | head -1)
  WORKOUT=$(echo "$BODY" | grep -o '"type":"workout"' | head -1)
  echo "  Diet plan: ${DIET:-Not found}"
  echo "  Workout plan: ${WORKOUT:-Not found}"
fi
echo ""

# Test 5: Generate plan
echo "5️⃣  Testing plan generation (DIET)..."
GEN_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API/api/plans/generate" \
  -H "Content-Type: application/json" \
  -b /tmp/cookies.txt \
  -d '{"type":"diet"}' \
  --max-time 30)

HTTP_CODE=$(echo "$GEN_RESPONSE" | tail -1)
BODY=$(echo "$GEN_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" != "201" ] && [ "$HTTP_CODE" != "200" ]; then
  echo "❌ Plan generation failed (HTTP $HTTP_CODE)"
  echo "Response: $BODY"
  echo ""
  echo "DEBUGGING:"
  echo "  Full response:"
  echo "$BODY" | head -100
  exit 1
fi

echo "✓ Plan generation successful (HTTP $HTTP_CODE)"
PLAN_ID=$(echo "$BODY" | grep -o '"id":"[^"]*"' | head -1)
CALORIES=$(echo "$BODY" | grep -o '"dailyCalories":[^,}]*')
echo "  $PLAN_ID"
echo "  $CALORIES"
echo ""

echo "==================================="
echo "✅ All tests passed!"
echo "==================================="
echo ""
echo "Plan generation is working correctly."
echo "You can now:"
echo "  1. Visit http://localhost:3000"
echo "  2. Click login"
echo "  3. Enter demo@fitness.local / demo1234"
echo "  4. Click 'View plans' and generate new plans"
echo ""
