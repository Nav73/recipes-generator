const mongoose = require('mongoose');

const IngredientSchema = new mongoose.Schema({
  name: { type: String, required: true, lowercase: true, trim: true },
  quantity: { type: String }
});

const NutritionalSchema = new mongoose.Schema({
  calories: { type: Number, default: 0 },
  protein: { type: Number, default: 0 },
  carbs: { type: Number, default: 0 },
  fats: { type: Number, default: 0 }
});

const RecipeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String },
  cuisine: { type: String, default: 'general' },
  ingredients: { type: [IngredientSchema], default: [] },
  instructions: { type: [String], default: [] },
  nutritionalInfo: { type: NutritionalSchema, default: () => ({}) },
  totalTimeMinutes: { type: Number, default: 0 },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
  dietaryRestrictions: { type: [String], default: [] },
  rating: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  favoritedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
});

// Text index for search functionality
RecipeSchema.index({ name: 'text', description: 'text' });
// Regular indexes for filtering
RecipeSchema.index({ cuisine: 1 });
RecipeSchema.index({ difficulty: 1 });
RecipeSchema.index({ totalTimeMinutes: 1 });

module.exports = mongoose.model('Recipe', RecipeSchema);
