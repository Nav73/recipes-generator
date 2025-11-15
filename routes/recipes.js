const express = require('express');
const router = express.Router();
const asyncHandler = require('../middleware/asyncHandler');
const recipeController = require('../controllers/recipeController');
const { protect } = require('../middleware/auth');

// Specific routes must come before parameterized routes
router.get('/', asyncHandler(recipeController.getAllRecipes));
router.get('/filter', asyncHandler(recipeController.filterRecipes));
router.post('/match', asyncHandler(recipeController.matchRecipes));
router.post('/', asyncHandler(recipeController.createRecipe)); // admin / seed

// Parameterized routes come after specific routes
router.get('/:id', asyncHandler(recipeController.getRecipeById));
router.post('/:id/rate', protect, asyncHandler(recipeController.rateRecipe));
router.post('/:id/favorite', protect, asyncHandler(recipeController.toggleFavorite));

module.exports = router;
