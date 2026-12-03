const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.USE_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test_jwt_secret';

const { connectDB, disconnectDB } = require('../config/db');
const { ensureSeeded } = require('../seed');
const { createApp } = require('../server');

let server;
let baseUrl;
let token;
let foodId;
let recipeId;
let mealLogId;

async function req(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  return { status: res.status, data };
}

describe('Nutrition Assistant API end-to-end', () => {
  before(async () => {
    await connectDB();
    await ensureSeeded();
    const app = createApp();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}/api`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  });

  it('registers a user and computes BMR/TDEE/macro targets', async () => {
    const { status, data } = await req('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test User',
        email: 'test@nutripulse.local',
        password: 'password123',
        profile: { age: 26, gender: 'female', heightCm: 165, weightKg: 60, activityLevel: 'moderate', goal: 'maintain' },
      }),
    });
    assert.equal(status, 201);
    assert.ok(data.token);
    assert.ok(data.user.targets.bmr > 1000);
    assert.ok(data.user.targets.targetCalories > 1500);
    token = data.token;
  });

  it('searches seeded Indian and global foods', async () => {
    const { status, data } = await req('/foods?search=Idli');
    assert.equal(status, 200);
    assert.ok(data.foods.length >= 1);
    foodId = data.foods[0]._id;
  });

  it('logs a meal, updates servings, and summarizes daily totals', async () => {
    const createRes = await req('/meals', {
      method: 'POST',
      body: JSON.stringify({ mealType: 'Breakfast', foodItemId: foodId, servings: 1.5 }),
    });
    assert.equal(createRes.status, 201);
    mealLogId = createRes.data.log._id;

    const listRes = await req('/meals');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.data.logs.length, 1);
    assert.ok(listRes.data.totals.calories > 0);

    const delRes = await req(`/meals/${mealLogId}`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);
  });

  it('fetches recipes, logs one, plans it, and builds grocery list', async () => {
    const recRes = await req('/recipes');
    assert.equal(recRes.status, 200);
    assert.ok(recRes.data.recipes.length >= 1);
    recipeId = recRes.data.recipes[0]._id;

    const logRes = await req(`/recipes/${recipeId}/log`, { method: 'POST', body: JSON.stringify({}) });
    assert.equal(logRes.status, 201);

    const planRes = await req('/meal-plan/slot', {
      method: 'POST',
      body: JSON.stringify({ day: 'Monday', mealType: 'Breakfast', recipeId }),
    });
    assert.equal(planRes.status, 201);
    assert.ok(planRes.data.groceryItems.length >= 1);
  });

  it('loads nutritionist directory and creates consultation request', async () => {
    const dirRes = await req('/consultations/directory');
    assert.equal(dirRes.status, 200);
    assert.ok(dirRes.data.nutritionists.length >= 1);
    assert.ok(dirRes.data.articles.length >= 1);

    const bookRes = await req('/consultations', {
      method: 'POST',
      body: JSON.stringify({
        nutritionistId: dirRes.data.nutritionists[0].id,
        preferredDate: '2026-12-10',
        goalSummary: 'Improve protein intake',
        shareLogsConsent: true,
      }),
    });
    assert.equal(bookRes.status, 201);
    assert.equal(bookRes.data.consultation.shareLogsConsent, true);
  });
});
