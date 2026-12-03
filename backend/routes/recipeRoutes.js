const express = require('express');
const Recipe = require('../models/Recipe');
const MealLog = require('../models/MealLog');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/recipes?mealType=&maxCalories=&dietary=&excludeAllergens=&search=
router.get('/', async (req, res) => {
  try {
    const { mealType, maxCalories, dietary, excludeAllergens, search } = req.query;
    const query = {};

    if (mealType && mealType !== 'All') {
      query.mealType = mealType;
    }
    if (maxCalories && Number(maxCalories) > 0) {
      query.calories = { $lte: Number(maxCalories) };
    }
    if (dietary && dietary !== 'All') {
      query.dietaryTags = dietary;
    }
    if (excludeAllergens) {
      const list = excludeAllergens
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      if (list.length > 0) {
        query.allergens = { $nin: list };
      }
    }
    if (search && search.trim()) {
      query.title = { $regex: search.trim(), $options: 'i' };
    }

    const recipes = await Recipe.find(query).sort({ calories: 1 });
    res.json({ recipes });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch recipes' });
  }
});

// POST /api/recipes/:id/log - One-click "Log Recipe to Today's Diary"
router.post('/:id/log', protect, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });

    const { date, mealType, servings = 1 } = req.body;
    const logDate = date || new Date().toISOString().slice(0, 10);
    const multiplier = Math.max(0.1, Number(servings) || 1);

    const log = await MealLog.create({
      user: req.user._id,
      date: logDate,
      mealType: mealType || recipe.mealType,
      foodName: `${recipe.title} (Recipe)`,
      servings: multiplier,
      servingSize: '1 recipe serving',
      calories: Math.round(recipe.calories * multiplier),
      protein: Math.round(recipe.protein * multiplier * 10) / 10,
      carbs: Math.round(recipe.carbs * multiplier * 10) / 10,
      fat: Math.round(recipe.fat * multiplier * 10) / 10,
      fiber: Math.round((recipe.fiber || 0) * multiplier * 10) / 10,
    });

    res.status(201).json({ log });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to log recipe' });
  }
});

module.exports = router;
