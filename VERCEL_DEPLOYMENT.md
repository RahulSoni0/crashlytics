# Deploying to Vercel - Step by Step Guide

## Prerequisites

1. **GitHub/GitLab/Bitbucket Account** - Your code needs to be in a Git repository
2. **Vercel Account** - Sign up at [vercel.com](https://vercel.com) (free tier available)
3. **Firebase Configuration** - Your Firebase project should be set up

## Step 1: Push Your Code to GitHub

If you haven't already, push your code to a Git repository:

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit"

# Create a repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/crashlytics-in.git
git branch -M main
git push -u origin main
```

## Step 2: Sign Up / Login to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Sign Up" or "Log In"
3. Sign up with your GitHub/GitLab/Bitbucket account (recommended for easy integration)

## Step 3: Import Your Project

1. Once logged in, click **"Add New..."** → **"Project"**
2. Import your Git repository:
   - If you connected GitHub, you'll see your repositories
   - Select `crashlytics-in` (or your repo name)
   - Click **"Import"**

## Step 4: Configure Project Settings

Vercel will auto-detect it's a Vite project. Verify these settings:

- **Framework Preset**: Vite (auto-detected)
- **Root Directory**: `./` (leave as default)
- **Build Command**: `npm run build` (auto-detected)
- **Output Directory**: `dist` (auto-detected)
- **Install Command**: `npm install` (auto-detected)

## Step 5: Add Environment Variables

**IMPORTANT**: Add all your Firebase environment variables:

1. In the project configuration page, scroll to **"Environment Variables"**
2. Add each variable one by one:

```
VITE_FIREBASE_API_KEY = your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN = your_auth_domain_here
VITE_FIREBASE_PROJECT_ID = your_project_id_here
VITE_FIREBASE_STORAGE_BUCKET = your_storage_bucket_here
VITE_FIREBASE_MESSAGING_SENDER_ID = your_messaging_sender_id_here
VITE_FIREBASE_APP_ID = your_app_id_here
```

**Where to find these values:**
- Go to Firebase Console → Project Settings → General
- Scroll to "Your apps" section
- Click on your web app (or create one if needed)
- Copy the values from the `firebaseConfig` object

3. Make sure to add them for **Production**, **Preview**, and **Development** environments
4. Click **"Save"**

## Step 6: Deploy

1. Click **"Deploy"** button
2. Vercel will:
   - Install dependencies
   - Run the build command
   - Deploy your app
3. Wait for the deployment to complete (usually 1-2 minutes)

## Step 7: Access Your Deployed App

Once deployment is complete:
- You'll get a URL like: `https://crashlytics-in.vercel.app`
- Click on it to view your live site
- You can also set up a custom domain later

## Step 8: Update Firebase Authorized Domains

**Important Security Step:**

1. Go to Firebase Console → Authentication → Settings
2. Scroll to "Authorized domains"
3. Click "Add domain"
4. Add your Vercel domain: `your-project.vercel.app`
5. If you have a custom domain, add that too

## Step 9: Continuous Deployment

Vercel automatically:
- ✅ Deploys on every push to `main` branch
- ✅ Creates preview deployments for pull requests
- ✅ Updates production on merge

## Troubleshooting

### Build Fails

1. **Check build logs** in Vercel dashboard
2. **Common issues:**
   - Missing environment variables → Add them in Vercel settings
   - Build errors → Check console for specific errors
   - Node version → Vercel uses Node 18+ by default (should work)

### Environment Variables Not Working

1. Make sure variable names start with `VITE_` (required for Vite)
2. Redeploy after adding environment variables
3. Check that variables are added for the correct environment (Production/Preview/Development)

### Firebase Errors After Deployment

1. **Authorized domains**: Make sure your Vercel domain is added to Firebase
2. **CORS issues**: Check Firebase Storage and Firestore rules
3. **API keys**: Verify all environment variables are set correctly

### Routing Issues (404 on refresh)

- The `vercel.json` file already handles this with rewrites
- If you still have issues, make sure `vercel.json` is in the root directory

## Custom Domain (Optional)

1. Go to your project in Vercel
2. Click **"Settings"** → **"Domains"**
3. Add your custom domain
4. Follow DNS configuration instructions
5. Update Firebase authorized domains with your custom domain

## Updating Your App

Simply push changes to your Git repository:
```bash
git add .
git commit -m "Your changes"
git push
```

Vercel will automatically:
- Create a new deployment
- Run tests (if configured)
- Deploy to production (if on main branch)

## Useful Vercel Features

- **Preview Deployments**: Every PR gets its own URL
- **Analytics**: View traffic and performance (Pro plan)
- **Logs**: Check deployment and runtime logs
- **Rollback**: Easily revert to previous deployments

## Support

- Vercel Docs: [vercel.com/docs](https://vercel.com/docs)
- Vercel Discord: [vercel.com/discord](https://vercel.com/discord)

---

**Your app is now live! 🚀**

