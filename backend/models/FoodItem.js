const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    category: {
      type: String,
      enum: ['Indian', 'Global', 'Grain', 'Protein', 'Dairy', 'Fruit', 'Vegetable', 'Snack', 'Beverage'],
      default: 'Global',
      index: true,
    },
    servingSize: { type: String, required: true, default: '100g' },
    calories: { type: Number, required: true, min: 0 },
    protein: { type: Number, required: true, min: 0 },
    carbs: { type: Number, required: true, min: 0 },
    fat: { type: Number, required: true, min: 0 },
    fiber: { type: Number, default: 0, min: 0 },
    micronutrients: {
      ironMg: { type: Number, default: 0 },
      calciumMg: { type: Number, default: 0 },
      vitaminCMg: { type: Number, default: 0 },
      sodiumMg: { type: Number, default: 0 },
    },
    dietaryTags: [{ type: String }], // e.g., vegetarian, vegan, gluten-free
    verified: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

foodItemSchema.index({ name: 'text', category: 'text' });

module.exports = mongoose.model('FoodItem', foodItemSchema);
