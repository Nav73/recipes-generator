const User = require('../models/User');
const Recipe = require('../models/Recipe');

// GET /api/users/me
const getMe = async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'favorites',
    select: 'name cuisine rating difficulty totalTimeMinutes'
  });
  res.json(user);
};

// PUT /api/users/me
const updateMe = async (req, res) => {
  const { name, email, password } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (name) user.name = name;
  if (email) user.email = email;
  if (password) {
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
  }
  await user.save();
  res.json({ id: user._id, name: user.name, email: user.email });
};

// DELETE /api/users/me
const deleteMe = async (req, res) => {
  // Remove references in recipes (favoritedBy)
  await Recipe.updateMany({}, { $pull: { favoritedBy: req.user._id } });
  await User.findByIdAndDelete(req.user._id);
  res.json({ message: 'User deleted' });
};

// GET /api/users/me/suggestions
const getSuggestions = async (req, res) => {
  const user = await User.findById(req.user._id).populate('favorites');
  const cuisineCount = {};
  const diffCount = {};
  for (const fav of user.favorites || []) {
    if (fav.cuisine) cuisineCount[fav.cuisine] = (cuisineCount[fav.cuisine] || 0) + 1;
    if (fav.difficulty) diffCount[fav.difficulty] = (diffCount[fav.difficulty] || 0) + 1;
  }
  const preferredCuisine = Object.entries(cuisineCount).sort((a,b)=>b[1]-a[1])[0]?.[0];
  const preferredDifficulty = Object.entries(diffCount).sort((a,b)=>b[1]-a[1])[0]?.[0];

  const q = {};
  if (preferredCuisine) q.cuisine = preferredCuisine;
  if (preferredDifficulty) q.difficulty = preferredDifficulty;

  const candidates = await Recipe.find(q).limit(50);
  candidates.sort((a,b) => b.rating - a.rating);
  const suggestions = candidates.slice(0, 10);
  res.json({ suggestions });
};

module.exports = { getMe, updateMe, deleteMe, getSuggestions };
