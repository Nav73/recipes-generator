// API Configuration
// Automatically uses relative paths for same-origin (Vercel) or localhost for development
const API_BASE_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5000/api' 
    : '/api';

// State Management
let currentUser = null;
let authToken = localStorage.getItem('authToken');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    checkAuth();
    loadRecipes();
});

// Navigation Setup
function setupNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = link.id.replace('nav-', '') + '-page';
            if (pageId !== 'logout-page') {
                showPage(pageId);
            }
        });
    });

    document.getElementById('nav-logout')?.addEventListener('click', (e) => {
        e.preventDefault();
        handleLogout();
    });
}

// Page Navigation
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId)?.classList.add('active');

    // Update nav active state
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    const navId = pageId.replace('-page', '');
    document.getElementById(`nav-${navId}`)?.classList.add('active');

    // Load page-specific data
    if (pageId === 'browse-page') {
        loadRecipes();
    } else if (pageId === 'profile-page' && authToken) {
        loadProfile();
    }
}

// Authentication
async function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const errorDiv = document.getElementById('signup-error');

    try {
        const response = await fetch(`${API_BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            localStorage.setItem('authToken', authToken);
            updateAuthUI();
            showPage('home-page');
            errorDiv.textContent = '';
        } else {
            errorDiv.textContent = data.message || 'Signup failed';
        }
    } catch (error) {
        errorDiv.textContent = 'Network error. Please try again.';
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const errorDiv = document.getElementById('login-error');

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            localStorage.setItem('authToken', authToken);
            updateAuthUI();
            showPage('home-page');
            errorDiv.textContent = '';
        } else {
            errorDiv.textContent = data.message || 'Login failed';
        }
    } catch (error) {
        errorDiv.textContent = 'Network error. Please try again.';
    }
}

function handleLogout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    updateAuthUI();
    showPage('home-page');
}

function checkAuth() {
    if (authToken) {
        updateAuthUI();
    }
}

function updateAuthUI() {
    const isLoggedIn = !!authToken;
    document.getElementById('nav-login').style.display = isLoggedIn ? 'none' : 'block';
    document.getElementById('nav-signup').style.display = isLoggedIn ? 'none' : 'block';
    document.getElementById('nav-profile').style.display = isLoggedIn ? 'block' : 'none';
    document.getElementById('nav-logout').style.display = isLoggedIn ? 'block' : 'none';
}

// Recipes
async function loadRecipes() {
    const grid = document.getElementById('recipes-grid');
    const loading = document.getElementById('loading');
    
    grid.innerHTML = '';
    loading.style.display = 'block';

    try {
        const response = await fetch(`${API_BASE_URL}/recipes`);
        const recipes = await response.json();
        
        loading.style.display = 'none';
        
        if (recipes.length === 0) {
            grid.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No recipes found. Try adding some recipes!</p>';
            return;
        }

        recipes.forEach(recipe => {
            grid.appendChild(createRecipeCard(recipe));
        });
    } catch (error) {
        loading.style.display = 'none';
        grid.innerHTML = '<p style="text-align: center; color: var(--danger-color);">Error loading recipes</p>';
    }
}

async function applyFilters() {
    const difficulty = document.getElementById('filter-difficulty').value;
    const cuisine = document.getElementById('filter-cuisine').value;
    const maxTime = document.getElementById('filter-time').value;
    
    const params = new URLSearchParams();
    if (difficulty) params.append('difficulty', difficulty);
    if (cuisine) params.append('cuisine', cuisine);
    if (maxTime) params.append('maxTime', maxTime);

    const grid = document.getElementById('recipes-grid');
    const loading = document.getElementById('loading');
    
    grid.innerHTML = '';
    loading.style.display = 'block';

    try {
        // If no filters are selected, use the regular recipes endpoint
        const url = params.toString() 
            ? `${API_BASE_URL}/recipes/filter?${params}`
            : `${API_BASE_URL}/recipes`;
            
        const response = await fetch(url);
        const recipes = await response.json();
        
        loading.style.display = 'none';
        
        if (recipes.length === 0) {
            grid.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No recipes match your filters.</p>';
            return;
        }

        recipes.forEach(recipe => {
            grid.appendChild(createRecipeCard(recipe));
        });
    } catch (error) {
        loading.style.display = 'none';
        grid.innerHTML = '<p style="text-align: center; color: var(--danger-color);">Error loading recipes</p>';
        console.error('Filter error:', error);
    }
}

function clearFilters() {
    document.getElementById('filter-difficulty').value = '';
    document.getElementById('filter-cuisine').value = '';
    document.getElementById('filter-time').value = '';
    loadRecipes(); // Reload all recipes
}

function createRecipeCard(recipe) {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    card.onclick = () => showRecipeModal(recipe);

    const rating = recipe.rating || 0;
    const stars = '★'.repeat(Math.floor(rating)) + '☆'.repeat(5 - Math.floor(rating));

    card.innerHTML = `
        <h3>${recipe.name}</h3>
        <div class="recipe-meta">
            <span>⭐ ${rating.toFixed(1)}</span>
            <span>⏱️ ${recipe.totalTimeMinutes || 0} min</span>
            <span>📊 ${recipe.difficulty || 'easy'}</span>
            <span>🌍 ${recipe.cuisine || 'general'}</span>
        </div>
        <p class="recipe-description">${recipe.description || 'No description available'}</p>
        <div class="recipe-actions">
            ${authToken ? `
                <button class="btn btn-small btn-primary" onclick="event.stopPropagation(); toggleFavorite('${recipe._id}')">
                    ❤️ Favorite
                </button>
                <button class="btn btn-small btn-secondary" onclick="event.stopPropagation(); rateRecipe('${recipe._id}')">
                    ⭐ Rate
                </button>
            ` : ''}
        </div>
    `;

    return card;
}

function showRecipeModal(recipe) {
    const modal = document.getElementById('recipe-modal');
    const content = document.getElementById('modal-recipe-content');

    const ingredientsList = recipe.ingredients.map(ing => 
        `<li>${ing.name} ${ing.quantity ? `- ${ing.quantity}` : ''}</li>`
    ).join('');

    const instructionsList = recipe.instructions.map((inst, idx) => 
        `<li>${inst}</li>`
    ).join('');

    const nutritional = recipe.nutritionalInfo || {};

    content.innerHTML = `
        <div class="recipe-detail">
            <h2>${recipe.name}</h2>
            <div class="recipe-meta">
                <span>⭐ ${(recipe.rating || 0).toFixed(1)} (${recipe.ratingCount || 0} ratings)</span>
                <span>⏱️ ${recipe.totalTimeMinutes || 0} minutes</span>
                <span>📊 ${recipe.difficulty || 'easy'}</span>
                <span>🌍 ${recipe.cuisine || 'general'}</span>
            </div>
            <p>${recipe.description || ''}</p>

            <div class="recipe-detail-section">
                <h3>Ingredients</h3>
                <ul class="ingredients-list-detail">${ingredientsList || '<li>No ingredients listed</li>'}</ul>
            </div>

            <div class="recipe-detail-section">
                <h3>Instructions</h3>
                <ol class="instructions-list">${instructionsList || '<li>No instructions available</li>'}</ol>
            </div>

            <div class="recipe-detail-section">
                <h3>Nutritional Information</h3>
                <div class="nutritional-info">
                    <div class="nutrition-item">
                        <div class="value">${nutritional.calories || 0}</div>
                        <div class="label">Calories</div>
                    </div>
                    <div class="nutrition-item">
                        <div class="value">${nutritional.protein || 0}g</div>
                        <div class="label">Protein</div>
                    </div>
                    <div class="nutrition-item">
                        <div class="value">${nutritional.carbs || 0}g</div>
                        <div class="label">Carbs</div>
                    </div>
                    <div class="nutrition-item">
                        <div class="value">${nutritional.fats || 0}g</div>
                        <div class="label">Fats</div>
                    </div>
                </div>
            </div>

            ${recipe.dietaryRestrictions && recipe.dietaryRestrictions.length > 0 ? `
                <div class="recipe-detail-section">
                    <h3>Dietary Restrictions</h3>
                    <p>${recipe.dietaryRestrictions.join(', ')}</p>
                </div>
            ` : ''}
        </div>
    `;

    modal.style.display = 'block';
}

function closeModal() {
    document.getElementById('recipe-modal').style.display = 'none';
}

window.onclick = function(event) {
    const modal = document.getElementById('recipe-modal');
    if (event.target === modal) {
        closeModal();
    }
}

// Ingredients Matching
let ingredients = [];

function addIngredient() {
    const input = document.getElementById('ingredient-input');
    const ingredient = input.value.trim().toLowerCase();
    
    if (ingredient && !ingredients.includes(ingredient)) {
        ingredients.push(ingredient);
        updateIngredientsList();
        input.value = '';
    }
}

function removeIngredient(ingredient) {
    ingredients = ingredients.filter(ing => ing !== ingredient);
    updateIngredientsList();
}

function clearIngredients() {
    ingredients = [];
    updateIngredientsList();
    document.getElementById('match-results').innerHTML = '';
}

function updateIngredientsList() {
    const list = document.getElementById('ingredients-list');
    list.innerHTML = ingredients.map(ing => `
        <div class="ingredient-tag">
            ${ing}
            <span class="remove" onclick="removeIngredient('${ing}')">×</span>
        </div>
    `).join('');
}

document.getElementById('ingredient-input')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        addIngredient();
    }
});

async function matchRecipes() {
    if (ingredients.length === 0) {
        alert('Please add at least one ingredient');
        return;
    }

    const resultsDiv = document.getElementById('match-results');
    resultsDiv.innerHTML = '<div class="loading">Finding matching recipes...</div>';

    try {
        const response = await fetch(`${API_BASE_URL}/recipes/match`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ingredients })
        });

        const matches = await response.json();
        
        if (matches.length === 0) {
            resultsDiv.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No matching recipes found. Try different ingredients!</p>';
            return;
        }

        resultsDiv.innerHTML = matches.map(match => {
            const recipe = match.recipe;
            const scorePercent = (match.score * 100).toFixed(0);
            const missing = match.missingIngredients.length > 0 
                ? `<div class="missing-ingredients">Missing: ${match.missingIngredients.slice(0, 3).join(', ')}${match.missingIngredients.length > 3 ? '...' : ''}</div>`
                : '';

            return `
                <div class="match-card">
                    <div>
                        <h3 style="color: var(--primary-color); margin-bottom: 0.5rem;">${recipe.name}</h3>
                        <div class="recipe-meta">
                            <span>⏱️ ${recipe.totalTimeMinutes || 0} min</span>
                            <span>📊 ${recipe.difficulty || 'easy'}</span>
                            <span>⭐ ${(recipe.rating || 0).toFixed(1)}</span>
                        </div>
                        ${missing}
                    </div>
                    <div class="match-score">${scorePercent}% Match</div>
                </div>
            `;
        }).join('');

        // Add click handlers
        resultsDiv.querySelectorAll('.match-card').forEach((card, idx) => {
            card.style.cursor = 'pointer';
            card.onclick = () => showRecipeModal(matches[idx].recipe);
        });
    } catch (error) {
        resultsDiv.innerHTML = '<p style="text-align: center; color: var(--danger-color);">Error finding matches</p>';
    }
}

// Profile
async function loadProfile() {
    if (!authToken) return;

    try {
        const [profileRes, suggestionsRes] = await Promise.all([
            fetch(`${API_BASE_URL}/users/me`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            }),
            fetch(`${API_BASE_URL}/users/me/suggestions`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            })
        ]);

        const profile = await profileRes.json();
        const suggestions = await suggestionsRes.json();

        document.getElementById('profile-info').innerHTML = `
            <h3>${profile.name}</h3>
            <p>Email: ${profile.email}</p>
            <p>Favorites: ${profile.favorites?.length || 0}</p>
            <p>Ratings Given: ${profile.ratings?.length || 0}</p>
        `;

        const suggestionsGrid = document.getElementById('suggestions-list');
        if (suggestions.suggestions && suggestions.suggestions.length > 0) {
            suggestionsGrid.innerHTML = '';
            suggestions.suggestions.forEach(recipe => {
                suggestionsGrid.appendChild(createRecipeCard(recipe));
            });
        } else {
            suggestionsGrid.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No suggestions available. Start favoriting recipes!</p>';
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

// Recipe Actions
async function toggleFavorite(recipeId) {
    if (!authToken) {
        alert('Please login to favorite recipes');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/recipes/${recipeId}/favorite`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            const data = await response.json();
            alert('Favorite updated!');
            loadRecipes();
        }
    } catch (error) {
        alert('Error updating favorite');
    }
}

async function rateRecipe(recipeId) {
    if (!authToken) {
        alert('Please login to rate recipes');
        return;
    }

    const rating = prompt('Rate this recipe (1-5):');
    if (!rating || rating < 1 || rating > 5) {
        alert('Please enter a rating between 1 and 5');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/recipes/${recipeId}/rate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ rating: parseInt(rating) })
        });

        if (response.ok) {
            alert('Rating saved!');
            loadRecipes();
        } else {
            const data = await response.json();
            alert(data.message || 'Error saving rating');
        }
    } catch (error) {
        alert('Error saving rating');
    }
}

// Image Recognition Functions
let selectedImageFile = null;

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        alert('Image size must be less than 10MB');
        return;
    }

    selectedImageFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
        const preview = document.getElementById('image-preview');
        const previewImg = document.getElementById('preview-img');
        const recognizeBtn = document.getElementById('recognize-btn');
        const uploadLabel = document.querySelector('.image-upload-label');

        previewImg.src = e.target.result;
        preview.style.display = 'block';
        recognizeBtn.style.display = 'block';
        uploadLabel.style.display = 'none';
    };
    reader.readAsDataURL(file);
}

function clearImagePreview() {
    selectedImageFile = null;
    document.getElementById('image-input').value = '';
    document.getElementById('image-preview').style.display = 'none';
    document.getElementById('recognize-btn').style.display = 'none';
    document.querySelector('.image-upload-label').style.display = 'block';
    document.getElementById('recognition-status').innerHTML = '';
}

async function recognizeImage() {
    if (!selectedImageFile) {
        alert('Please select an image first');
        return;
    }

    const statusDiv = document.getElementById('recognition-status');
    const recognizeBtn = document.getElementById('recognize-btn');
    
    statusDiv.innerHTML = '<div class="loading">Recognizing ingredients...</div>';
    recognizeBtn.disabled = true;

    try {
        const formData = new FormData();
        formData.append('image', selectedImageFile);

        const response = await fetch(`${API_BASE_URL}/recognize/ingredients`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (response.ok && data.success) {
            const recognizedIngredients = data.ingredients || [];
            
            if (recognizedIngredients.length === 0) {
                statusDiv.innerHTML = '<div class="error-message">No ingredients recognized. Try a clearer image.</div>';
            } else {
                // Add recognized ingredients to the list
                recognizedIngredients.forEach(ing => {
                    const normalizedIng = ing.toLowerCase().trim();
                    if (normalizedIng && !ingredients.includes(normalizedIng)) {
                        ingredients.push(normalizedIng);
                    }
                });
                updateIngredientsList();
                
                statusDiv.innerHTML = `<div class="success-message">✅ Recognized ${recognizedIngredients.length} ingredient(s): ${recognizedIngredients.join(', ')}</div>`;
            }
        } else {
            statusDiv.innerHTML = `<div class="error-message">${data.message || 'Recognition failed'}</div>`;
        }
    } catch (error) {
        statusDiv.innerHTML = '<div class="error-message">Error: Could not connect to recognition service</div>';
        console.error('Recognition error:', error);
    } finally {
        recognizeBtn.disabled = false;
    }
}

// Drag and drop support
document.addEventListener('DOMContentLoaded', () => {
    const uploadLabel = document.querySelector('.image-upload-label');
    const imageInput = document.getElementById('image-input');

    if (uploadLabel && imageInput) {
        uploadLabel.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadLabel.style.backgroundColor = 'var(--bg-secondary)';
        });

        uploadLabel.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadLabel.style.backgroundColor = '';
        });

        uploadLabel.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadLabel.style.backgroundColor = '';
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                imageInput.files = files;
                handleImageUpload({ target: { files: files } });
            }
        });
    }
});

