# 🚀 Deployment Guide

This guide covers different deployment options for the AI Code Generator platform.

---

## 📋 Pre-Deployment Checklist

- [ ] Test application locally
- [ ] Build successfully (`npm run build`)
- [ ] No TypeScript errors
- [ ] All features working
- [ ] Environment variables configured
- [ ] Database/API ready
- [ ] Domain name (optional)

---

## 🌐 Deployment Options

### 1. Vercel (Recommended for Frontend)

**Pros:** Easy, fast, automatic deployments, free tier
**Best for:** React/Vite applications

#### Steps:

1. **Install Vercel CLI** (optional)
   ```bash
   npm install -g vercel
   ```

2. **Via GitHub (Recommended)**
   - Push code to GitHub
   - Go to https://vercel.com
   - Click "Import Project"
   - Select your repository
   - Configure:
     - Framework Preset: Vite
     - Build Command: `npm run build`
     - Output Directory: `dist`
     - Install Command: `npm install`
   - Add Environment Variables (if any)
   - Click "Deploy"

3. **Via CLI**
   ```bash
   npm run build
   vercel --prod
   ```

#### Configuration:

Create `vercel.json`:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

---

### 2. Netlify

**Pros:** Easy drag-and-drop, continuous deployment, free tier
**Best for:** Static sites and SPAs

#### Method A: Drag and Drop

1. Build the project:
   ```bash
   npm run build
   ```

2. Go to https://netlify.com
3. Drag the `dist` folder to Netlify

#### Method B: GitHub Integration

1. Push code to GitHub
2. Go to Netlify
3. Click "New site from Git"
4. Select repository
5. Configure:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Click "Deploy"

#### Configuration:

Create `netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

### 3. GitHub Pages

**Pros:** Free, integrated with GitHub
**Cons:** Only static hosting

#### Steps:

1. **Install gh-pages**
   ```bash
   npm install -D gh-pages
   ```

2. **Add to package.json**
   ```json
   {
     "homepage": "https://YOUR_USERNAME.github.io/ai-code-generator",
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d dist"
     }
   }
   ```

3. **Update vite.config.ts**
   ```typescript
   export default defineConfig({
     base: '/ai-code-generator/',
     // ... rest of config
   });
   ```

4. **Deploy**
   ```bash
   npm run deploy
   ```

5. **Enable GitHub Pages**
   - Go to repository settings
   - Navigate to Pages
   - Select `gh-pages` branch
   - Save

---

### 4. AWS S3 + CloudFront

**Pros:** Highly scalable, CDN, professional
**Cons:** Requires AWS knowledge, costs money

#### Steps:

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Create S3 Bucket**
   - Go to AWS S3
   - Create bucket (e.g., `ai-code-generator`)
   - Enable static website hosting
   - Set public access policy

3. **Upload files**
   ```bash
   aws s3 sync dist/ s3://ai-code-generator --delete
   ```

4. **Create CloudFront Distribution**
   - Go to CloudFront
   - Create distribution
   - Origin: Your S3 bucket
   - Configure caching
   - Add custom domain (optional)

5. **Bucket Policy**
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "PublicReadGetObject",
         "Effect": "Allow",
         "Principal": "*",
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::ai-code-generator/*"
       }
     ]
   }
   ```

---

### 5. Docker Deployment

**Pros:** Containerized, portable, consistent
**Best for:** Any cloud provider, self-hosting

#### Create Dockerfile:

```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Create nginx.conf:

```nginx
events {
  worker_connections 1024;
}

http {
  include /etc/nginx/mime.types;
  default_type application/octet-stream;

  server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
      try_files $uri $uri/ /index.html;
    }
  }
}
```

#### Build and Run:

```bash
# Build image
docker build -t ai-code-generator .

# Run container
docker run -p 80:80 ai-code-generator
```

#### Docker Compose:

```yaml
version: '3.8'
services:
  frontend:
    build: .
    ports:
      - "80:80"
    restart: always
```

---

## 🔧 Environment Variables

For production, create `.env.production`:

```env
VITE_API_BASE_URL=https://your-api.com/api
VITE_APP_NAME="AI Code Generator"
VITE_ENV=production
```

**Note:** In Vite, environment variables must start with `VITE_`

Access in code:
```typescript
const API_URL = import.meta.env.VITE_API_BASE_URL;
```

---

## 🗄️ Backend Deployment

### JSON Server (Development Only)

For production, replace with:

### Option 1: Node.js + Express + MongoDB

```javascript
// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI);

// Add your routes here

app.listen(3001, () => console.log('Server running'));
```

Deploy to:
- **Heroku**
- **Railway**
- **Render**
- **AWS EC2/ECS**

### Option 2: Serverless Functions

**Vercel Functions:**
```typescript
// api/users.ts
export default async function handler(req, res) {
  // Your logic here
  res.status(200).json({ users: [] });
}
```

**Netlify Functions:**
```javascript
// netlify/functions/users.js
exports.handler = async (event, context) => {
  return {
    statusCode: 200,
    body: JSON.stringify({ users: [] })
  };
};
```

### Option 3: Firebase/Supabase

Use Backend-as-a-Service:
- **Firebase**: Authentication, Firestore, Hosting
- **Supabase**: PostgreSQL, Auth, Storage

---

## 🔒 Security Considerations

### Before Deployment:

1. **Remove sensitive data**
   ```bash
   # Check for secrets
   git secrets --scan
   ```

2. **Use environment variables**
   - Never commit `.env` files
   - Use platform-specific env vars

3. **Enable HTTPS**
   - Most platforms provide free SSL
   - Use Let's Encrypt for custom domains

4. **Set security headers**
   ```typescript
   // In your backend
   app.use(helmet());
   ```

5. **Rate limiting**
   ```typescript
   import rateLimit from 'express-rate-limit';
   
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000,
     max: 100
   });
   app.use('/api/', limiter);
   ```

6. **CORS configuration**
   ```typescript
   app.use(cors({
     origin: 'https://your-domain.com',
     credentials: true
   }));
   ```

---

## 📊 Monitoring

### Add Analytics:

**Google Analytics:**
```html
<!-- In index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_ID"></script>
```

**Vercel Analytics:**
```typescript
import { Analytics } from '@vercel/analytics/react';

function App() {
  return (
    <>
      <YourApp />
      <Analytics />
    </>
  );
}
```

### Error Tracking:

**Sentry:**
```bash
npm install @sentry/react
```

```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_DSN",
  environment: "production"
});
```

---

## 🚀 CI/CD Pipeline

### GitHub Actions:

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  build-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
        env:
          VITE_API_BASE_URL: ${{ secrets.API_BASE_URL }}
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

---

## 🌍 Custom Domain

### Vercel:
1. Go to project settings
2. Navigate to Domains
3. Add your domain
4. Update DNS records as shown

### Netlify:
1. Go to site settings
2. Domain management
3. Add custom domain
4. Configure DNS

### DNS Configuration:
```
Type    Name    Value
A       @       76.76.21.21
CNAME   www     your-site.netlify.app
```

---

## ✅ Post-Deployment Checklist

- [ ] Site loads correctly
- [ ] All routes work
- [ ] Images load
- [ ] API calls successful
- [ ] Authentication works
- [ ] Mobile responsive
- [ ] HTTPS enabled
- [ ] SEO configured
- [ ] Analytics tracking
- [ ] Error tracking setup
- [ ] Performance optimized
- [ ] Backups configured

---

## 🔍 Testing Production

```bash
# Test build locally
npm run build
npm run preview

# Check lighthouse score
npx lighthouse https://your-site.com

# Test API endpoints
curl https://your-api.com/api/health
```

---

## 📱 PWA (Progressive Web App)

To make it installable:

1. **Install vite-plugin-pwa**
   ```bash
   npm install -D vite-plugin-pwa
   ```

2. **Configure vite.config.ts**
   ```typescript
   import { VitePWA } from 'vite-plugin-pwa';
   
   export default defineConfig({
     plugins: [
       react(),
       VitePWA({
         registerType: 'autoUpdate',
         manifest: {
           name: 'AI Code Generator',
           short_name: 'AI CodeGen',
           theme_color: '#0ea5e9',
           icons: [
             {
               src: '/icon-192.png',
               sizes: '192x192',
               type: 'image/png'
             }
           ]
         }
       })
     ]
   });
   ```

---

## 🆘 Troubleshooting

### Build Fails
- Check Node version
- Clear node_modules and reinstall
- Check for TypeScript errors

### 404 on Refresh
- Configure SPA fallback
- Add redirect rules

### API Errors
- Check CORS settings
- Verify API URL
- Check environment variables

### Slow Performance
- Enable gzip compression
- Use CDN
- Optimize images
- Code splitting

---

## 📚 Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Netlify Documentation](https://docs.netlify.com/)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [Docker Documentation](https://docs.docker.com/)

---

**Ready to deploy? Let's ship it! 🚀**
