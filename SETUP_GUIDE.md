# 🚀 Complete Setup Guide - AI Code Generator

This guide will walk you through setting up the AI Code Generator project from scratch.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation Steps](#installation-steps)
3. [Running the Application](#running-the-application)
4. [Testing the Features](#testing-the-features)
5. [Troubleshooting](#troubleshooting)
6. [Git Setup](#git-setup)
7. [GitHub Deployment](#github-deployment)

---

## 🔧 Prerequisites

Before you begin, ensure you have the following installed:

### Required Software

1. **Node.js** (v18 or higher)
   - Download: https://nodejs.org/
   - Verify installation:
     ```bash
     node --version
     npm --version
     ```

2. **Git** (for version control)
   - Download: https://git-scm.com/
   - Verify installation:
     ```bash
     git --version
     ```

3. **VS Code** (recommended IDE)
   - Download: https://code.visualstudio.com/

### Recommended VS Code Extensions

- ESLint
- Prettier
- Tailwind CSS IntelliSense
- TypeScript Vue Plugin (Volar)
- GitLens

---

## 📦 Installation Steps

### Step 1: Navigate to Project Directory

```bash
cd ai-code-generator
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages:
- React & React DOM
- TypeScript
- Tailwind CSS
- React Router
- Zustand (state management)
- Axios (HTTP client)
- And many more...

**Expected Output:**
```
added XXX packages in XXs
```

### Step 3: Verify Installation

Check if all dependencies are installed:
```bash
npm list --depth=0
```

---

## 🏃 Running the Application

### Method 1: Run Both Frontend and Backend Together (Recommended)

```bash
npm run dev
```

This will start:
- **Frontend** on http://localhost:5173
- **Backend (JSON Server)** on http://localhost:3001

### Method 2: Run Separately

**Terminal 1 - Start Frontend:**
```bash
npm run dev:client
```

**Terminal 2 - Start Backend:**
```bash
npm run dev:server
```

### Verify Both Services are Running

**Frontend (React App):**
- Open: http://localhost:5173
- You should see the login page

**Backend (JSON Server API):**
- Open: http://localhost:3001
- You should see JSON Server welcome page
- Test API: http://localhost:3001/users

---

## 🧪 Testing the Features

### 1. User Registration

1. Navigate to: http://localhost:5173/register
2. Fill in the registration form:
   - Full Name: John Doe
   - Username: johnnew
   - Email: johnnew@example.com
   - Mobile: +1-555-0199
   - Password: Test@1234
   - Accept terms
3. Click "Create Account"
4. Should redirect to login page

### 2. User Login

**Option A: Use Existing User**
- Username: `johndeveloper`
- Password: Any password (authentication is simulated)

**Option B: Use Your Registered Account**
- Username: What you registered with
- Password: What you set

### 3. Dashboard Features

After login, test:
- ✅ View dashboard home page
- ✅ Check statistics cards
- ✅ Navigate through sidebar
- ✅ Toggle theme (dark/light)
- ✅ View notifications

### 4. AI Code Generator

1. Go to "AI Generator" from sidebar
2. Enter prompt: "Build a React todo app with TypeScript"
3. Click "Generate Code"
4. Wait for generation (2 seconds)
5. View generated code
6. Test copy and download buttons

### 5. Projects Page

1. Go to "Projects" from sidebar
2. View existing projects
3. Test search functionality
4. Filter by favorites
5. Download a project
6. Mark as favorite

### 6. Admin Login

1. Navigate to: http://localhost:5173/admin/login
2. Credentials:
   - Username: `admin`
   - Password: `admin123`
3. Access admin dashboard

### 7. Logout

1. Click on user avatar (top right)
2. Click "Logout"
3. Should redirect to login page

---

## 🔍 Troubleshooting

### Issue 1: Port Already in Use

**Error:** `Port 5173 is already in use`

**Solution:**
```bash
# Kill the process using the port
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Or change the port in vite.config.ts
```

### Issue 2: JSON Server Not Starting

**Error:** `Cannot find module 'json-server'`

**Solution:**
```bash
npm install -D json-server
npm run dev:server
```

### Issue 3: Module Not Found

**Error:** `Cannot find module 'react'`

**Solution:**
```bash
# Remove node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue 4: TypeScript Errors

**Error:** `Cannot find name 'React'`

**Solution:**
```bash
npm install -D @types/react @types/react-dom
```

### Issue 5: Tailwind Styles Not Loading

**Solution:**
1. Ensure `index.css` is imported in `main.tsx`
2. Restart dev server
3. Clear browser cache

### Issue 6: API Calls Failing

**Solution:**
1. Ensure JSON Server is running on port 3001
2. Check `src/constants/index.ts` - API_BASE_URL should be `http://localhost:3001`
3. Check browser console for CORS errors

---

## 🌐 Git Setup

### Initialize Git Repository

```bash
git init
git add .
git commit -m "Initial commit: AI Code Generator enterprise platform"
```

### Create GitHub Repository

1. Go to https://github.com
2. Click "New repository"
3. Name: `ai-code-generator`
4. Don't initialize with README (we already have one)
5. Click "Create repository"

### Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/ai-code-generator.git
git branch -M main
git push -u origin main
```

---

## 🚢 GitHub Deployment

### Deploy Frontend to Vercel

1. Go to https://vercel.com
2. Import your GitHub repository
3. Configure:
   - Framework: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Click "Deploy"

### Deploy Frontend to Netlify

1. Go to https://netlify.com
2. Drag and drop the `dist` folder
3. Or connect GitHub repository
4. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`

### Note About Backend

JSON Server is for development only. For production:
- Use a real backend (Node.js + Express + MongoDB/PostgreSQL)
- Or use serverless functions (Vercel, Netlify Functions)
- Or use Firebase, Supabase, or similar BaaS

---

## 📁 File Structure Quick Reference

```
ai-code-generator/
├── src/
│   ├── App.tsx              # Main app with routing
│   ├── main.tsx             # Entry point
│   ├── index.css            # Global styles
│   ├── components/          # Reusable components
│   ├── pages/               # Page components
│   ├── services/            # API services
│   ├── store/               # State management
│   ├── types/               # TypeScript types
│   ├── constants/           # Constants
│   └── lib/                 # Utilities
├── db.json                  # Mock database
├── package.json             # Dependencies
├── tailwind.config.js       # Tailwind config
├── tsconfig.json            # TypeScript config
└── vite.config.ts           # Vite config
```

---

## 🎯 Next Steps

After setup, you can:

1. **Customize the Design**
   - Edit `tailwind.config.js` for colors
   - Modify `src/index.css` for global styles

2. **Add New Features**
   - Create new pages in `src/pages/`
   - Add new API services in `src/services/`
   - Create new components

3. **Integrate Real AI**
   - Replace mock generation with OpenAI API
   - Add environment variables for API keys

4. **Add Real Backend**
   - Build Node.js + Express backend
   - Connect to MongoDB/PostgreSQL
   - Implement real authentication

5. **Improve Security**
   - Add bcrypt for password hashing
   - Implement JWT tokens
   - Add rate limiting

---

## 📚 Additional Resources

- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [Vite Documentation](https://vitejs.dev/)
- [React Router Documentation](https://reactrouter.com/)
- [Zustand Documentation](https://github.com/pmndrs/zustand)

---

## 💡 Tips for Success

1. **Development Workflow**
   - Always run both frontend and backend
   - Use browser DevTools for debugging
   - Check console for errors

2. **Testing**
   - Test all features after setup
   - Try different screen sizes
   - Test both light and dark themes

3. **Code Quality**
   - Follow TypeScript types strictly
   - Use ESLint for code quality
   - Write meaningful commit messages

4. **Performance**
   - Use React DevTools for profiling
   - Optimize images
   - Lazy load components

5. **Documentation**
   - Read the main README.md
   - Check inline code comments
   - Understand the architecture

---

## 🆘 Getting Help

If you encounter issues:

1. Check this troubleshooting guide
2. Read error messages carefully
3. Search on Stack Overflow
4. Check GitHub issues
5. Ask in developer communities

---

## ✅ Setup Checklist

- [ ] Node.js installed (v18+)
- [ ] Git installed
- [ ] VS Code installed
- [ ] Dependencies installed (`npm install`)
- [ ] Frontend runs successfully (http://localhost:5173)
- [ ] Backend runs successfully (http://localhost:3001)
- [ ] Can login as user
- [ ] Can login as admin
- [ ] Can generate code
- [ ] Can view projects
- [ ] Theme switching works
- [ ] All pages accessible
- [ ] Git repository initialized
- [ ] Pushed to GitHub

---

**Congratulations! 🎉 Your AI Code Generator is ready!**

Now start building amazing features and showcase it in your portfolio! 🚀
