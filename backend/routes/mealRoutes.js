const express = require('express');
const MealLog = require('../models/MealLog');
const FoodItem = require('../models/FoodItem');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function summarizeLogs(logs) {
  return logs.reduce(
    (acc, item) => {
      acc.calories += item.calories;
      acc.protein += item.protein;
      acc.carbs += item.carbs;
      acc.fat += item.fat;
      acc.fiber += item.fiber || 0;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );
}

// GET /api/meals?date=YYYY-MM-DD
router.get('/', protect, async (req, res) => {
  try {
    const date = req.query.date || todayISO();
    const logs = await MealLog.find({ user: req.user._id, date }).sort({ createdAt: 1 });
    const totals = summarizeLogs(logs);

    // 7-day trend ending on `date`
    const end = new Date(date);
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(end);
      d.setDate(end.getDate() - i);
      dates.push(d.toISOString().slice(0, 10));
    }

    const weekLogs = await MealLog.find({
      user: req.user._id,
      date: { $in: dates },
    });

    const weeklyTrend = dates.map((d) => {
      const dayLogs = weekLogs.filter((l) => l.date === d);
      const dayTotals = summarizeLogs(dayLogs);
      return { date: d, ...dayTotals };
    });

    res.json({ date, logs, totals, weeklyTrend });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch meal logs' });
  }
});

// POST /api/meals
router.post('/', protect, async (req, res) => {
  try {
    const { date, mealType, foodItemId, foodName, servings = 1, servingSize, calories, protein, carbs, fat, fiber } = req.body;
    const logDate = date || todayISO();
    const multiplier = Math.max(0.1, Number(servings) || 1);

    let entryData = {
      user: req.user._id,
      date: logDate,
      mealType: mealType || 'Snacks',
      servings: multiplier,
    };

    if (foodItemId) {
      const food = await FoodItem.findById(foodItemId);
      if (!food) return res.status(404).json({ message: 'Food item not found' });
      entryData = {
        ...entryData,
        foodItem: food._id,
        foodName: food.name,
        servingSize: food.servingSize,
        calories: Math.round(food.calories * multiplier),
        protein: Math.round(food.protein * multiplier * 10) / 10,
        carbs: Math.round(food.carbs * multiplier * 10) / 10,
        fat: Math.round(food.fat * multiplier * 10) / 10,
        fiber: Math.round((food.fiber || 0) * multiplier * 10) / 10,
      };
    } else {
      if (!foodName || calories === undefined) {
        return res.status(400).json({ message: 'foodItemId or foodName + calories are required' });
      }
      entryData = {
        ...entryData,
        foodName,
        servingSize: servingSize || '1 serving',
        calories: Math.round(Number(calories) * multiplier),
        protein: Math.round(Number(protein || 0) * multiplier * 10) / 10,
        carbs: Math.round(Number(carbs || 0) * multiplier * 10) / 10,
        fat: Math.round(Number(fat || 0) * multiplier * 10) / 10,
        fiber: Math.round(Number(fiber || 0) * multiplier * 10) / 10,
      };
    }

    const log = await MealLog.create(entryData);
    res.status(201).json({ log });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to log meal' });
  }
});

// PUT /api/meals/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const log = await MealLog.findOne({ _id: req.params.id, user: req.user._id });
    if (!log) return res.status(404).json({ message: 'Meal log not found' });

    const { mealType, servings } = req.body;
    if (mealType) log.mealType = mealType;
    if (servings !== undefined && Number(servings) > 0) {
      const newServings = Number(servings);
      const ratio = newServings / (log.servings || 1);
      log.servings = newServings;
      log.calories = Math.round(log.calories * ratio);
      log.protein = Math.round(log.protein * ratio * 10) / 10;
      log.carbs = Math.round(log.carbs * ratio * 10) / 10;
      log.fat = Math.round(log.fat * ratio * 10) / 10;
      log.fiber = Math.round((log.fiber || 0) * ratio * 10) / 10;
    }

    await log.save();
    res.json({ log });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update meal log' });
  }
});

// DELETE /api/meals/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const deleted = await MealLog.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) return res.status(404).json({ message: 'Meal log not found' });
    res.json({ message: 'Meal log deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete meal log' });
  }
});

module.exports = router;
