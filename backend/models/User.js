const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { calculateNutritionTargets } = require('../utils/nutritionCalculator');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['user', 'nutritionist', 'admin'], default: 'user' },
    profile: {
      age: { type: Number, default: 28, min: 13, max: 120 },
      gender: { type: String, enum: ['male', 'female', 'other'], default: 'other' },
      heightCm: { type: Number, default: 170, min: 80, max: 250 },
      weightKg: { type: Number, default: 70, min: 25, max: 350 },
      activityLevel: {
        type: String,
        enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'],
        default: 'moderate',
      },
      goal: {
        type: String,
        enum: ['lose_weight', 'maintain', 'gain_muscle'],
        default: 'maintain',
      },
      dietaryPreferences: [{ type: String }], // e.g., vegetarian, vegan, high-protein, gluten-free
      allergies: [{ type: String }], // e.g., peanuts, dairy, shellfish
      units: { type: String, enum: ['metric', 'imperial'], default: 'metric' },
    },
    targets: {
      bmr: { type: Number, default: 1600 },
      tdee: { type: Number, default: 2200 },
      targetCalories: { type: Number, default: 2200 },
      targetProtein: { type: Number, default: 138 },
      targetCarbs: { type: Number, default: 259 },
      targetFat: { type: Number, default: 68 },
    },
    consentToShareWithPro: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  if (this.isModified('profile') || this.isNew) {
    this.targets = calculateNutritionTargets(this.profile || {});
  }
  next();
});

userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
