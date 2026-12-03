/**
 * Mifflin-St Jeor BMR & TDEE Calculator + Daily Macro Targets
 */
const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_ADJUSTMENTS = {
  lose_weight: -400,
  maintain: 0,
  gain_muscle: 300,
};

function calculateNutritionTargets({
  age = 28,
  gender = 'other',
  heightCm = 170,
  weightKg = 70,
  activityLevel = 'moderate',
  goal = 'maintain',
}) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  let bmr = base;
  if (gender === 'male') bmr = base + 5;
  else if (gender === 'female') bmr = base - 161;
  else bmr = base - 78;

  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || 1.55;
  const tdee = Math.round(bmr * multiplier);
  const adjustment = GOAL_ADJUSTMENTS[goal] ?? 0;
  const targetCalories = Math.max(1200, Math.round(tdee + adjustment));

  // Macro split: 25% protein (4 kcal/g), 45% carbs (4 kcal/g), 30% fat (9 kcal/g)
  // Higher protein ratio for muscle gain or weight loss
  const proteinRatio = goal === 'gain_muscle' || goal === 'lose_weight' ? 0.3 : 0.25;
  const fatRatio = 0.28;
  const carbsRatio = 1 - proteinRatio - fatRatio;

  return {
    bmr: Math.round(bmr),
    tdee,
    targetCalories,
    targetProtein: Math.round((targetCalories * proteinRatio) / 4),
    targetCarbs: Math.round((targetCalories * carbsRatio) / 4),
    targetFat: Math.round((targetCalories * fatRatio) / 9),
  };
}

module.exports = { calculateNutritionTargets };
