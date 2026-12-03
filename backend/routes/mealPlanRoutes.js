const express = require('express');
const MealPlan = require('../models/MealPlan');
const Recipe = require('../models/Recipe');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

function buildGroceryList(plan) {
  const map = new Map();

  for (const slot of plan.slots || []) {
    const recipe = slot.recipe;
    if (!recipe || !Array.isArray(recipe.ingredients)) continue;
    for (const ing of recipe.ingredients) {
      const aisle = ing.aisle || 'Other';
      const key = `${aisle}::${ing.name.toLowerCase()}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          name: ing.name,
          aisle,
          quantities: [ing.quantity],
          count: 1,
          checked: (plan.checkedIngredients || []).includes(key),
        });
      } else {
        const existing = map.get(key);
        existing.quantities.push(ing.quantity);
        existing.count += 1;
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => a.aisle.localeCompare(b.aisle) || a.name.localeCompare(b.name));
}

async function getOrCreatePlan(userId) {
  let plan = await MealPlan.findOne({ user: userId }).populate('slots.recipe');
  if (!plan) {
    plan = await MealPlan.create({ user: userId, slots: [], checkedIngredients: [], customItems: [] });
  }
  return plan;
}

// GET /api/meal-plan
router.get('/', protect, async (req, res) => {
  try {
    const plan = await getOrCreatePlan(req.user._id);
    const groceryItems = buildGroceryList(plan);
    res.json({
      slots: plan.slots,
      groceryItems,
      customItems: plan.customItems,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load meal plan' });
  }
});

// POST /api/meal-plan/slot
router.post('/slot', protect, async (req, res) => {
  try {
    const { day, mealType, recipeId } = req.body;
    if (!day || !mealType || !recipeId) {
      return res.status(400).json({ message: 'day, mealType, and recipeId are required' });
    }

    const recipe = await Recipe.findById(recipeId);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });

    const plan = await getOrCreatePlan(req.user._id);
    // Replace existing recipe in same day + mealType if present
    const idx = plan.slots.findIndex((s) => s.day === day && s.mealType === mealType);
    if (idx >= 0) {
      plan.slots[idx].recipe = recipe._id;
    } else {
      plan.slots.push({ day, mealType, recipe: recipe._id });
    }

    await plan.save();
    await plan.populate('slots.recipe');
    res.status(201).json({
      slots: plan.slots,
      groceryItems: buildGroceryList(plan),
      customItems: plan.customItems,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to assign recipe to meal plan' });
  }
});

// DELETE /api/meal-plan/slot/:slotId
router.delete('/slot/:slotId', protect, async (req, res) => {
  try {
    const plan = await getOrCreatePlan(req.user._id);
    plan.slots = plan.slots.filter((s) => String(s._id) !== req.params.slotId);
    await plan.save();
    await plan.populate('slots.recipe');
    res.json({
      slots: plan.slots,
      groceryItems: buildGroceryList(plan),
      customItems: plan.customItems,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to remove meal plan slot' });
  }
});

// POST /api/meal-plan/grocery/toggle
router.post('/grocery/toggle', protect, async (req, res) => {
  try {
    const { key, customItemId } = req.body;
    const plan = await getOrCreatePlan(req.user._id);

    if (customItemId) {
      const item = plan.customItems.id(customItemId);
      if (!item) return res.status(404).json({ message: 'Custom item not found' });
      item.checked = !item.checked;
    } else if (key) {
      const exists = plan.checkedIngredients.includes(key);
      if (exists) {
        plan.checkedIngredients = plan.checkedIngredients.filter((k) => k !== key);
      } else {
        plan.checkedIngredients.push(key);
      }
    }

    await plan.save();
    await plan.populate('slots.recipe');
    res.json({
      groceryItems: buildGroceryList(plan),
      customItems: plan.customItems,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to toggle grocery item' });
  }
});

// POST /api/meal-plan/grocery/custom
router.post('/grocery/custom', protect, async (req, res) => {
  try {
    const { name, quantity = '1', aisle = 'Other' } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Item name is required' });
    }
    const plan = await getOrCreatePlan(req.user._id);
    plan.customItems.push({ name: name.trim(), quantity, aisle, checked: false });
    await plan.save();
    res.status(201).json({ customItems: plan.customItems });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to add custom grocery item' });
  }
});

// DELETE /api/meal-plan/grocery/custom/:itemId
router.delete('/grocery/custom/:itemId', protect, async (req, res) => {
  try {
    const plan = await getOrCreatePlan(req.user._id);
    plan.customItems = plan.customItems.filter((i) => String(i._id) !== req.params.itemId);
    await plan.save();
    res.json({ customItems: plan.customItems });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete custom grocery item' });
  }
});

module.exports = router;
