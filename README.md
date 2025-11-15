# Smart Recipe Finder

A full-stack recipe finder application with ingredient matching, filtering, and user authentication.

## Features

- 🔍 Browse and search recipes
- 🎯 Match recipes by available ingredients
- ⭐ Rate and favorite recipes
- 👤 User authentication and profiles
- 🎨 Modern, responsive UI

## Tech Stack

- **Backend**: Node.js, Express, MongoDB, Mongoose
- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Deployment**: Vercel

## Local Development

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)

### Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/smart-recipe
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your-google-gemini-api-key
```

3. Start MongoDB (if running locally)

4. Run the backend:
```bash
npm start
# or for development with auto-reload:
npm run dev
```

5. Run the frontend (in a new terminal):
```bash
npx serve -s . -l 3000
```

6. Open your browser:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Render Deployment

### Backend Deployment on Render

1. **Create a new Web Service on Render:**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" → "Web Service"
   - Connect your Git repository

2. **Configure the service:**
   - **Name**: smart-recipe-backend
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Root Directory**: (leave empty or set to project root)

3. **Set Environment Variables in Render Dashboard:**
   - `MONGO_URI` - Your MongoDB connection string
   - `JWT_SECRET` - A secure random string
   - `JWT_EXPIRES_IN` - Token expiration (default: 7d)
   - `GEMINI_API_KEY` - Your Google Gemini API key
   - `NODE_ENV` - Set to `production`
   - `PORT` - Render automatically sets this (don't set manually)

4. **Deploy:**
   - Render will automatically deploy when you push to your repository
   - Or use the `render.yaml` file for automatic configuration

### Frontend Deployment

The frontend files (HTML, CSS, JS) are in the root directory. You can:

**Option 1: Deploy as Static Site on Render**
- Create a new "Static Site" on Render
- Point to your repository
- Set root directory to project root
- Build command: (leave empty)
- Publish directory: (leave empty)

**Option 2: Serve from Backend**
- The backend can serve static files
- Update `server.js` to serve static files (see below)

### Serving Frontend from Backend (Optional)

To serve the frontend from the same backend server, add this to `server.js`:

```javascript
// Serve static files (frontend)
app.use(express.static('public'));

// Serve index.html for all non-API routes
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, 'index.html'));
  }
});
```

## Vercel Deployment (Alternative)

### Backend Deployment

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy:
```bash
vercel
```

4. Set environment variables in Vercel dashboard:
- `MONGO_URI` - Your MongoDB connection string
- `JWT_SECRET` - A secure random string
- `JWT_EXPIRES_IN` - Token expiration (default: 7d)
- `GEMINI_API_KEY` - Your Google Gemini API key (for image recognition)
- `FRONTEND_URL` - Your frontend URL (optional, for CORS)

### Frontend Deployment

The frontend is included in the same repository and will be deployed automatically with the backend. The `vercel.json` configuration handles routing:
- `/api/*` routes to the Express serverless function
- Static files (HTML, CSS, JS) are served directly
- All other routes serve `index.html` for client-side routing

### Environment Variables

Make sure to set these in your Vercel project settings:

```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/smart-recipe
JWT_SECRET=your-production-secret-key
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://your-frontend-domain.vercel.app
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user
- `POST /api/auth/login` - Login user

### Recipes
- `GET /api/recipes` - Get all recipes
- `GET /api/recipes/:id` - Get recipe by ID
- `GET /api/recipes/filter` - Filter recipes (query params: difficulty, cuisine, maxTime, etc.)
- `POST /api/recipes/match` - Match recipes by ingredients
- `POST /api/recipes/:id/rate` - Rate a recipe (protected)
- `POST /api/recipes/:id/favorite` - Toggle favorite (protected)

### Recognition
- `POST /api/recognize/ingredients` - Recognize ingredients from an uploaded image (multipart/form-data with 'image' field)

### Users
- `GET /api/users/me` - Get current user profile (protected)
- `PUT /api/users/me` - Update user profile (protected)
- `DELETE /api/users/me` - Delete user account (protected)
- `GET /api/users/me/suggestions` - Get recipe suggestions (protected)

## Project Structure

```
.
├── api/
│   └── index.js          # Vercel serverless function
├── config/
│   └── db.js             # MongoDB connection
├── controllers/
│   ├── authController.js
│   ├── recipeController.js
│   └── userController.js
├── middleware/
│   ├── asyncHandler.js
│   ├── auth.js
│   └── errorHandler.js
├── models/
│   ├── Recipe.js
│   └── User.js
├── routes/
│   ├── auth.js
│   ├── recipes.js
│   └── users.js
├── seed/
│   └── seed.js           # Database seeding script
├── index.html            # Frontend HTML
├── styles.css            # Frontend styles
├── app.js                # Frontend JavaScript
├── server.js             # Local development server
├── vercel.json           # Vercel configuration
└── package.json
```

## License

MIT

