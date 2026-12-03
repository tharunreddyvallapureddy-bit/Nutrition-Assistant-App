const mongoose = require('mongoose');

const mealLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    mealType: {
      type: String,
      enum: ['Breakfast', 'Lunch', 'Dinner', 'Snacks'],
      required: true,
    },
    foodItem: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem', default: null },
    foodName: { type: String, required: true },
    servings: { type: Number, required: true, min: 0.1, default: 1 },
    servingSize: { type: String, default: '1 serving' },
    calories: { type: Number, required: true, min: 0 },
    protein: { type: Number, required: true, min: 0 },
    carbs: { type: Number, required: true, min: 0 },
    fat: { type: Number, required: true, min: 0 },
    fiber: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

mealLogSchema.index({ user: 1, date: 1 });

module.exports = mongoose.model('MealLog', mealLogSchema);
