const express = require('express');
const router = express.Router();
const { recognizeImageIngredients } = require('../controllers/recognitionController');

router.post('/ingredients', recognizeImageIngredients);

module.exports = router;

