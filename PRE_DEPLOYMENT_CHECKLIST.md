# Pre-Deployment Checklist

## ✅ Before Deploying to Vercel

### 1. **Environment Variables** (CRITICAL)
Add these in Vercel project settings:

- [ ] `VITE_FIREBASE_API_KEY`
- [ ] `VITE_FIREBASE_AUTH_DOMAIN`
- [ ] `VITE_FIREBASE_PROJECT_ID`
- [ ] `VITE_FIREBASE_STORAGE_BUCKET`
- [ ] `VITE_FIREBASE_MESSAGING_SENDER_ID`
- [ ] `VITE_FIREBASE_APP_ID`

**Where to find:**
- Firebase Console → Project Settings → General → Your apps → Web app config

---

### 2. **Firebase Configuration**

#### A. Firestore Security Rules
- [ ] Deploy `firestore.rules` to Firebase
  - Firebase Console → Firestore Database → Rules
  - Copy content from `firestore.rules` file
  - Click "Publish"

#### B. Storage Security Rules
- [ ] Deploy `storage.rules` to Firebase
  - Firebase Console → Storage → Rules
  - Copy content from `storage.rules` file
  - Click "Publish"

#### C. Firestore Indexes
- [ ] Create required indexes (if any errors occur)
  - Firebase Console → Firestore Database → Indexes
  - Deploy `firestore.indexes.json` if needed
  - Or create indexes manually when errors appear

#### D. Authentication - Authorized Domains
- [ ] Add Vercel domain to authorized domains
  - Firebase Console → Authentication → Settings → Authorized domains
  - Add: `your-project.vercel.app`
  - Add custom domain if you have one

#### E. Authentication Providers
- [ ] Enable Email/Password authentication
  - Firebase Console → Authentication → Sign-in method
  - Enable "Email/Password"

---

### 3. **Git Repository**

- [ ] Code is pushed to GitHub/GitLab/Bitbucket
- [ ] `.env` file is in `.gitignore` (already done ✅)
- [ ] No sensitive data in code
- [ ] `vercel.json` is committed (already done ✅)

---

### 4. **Build Configuration**

- [ ] Verify `package.json` has build script: `"build": "vite build"` ✅
- [ ] Verify `vercel.json` exists and is correct ✅
- [ ] Test build locally: `npm run build` (should work)

---

### 5. **Firebase Project Settings**

- [ ] Firestore Database is created
- [ ] Storage is enabled
- [ ] Authentication is enabled
- [ ] Billing is set up (if using paid features)
- [ ] Project is in correct region

---

### 6. **Code Review**

- [ ] No hardcoded API keys or secrets
- [ ] All environment variables use `import.meta.env.VITE_*`
- [ ] No localhost URLs in production code
- [ ] Error handling is in place
- [ ] Loading states are implemented

---

### 7. **Testing Before Deployment**

- [ ] Test locally: `npm run dev`
- [ ] Test build: `npm run build`
- [ ] Test preview: `npm run preview`
- [ ] Test authentication (signup/login)
- [ ] Test article creation
- [ ] Test booking flow
- [ ] Test image uploads

---

### 8. **Vercel Deployment Settings**

When importing project in Vercel:

- [ ] Framework Preset: **Vite** (auto-detected)
- [ ] Root Directory: `./` (default)
- [ ] Build Command: `npm run build` (auto-detected)
- [ ] Output Directory: `dist` (auto-detected)
- [ ] Install Command: `npm install` (auto-detected)
- [ ] Node.js Version: 18.x or higher (auto)

---

### 9. **Post-Deployment**

After first deployment:

- [ ] Test the live site
- [ ] Verify authentication works
- [ ] Verify Firebase connection works
- [ ] Check browser console for errors
- [ ] Test all major features:
  - [ ] Article creation
  - [ ] Article viewing
  - [ ] Comments
  - [ ] Likes
  - [ ] Booking creation
  - [ ] Profile updates
  - [ ] Image uploads

---

### 10. **Optional: Custom Domain**

If using custom domain:

- [ ] Add domain in Vercel settings
- [ ] Configure DNS records
- [ ] Add domain to Firebase authorized domains
- [ ] Wait for SSL certificate (automatic)

---

## 🚨 Common Issues & Solutions

### Issue: Build fails
**Solution:** Check build logs in Vercel, ensure all dependencies are in `package.json`

### Issue: Environment variables not working
**Solution:** 
- Ensure variables start with `VITE_`
- Redeploy after adding variables
- Check variable names match exactly

### Issue: Firebase errors after deployment
**Solution:**
- Add Vercel domain to Firebase authorized domains
- Check Firestore/Storage rules are deployed
- Verify all environment variables are set

### Issue: 404 on page refresh
**Solution:** `vercel.json` already handles this with rewrites ✅

### Issue: Images not loading
**Solution:**
- Check Storage rules are deployed
- Verify Storage bucket name in env variables
- Check CORS settings if needed

---

## 📝 Quick Deployment Steps

1. ✅ Push code to GitHub
2. ✅ Go to vercel.com → Import project
3. ✅ Add 6 Firebase environment variables
4. ✅ Deploy
5. ✅ Add Vercel domain to Firebase authorized domains
6. ✅ Test live site

---

## 🔐 Security Checklist

- [ ] `.env` is in `.gitignore` ✅
- [ ] No API keys in code ✅
- [ ] Firestore rules are restrictive ✅
- [ ] Storage rules are restrictive ✅
- [ ] Authentication is required for sensitive operations ✅

---

**Ready to deploy? Follow [VERCEL_DEPLOYMENT.md](VERCEL_DEPLOYMENT.md) for detailed steps!**

