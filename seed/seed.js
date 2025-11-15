require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Recipe = require('../models/Recipe');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

const seedRecipes = [
  {
    "name": "Paneer Butter Masala",
    "cuisine": "Indian",
    "description": "Rich and creamy paneer curry cooked in buttery tomato gravy.",
    "ingredients": [
      { "name": "paneer", "quantity": "200g" },
      { "name": "butter", "quantity": "2 tbsp" },
      { "name": "tomatoes", "quantity": "3 large" },
      { "name": "cream", "quantity": "3 tbsp" },
      { "name": "garlic", "quantity": "4 cloves" },
      { "name": "garam masala", "quantity": "1 tsp" }
    ],
    "instructions": [
      "Blend tomatoes and cook the puree with spices.",
      "Add butter, paneer cubes, and simmer.",
      "Finish with cream and serve hot."
    ],
    "nutritionalInfo": {
      "calories": 450,
      "protein": 14,
     "carbs": 20,
      "fats": 32
    },
    "difficulty": "medium",
    "totalTimeMinutes": 35,
    "dietaryRestrictions": ["vegetarian"]
  },

  {
    "name": "Veg Fried Rice",
    "cuisine": "Chinese",
    "description": "Quick Indo-Chinese style fried rice with vegetables.",
    "ingredients": [
      { "name": "rice", "quantity": "2 cups cooked" },
      { "name": "carrot", "quantity": "1/2 cup" },
      { "name": "beans", "quantity": "1/4 cup" },
      { "name": "soy sauce", "quantity": "2 tsp" },
      { "name": "spring onion", "quantity": "2 tbsp" }
    ],
    "instructions": [
      "Stir fry vegetables on high heat.",
      "Add cooked rice, sauces, and toss well."
    ],
    "nutritionalInfo": {
      "calories": 380,
      "protein": 8,
      "carbs": 55,
      "fats": 10
    },
    "difficulty": "easy",
    "totalTimeMinutes": 20,
    "dietaryRestrictions": ["vegetarian"]
  },

  {
    "name": "Margherita Pizza",
    "cuisine": "Italian",
    "description": "Classic pizza topped with fresh mozzarella and basil.",
    "ingredients": [
      { "name": "pizza dough", "quantity": "1 base" },
      { "name": "mozzarella", "quantity": "100g" },
      { "name": "tomato sauce", "quantity": "3 tbsp" },
      { "name": "basil leaves", "quantity": "6 leaves" }
    ],
    "instructions": [
      "Spread sauce on pizza base.",
      "Top with cheese and basil.",
      "Bake at high heat until crisp."
    ],
    "nutritionalInfo": {
      "calories": 500,
      "protein": 20,
      "carbs": 60,
      "fats": 18
    },
    "difficulty": "medium",
    "totalTimeMinutes": 25,
    "dietaryRestrictions": ["vegetarian"]
  },

  {
    "name": "Grilled Chicken",
    "cuisine": "American",
    "description": "Protein-rich grilled chicken seasoned with herbs.",
    "ingredients": [
      { "name": "chicken breast", "quantity": "250g" },
      { "name": "olive oil", "quantity": "1 tbsp" },
      { "name": "black pepper", "quantity": "1 tsp" },
      { "name": "garlic", "quantity": "3 cloves" }
    ],
    "instructions": [
      "Marinate chicken with oil and spices.",
      "Grill both sides until golden."
    ],
    "nutritionalInfo": {
      "calories": 320,
      "protein": 35,
      "carbs": 2,
      "fats": 18
    },
    "difficulty": "easy",
    "totalTimeMinutes": 30,
    "dietaryRestrictions": ["keto", "gluten-free"]
  },

  {
    "name": "Chole Masala",
    "cuisine": "Indian",
    "description": "Spicy chickpea curry cooked with onion-tomato gravy.",
    "ingredients": [
      { "name": "chickpeas", "quantity": "1 cup boiled" },
      { "name": "onion", "quantity": "1 chopped" },
      { "name": "tomato", "quantity": "2 pureed" },
      { "name": "chole masala", "quantity": "1 tbsp" }
    ],
    "instructions": [
      "Saute onions and add tomato puree.",
      "Mix chickpeas and spices, simmer for 10 minutes."
    ],
    "nutritionalInfo": {
      "calories": 280,
      "protein": 12,
      "carbs": 45,
      "fats": 6
    },
    "difficulty": "medium",
    "totalTimeMinutes": 40,
    "dietaryRestrictions": ["vegan"]
  },

  {
    "name": "Avocado Toast",
    "cuisine": "American",
    "description": "Healthy toast with smashed creamy avocado.",
    "ingredients": [
      { "name": "bread", "quantity": "2 slices" },
      { "name": "avocado", "quantity": "1" },
      { "name": "pepper", "quantity": "1/2 tsp" }
    ],
    "instructions": [
      "Toast bread slices.",
      "Mash avocado and spread on top."
    ],
    "nutritionalInfo": {
      "calories": 350,
      "protein": 7,
      "carbs": 40,
      "fats": 20
    },
    "difficulty": "easy",
    "totalTimeMinutes": 10,
    "dietaryRestrictions": ["vegan"]
  },

  {
    "name": "Fruit Salad",
    "cuisine": "Universal",
    "description": "A refreshing bowl of assorted seasonal fruits.",
    "ingredients": [
      { "name": "apple", "quantity": "1 cup chopped" },
      { "name": "banana", "quantity": "1 sliced" },
      { "name": "orange", "quantity": "1 peeled" }
    ],
    "instructions": [
      "Mix all cut fruits in a bowl.",
      "Serve chilled."
    ],
    "nutritionalInfo": {
      "calories": 180,
      "protein": 2,
      "carbs": 45,
      "fats": 1
    },
    "difficulty": "easy",
    "totalTimeMinutes": 8,
    "dietaryRestrictions": ["vegan", "gluten-free"]
  },

  {
    "name": "Omelette",
    "cuisine": "French",
    "description": "Classic fluffy egg omelette.",
    "ingredients": [
      { "name": "eggs", "quantity": "2" },
      { "name": "butter", "quantity": "1 tsp" },
      { "name": "salt", "quantity": "1/4 tsp" }
    ],
    "instructions": [
      "Beat eggs and pour into pan.",
      "Fold gently and cook until set."
    ],
    "nutritionalInfo": {
      "calories": 210,
      "protein": 12,
      "carbs": 1,
      "fats": 18
    },
    "difficulty": "easy",
    "totalTimeMinutes": 7,
    "dietaryRestrictions": []
  },

  {
    "name": "Masala Dosa",
    "cuisine": "South Indian",
    "description": "Crispy rice dosa filled with spicy potato masala.",
    "ingredients": [
      { "name": "dosa batter", "quantity": "1 cup" },
      { "name": "potato", "quantity": "2 boiled" },
      { "name": "mustard seeds", "quantity": "1/2 tsp" }
    ],
    "instructions": [
      "Spread batter on tawa.",
      "Fill with potato masala and fold."
    ],
    "nutritionalInfo": {
      "calories": 420,
      "protein": 8,
      "carbs": 70,
      "fats": 10
    },
    "difficulty": "medium",
    "totalTimeMinutes": 25,
    "dietaryRestrictions": ["vegan"]
  },

  {
    "name": "Chicken Biryani",
    "cuisine": "Indian",
    "description": "Aromatic layered biryani cooked with marinated chicken.",
    "ingredients": [
      { "name": "rice", "quantity": "2 cups" },
      { "name": "chicken", "quantity": "300g" },
      { "name": "biryani masala", "quantity": "2 tbsp" },
      { "name": "yogurt", "quantity": "1/2 cup" }
    ],
    "instructions": [
      "Marinate chicken.",
      "Layer rice and chicken and cook on dum."
    ],
    "nutritionalInfo": {
      "calories": 600,
      "protein": 28,
      "carbs": 70,
      "fats": 22
    },
    "difficulty": "hard",
    "totalTimeMinutes": 70,
    "dietaryRestrictions": []
  },

  {
    "name": "Pasta Alfredo",
    "cuisine": "Italian",
    "description": "Creamy white sauce pasta.",
    "ingredients": [
      { "name": "pasta", "quantity": "150g" },
      { "name": "cream", "quantity": "1/2 cup" },
      { "name": "garlic", "quantity": "3 cloves" }
    ],
    "instructions": [
      "Boil pasta.",
      "Cook garlic in butter and mix with cream.",
      "Combine with pasta."
    ],
    "nutritionalInfo": {
      "calories": 520,
      "protein": 12,
      "carbs": 65,
      "fats": 22
    },
    "difficulty": "medium",
    "totalTimeMinutes": 25,
    "dietaryRestrictions": ["vegetarian"]
  },

  {
    "name": "Tomato Soup",
    "cuisine": "Universal",
    "description": "Warm and comforting tomato soup.",
    "ingredients": [
      { "name": "tomatoes", "quantity": "4 large" },
      { "name": "cream", "quantity": "1 tbsp" }
    ],
    "instructions": [
      "Boil tomatoes and blend.",
      "Simmer with spices and serve."
    ],
    "nutritionalInfo": {
      "calories": 150,
      "protein": 3,
      "carbs": 20,
      "fats": 6
    },
    "difficulty": "easy",
    "totalTimeMinutes": 20,
    "dietaryRestrictions": ["vegetarian"]
  },

  {
    "name": "Greek Salad",
    "cuisine": "Greek",
    "description": "Fresh salad with feta and olives.",
    "ingredients": [
      { "name": "cucumber", "quantity": "1 cup" },
      { "name": "tomatoes", "quantity": "1 cup" },
      { "name": "feta cheese", "quantity": "1/4 cup" }
    ],
    "instructions": [
      "Mix vegetables and feta.",
      "Drizzle olive oil."
    ],
    "nutritionalInfo": {
      "calories": 220,
      "protein": 6,
      "carbs": 10,
      "fats": 18
    },
    "difficulty": "easy",
    "totalTimeMinutes": 10,
    "dietaryRestrictions": ["vegetarian", "gluten-free"]
  },

  {
    "name": "Veg Sandwich",
    "cuisine": "Universal",
    "description": "Simple vegetable sandwich.",
    "ingredients": [
      { "name": "bread", "quantity": "2 slices" },
      { "name": "cucumber", "quantity": "4 slices" },
      { "name": "tomato", "quantity": "3 slices" }
    ],
    "instructions": [
      "Layer vegetables between bread.",
      "Grill lightly."
    ],
    "nutritionalInfo": {
      "calories": 260,
      "protein": 6,
      "carbs": 35,
      "fats": 8
    },
    "difficulty": "easy",
    "totalTimeMinutes": 8,
    "dietaryRestrictions": ["vegetarian"]
  },

  {
    "name": "Dal Tadka",
    "cuisine": "Indian",
    "description": "Comforting yellow dal tempered with spices.",
    "ingredients": [
      { "name": "dal", "quantity": "1 cup" },
      { "name": "ghee", "quantity": "1 tsp" },
      { "name": "cumin", "quantity": "1/2 tsp" }
    ],
    "instructions": [
      "Boil dal until soft.",
      "Add tempering of ghee and spices."
    ],
    "nutritionalInfo": {
      "calories": 230,
      "protein": 12,
      "carbs": 30,
      "fats": 7
    },
    "difficulty": "easy",
    "totalTimeMinutes": 25,
    "dietaryRestrictions": ["vegetarian", "gluten-free"]
  },

  {
    "name": "Sushi Roll",
    "cuisine": "Japanese",
    "description": "Classic sushi roll with rice and vegetables.",
    "ingredients": [
      { "name": "sushi rice", "quantity": "1 cup" },
      { "name": "nori sheet", "quantity": "1" },
      { "name": "cucumber", "quantity": "4 strips" }
    ],
    "instructions": [
      "Spread rice over nori.",
      "Place fillings and roll tightly."
    ],
    "nutritionalInfo": {
      "calories": 300,
      "protein": 6,
      "carbs": 55,
      "fats": 4
    },
    "difficulty": "hard",
    "totalTimeMinutes": 45,
    "dietaryRestrictions": ["vegan"]
  },

  {
    "name": "Chocolate Milkshake",
    "cuisine": "Universal",
    "description": "Thick and creamy chocolate shake.",
    "ingredients": [
      { "name": "milk", "quantity": "1 cup" },
      { "name": "chocolate syrup", "quantity": "2 tbsp" }
    ],
    "instructions": [
      "Blend all ingredients.",
      "Serve chilled."
    ],
    "nutritionalInfo": {
      "calories": 280,
      "protein": 6,
      "carbs": 38,
      "fats": 10
    },
    "difficulty": "easy",
    "totalTimeMinutes": 5,
    "dietaryRestrictions": []
  },

  {
    "name": "Caesar Salad",
    "cuisine": "American",
    "description": "Crispy lettuce with creamy dressing.",
    "ingredients": [
      { "name": "lettuce", "quantity": "1 cup" },
      { "name": "croutons", "quantity": "1/2 cup" },
      { "name": "caesar dressing", "quantity": "2 tbsp" }
    ],
    "instructions": [
      "Mix lettuce with dressing.",
      "Top with croutons."
    ],
    "nutritionalInfo": {
      "calories": 200,
      "protein": 4,
      "carbs": 15,
      "fats": 14
    },
    "difficulty": "easy",
    "totalTimeMinutes": 10,
    "dietaryRestrictions": []
  },

  {
    "name": "Idli Sambar",
    "cuisine": "South Indian",
    "description": "Soft steamed idlis served with sambar.",
    "ingredients": [
      { "name": "idli batter", "quantity": "2 cups" },
      { "name": "dal", "quantity": "1/2 cup" },
      { "name": "vegetables", "quantity": "1 cup" }
    ],
    "instructions": [
      "Steam idlis.",
      "Cook sambar and serve together."
    ],
    "nutritionalInfo": {
      "calories": 320,
      "protein": 10,
      "carbs": 55,
      "fats": 4
    },
    "difficulty": "easy",
    "totalTimeMinutes": 30,
    "dietaryRestrictions": ["vegan"]
  },

  {
    "name": "Falafel Wrap",
    "cuisine": "Middle Eastern",
    "description": "Crispy falafel wrapped with veggies and sauce.",
    "ingredients": [
      { "name": "falafel balls", "quantity": "4" },
      { "name": "tortilla", "quantity": "1" },
      { "name": "lettuce", "quantity": "1/4 cup" }
    ],
    "instructions": [
      "Place falafel and toppings on tortilla.",
      "Fold and serve."
    ],
    "nutritionalInfo": {
      "calories": 410,
      "protein": 14,
      "carbs": 50,
      "fats": 16
    },
    "difficulty": "medium",
    "totalTimeMinutes": 20,
    "dietaryRestrictions": ["vegan"]
  }
];

async function seed() {
  try {
    await connectDB();
    console.log('Clearing old data...');
    await Recipe.deleteMany({});
    await User.deleteMany({});
    console.log('Inserting recipes...');
    await Recipe.insertMany(seedRecipes);
    console.log('Creating demo user...');
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash('password123', salt);
    const demo = await User.create({ name: 'Demo User', email: 'demo@example.com', password: hashed });
    console.log('Demo user created: email=demo@example.com password=password123');
    console.log('Seed complete');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
seed();
