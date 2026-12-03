const mongoose = require('mongoose');

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    quantity: { type: String, required: true },
    aisle: {
      type: String,
      enum: ['Produce', 'Proteins', 'Dairy & Alternatives', 'Grains & Pantry', 'Spices & Condiments', 'Other'],
      default: 'Other',
    },
  },
  { _id: false }
);

const recipeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    mealType: {
      type: String,
      enum: ['Breakfast', 'Lunch', 'Dinner', 'Snacks'],
      default: 'Lunch',
    },
    prepTimeMins: { type: Number, default: 20 },
    servings: { type: Number, default: 1 },
    calories: { type: Number, required: true },
    protein: { type: Number, required: true },
    carbs: { type: Number, required: true },
    fat: { type: Number, required: true },
    fiber: { type: Number, default: 4 },
    dietaryTags: [{ type: String }], // vegetarian, vegan, gluten-free, high-protein, dairy-free
    allergens: [{ type: String }],   // peanuts, dairy, gluten, soy, shellfish
    ingredients: [ingredientSchema],
    swaps: [{ original: String, alternative: String }],
    instructions: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Recipe', recipeSchema);
