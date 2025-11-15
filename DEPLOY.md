# Deployment Guide for Render

## Quick Start

1. **Push to GitHub/GitLab/Bitbucket:**
   ```bash
   git remote add origin <your-repo-url>
   git branch -M main
   git push -u origin main
   ```

2. **Create Web Service on Render:**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" → "Web Service"
   - Connect your Git repository
   - Select the repository and branch

3. **Configure Service:**
   - **Name**: `smart-recipe-backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Root Directory**: (leave empty)

4. **Set Environment Variables:**
   Click "Environment" tab and add:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/smart-recipe
   JWT_SECRET=your-super-secret-jwt-key-min-32-characters
   JWT_EXPIRES_IN=7d
   GEMINI_API_KEY=your-google-gemini-api-key
   NODE_ENV=production
   ```
   **Note:** Do NOT set PORT - Render sets this automatically

5. **Deploy:**
   - Click "Create Web Service"
   - Render will automatically build and deploy
   - Your app will be available at: `https://smart-recipe-backend.onrender.com`

## Frontend Access

The frontend is served from the same backend server:
- Frontend: `https://your-app.onrender.com`
- API: `https://your-app.onrender.com/api`

## Post-Deployment

1. **Seed the Database:**
   - SSH into your Render service (if available)
   - Or create a one-time script to seed
   - Or use MongoDB Compass to import data

2. **Test the API:**
   ```bash
   curl https://your-app.onrender.com/api/recipes
   ```

## Troubleshooting

- **Build fails**: Check Node version (Render uses Node 18+ by default)
- **Database connection fails**: Verify MONGO_URI is correct
- **API not working**: Check environment variables are set
- **Frontend not loading**: Verify static file serving in server.js

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| MONGO_URI | Yes | MongoDB connection string |
| JWT_SECRET | Yes | Secret key for JWT tokens (min 32 chars) |
| JWT_EXPIRES_IN | No | Token expiration (default: 7d) |
| GEMINI_API_KEY | Yes | Google Gemini API key for image recognition |
| NODE_ENV | No | Set to `production` |
| PORT | No | Auto-set by Render |

## Notes

- Render provides free tier with automatic SSL
- Free tier services spin down after 15 minutes of inactivity
- First request after spin-down may take 30-60 seconds
- Consider upgrading for production use

