const Recipe = require('../models/Recipe');
const User = require('../models/User');

const normalize = s => (s || '').toLowerCase().trim();

const SUBSTITUTIONS = {
  milk: ['soy milk', 'almond milk'],
  butter: ['olive oil', 'coconut oil'],
  egg: ['flaxseed', 'chia seed'],
  'all-purpose flour': ['whole wheat flour', 'almond flour']
};

const checkSubstitution = (ing, userSet) => {
  const subs = SUBSTITUTIONS[ing];
  if (!subs) return false;
  return subs.some(s => userSet.has(normalize(s)));
};

const computeMatch = (recipe, userIngredients) => {
  const recipeNames = recipe.ingredients.map(i => normalize(i.name));
  const total = recipeNames.length;
  let matched = 0;
  const missing = [];
  const userSet = new Set(userIngredients.map(normalize));
  for (const r of recipeNames) {
    if (userSet.has(r)) matched += 1;
    else if (checkSubstitution(r, userSet)) matched += 0.6;
    else {
      const foundPartial = [...userSet].some(u => u.includes(r) || r.includes(u));
      if (foundPartial) matched += 0.8;
      else missing.push(r);
    }
  }
  const score = total === 0 ? 0 : matched / total;
  return { score: Number(score.toFixed(3)), missingIngredients: missing };
};

// GET /api/recipes
const getAllRecipes = async (req, res) => {
  const { page = 1, limit = 30 } = req.query;
  const skip = (page - 1) * limit;
  const recipes = await Recipe.find().skip(skip).limit(Number(limit));
  res.json(recipes);
};

// GET /api/recipes/:id
const getRecipeById = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) {
    res.status(404);
    throw new Error('Recipe not found');
  }
  res.json(recipe);
};

// POST /api/recipes 
const createRecipe = async (req, res) => {
  const recipe = await Recipe.create(req.body);
  res.status(201).json(recipe);
};

// GET /api/recipes/filter
const filterRecipes = async (req, res) => {
  const q = {};
  const { difficulty, maxTime, diet, cuisine, minCalories, maxCalories } = req.query;
  
  if (difficulty) {
    q.difficulty = difficulty.toLowerCase();
  }
  
  if (maxTime) {
    q.totalTimeMinutes = { $lte: Number(maxTime) };
  }
  
  if (diet) {
    q.dietaryRestrictions = { $in: [diet.toLowerCase()] };
  }
  
  // Case-insensitive cuisine matching
  if (cuisine) {
    // Escape special regex characters and match case-insensitively
    const escapedCuisine = cuisine.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    q.cuisine = { $regex: new RegExp(`^${escapedCuisine}$`, 'i') };
  }
  
  if (minCalories || maxCalories) {
    q['nutritionalInfo.calories'] = {};
    if (minCalories) q['nutritionalInfo.calories'].$gte = Number(minCalories);
    if (maxCalories) q['nutritionalInfo.calories'].$lte = Number(maxCalories);
  }
  
  const results = await Recipe.find(q).limit(200);
  res.json(results);
};

// POST /api/recipes/match
const matchRecipes = async (req, res) => {
  const { ingredients = [], diet, maxTime } = req.body;
  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    res.status(400);
    throw new Error('Provide at least one ingredient');
  }

  const q = {};
  if (diet) q.dietaryRestrictions = { $in: [diet.toLowerCase()] };
  if (maxTime) q.totalTimeMinutes = { $lte: Number(maxTime) };

  const candidates = await Recipe.find(q).limit(500);
  const matches = candidates.map(r => {
    const { score, missingIngredients } = computeMatch(r, ingredients);
    return { recipe: r, score, missingIngredients };
  }).filter(m => m.score > 0).sort((a,b)=>b.score-a.score).slice(0,50);

  res.json(matches);
};

// POST /api/recipes/:id/rate  protected
const rateRecipe = async (req, res) => {
  const { rating } = req.body;
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) {
    res.status(404);
    throw new Error('Recipe not found');
  }
  if (!rating || rating < 1 || rating > 5) {
    res.status(400);
    throw new Error('Rating must be between 1 and 5');
  }

  // update avg rating
  const totalScore = (recipe.rating * recipe.ratingCount) + rating;
  recipe.ratingCount = recipe.ratingCount + 1;
  recipe.rating = Number((totalScore / recipe.ratingCount).toFixed(2));
  await recipe.save();

  // save user rating
  const user = await User.findById(req.user._id);
  user.ratings.push({ recipe: recipe._id, rating });
  await user.save();

  res.json({ rating: recipe.rating, ratingCount: recipe.ratingCount });
};

// POST /api/recipes/:id/favorite  protected
const toggleFavorite = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) {
    res.status(404);
    throw new Error('Recipe not found');
  }
  const user = await User.findById(req.user._id);
  const idx = user.favorites.findIndex(f => f.toString() === recipe._id.toString());
  if (idx === -1) {
    user.favorites.push(recipe._id);
    recipe.favoritedBy.push(user._id);
  } else {
    user.favorites.splice(idx, 1);
    recipe.favoritedBy = recipe.favoritedBy.filter(u => u.toString() !== user._id.toString());
  }
  await user.save();
  await recipe.save();
  res.json({ favoriteCount: recipe.favoritedBy.length, favorites: user.favorites });
};

module.exports = {
  getAllRecipes,
  getRecipeById,
  createRecipe,
  filterRecipes,
  matchRecipes,
  rateRecipe,
  toggleFavorite
};
