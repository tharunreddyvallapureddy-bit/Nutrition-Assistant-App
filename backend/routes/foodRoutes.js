const express = require('express');
const FoodItem = require('../models/FoodItem');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/foods?search=&category=&dietaryTag=
router.get('/', async (req, res) => {
  try {
    const { search, category, dietaryTag } = req.query;
    const query = {};

    if (search && search.trim()) {
      query.name = { $regex: search.trim(), $options: 'i' };
    }
    if (category && category !== 'All') {
      query.category = category;
    }
    if (dietaryTag && dietaryTag !== 'All') {
      query.dietaryTags = dietaryTag;
    }

    const foods = await FoodItem.find(query).sort({ verified: -1, name: 1 }).limit(100);
    res.json({ foods });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch foods' });
  }
});

// POST /api/foods (custom food item)
router.post('/', protect, async (req, res) => {
  try {
    const { name, category, servingSize, calories, protein, carbs, fat, fiber, dietaryTags } = req.body;
    if (!name || calories === undefined || protein === undefined || carbs === undefined || fat === undefined) {
      return res.status(400).json({ message: 'Name, calories, protein, carbs, and fat are required' });
    }

    const food = await FoodItem.create({
      name,
      category: category || 'Global',
      servingSize: servingSize || '1 serving',
      calories: Number(calories),
      protein: Number(protein),
      carbs: Number(carbs),
      fat: Number(fat),
      fiber: Number(fiber || 0),
      dietaryTags: Array.isArray(dietaryTags) ? dietaryTags : [],
      verified: false,
      createdBy: req.user._id,
    });

    res.status(201).json({ food });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to create food item' });
  }
});

module.exports = router;
