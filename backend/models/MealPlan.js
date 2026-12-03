const mongoose = require('mongoose');

const plannedSlotSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true,
    },
    mealType: {
      type: String,
      enum: ['Breakfast', 'Lunch', 'Dinner', 'Snacks'],
      required: true,
    },
    recipe: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe', required: true },
  },
  { _id: true }
);

const customGroceryItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    quantity: { type: String, default: '1' },
    aisle: { type: String, default: 'Other' },
    checked: { type: Boolean, default: false },
  },
  { _id: true }
);

const mealPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    slots: [plannedSlotSchema],
    checkedIngredients: [{ type: String }], // keyed by `${aisle}::${name.toLowerCase()}`
    customItems: [customGroceryItemSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('MealPlan', mealPlanSchema);
