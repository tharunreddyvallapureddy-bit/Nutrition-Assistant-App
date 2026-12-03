require('dotenv').config();
const FoodItem = require('./models/FoodItem');
const Recipe = require('./models/Recipe');
const { FOODS_SEED, RECIPES_SEED } = require('./data/seedData');
const { connectDB, disconnectDB } = require('./config/db');

async function ensureSeeded() {
  const foodCount = await FoodItem.countDocuments();
  if (foodCount === 0) {
    await FoodItem.insertMany(FOODS_SEED);
    console.log(`Seeded ${FOODS_SEED.length} food items`);
  }

  const recipeCount = await Recipe.countDocuments();
  if (recipeCount === 0) {
    await Recipe.insertMany(RECIPES_SEED);
    console.log(`Seeded ${RECIPES_SEED.length} recipes`);
  }
}

if (require.main === module) {
  connectDB()
    .then(async () => {
      await ensureSeeded();
      await disconnectDB();
      console.log('Seed complete');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { ensureSeeded };
