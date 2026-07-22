import type { GeneratedFile, TechStack, GenerationResult } from '../types';
import { generateId } from '../lib/utils';

// ─── AI Code Generator Service ────────────────────────────────────────────────
// In production, replace simulateGeneration() with a real OpenAI/Anthropic call.
// Example: const res = await openai.chat.completions.create({ model: 'gpt-4o', ... })

interface GenerationOptions {
  prompt: string;
  stack?: TechStack[];
  includeTests?: boolean;
  includeDocumentation?: boolean;
  includeDocker?: boolean;
}

// Detect which tech stack to use from the prompt text
function detectStack(prompt: string): TechStack[] {
  const lower = prompt.toLowerCase();
  const stack: TechStack[] = [];
  if (lower.includes('react') || lower.includes('frontend')) stack.push('React');
  if (lower.includes('typescript') || lower.includes(' ts ')) stack.push('TypeScript');
  if (lower.includes('next') || lower.includes('next.js')) stack.push('Next.js');
  if (lower.includes('vue')) stack.push('Vue.js');
  if (lower.includes('node') || lower.includes('express') || lower.includes('backend') || lower.includes('api')) {
    stack.push('Node.js');
    stack.push('Express.js');
  }
  if (lower.includes('mongo')) stack.push('MongoDB');
  if (lower.includes('postgres') || lower.includes('postgresql')) stack.push('PostgreSQL');
  if (lower.includes('mysql')) stack.push('MySQL');
  if (lower.includes('python') || lower.includes('django') || lower.includes('fastapi')) stack.push('Python');
  if (lower.includes('django')) stack.push('Django');
  if (lower.includes('fastapi')) stack.push('FastAPI');
  if (lower.includes('tailwind')) stack.push('Tailwind CSS');
  if (lower.includes('auth') || lower.includes('jwt') || lower.includes('login')) stack.push('JWT Auth');
  if (lower.includes('docker')) stack.push('Docker');
  if (lower.includes('graphql')) stack.push('GraphQL');

  // Defaults if nothing detected
  if (stack.length === 0) {
    stack.push('React', 'TypeScript', 'Tailwind CSS');
  }
  if (!stack.includes('Tailwind CSS') && stack.includes('React')) {
    stack.push('Tailwind CSS');
  }
  return [...new Set(stack)];
}

// Generate a project title from the prompt
function generateTitle(prompt: string): string {
  const lower = prompt.toLowerCase();
  if (lower.includes('e-commerce') || lower.includes('ecommerce') || lower.includes('shop')) return 'E-Commerce Platform';
  if (lower.includes('blog')) return 'Blog Platform';
  if (lower.includes('dashboard')) return 'Analytics Dashboard';
  if (lower.includes('todo') || lower.includes('task')) return 'Task Management App';
  if (lower.includes('social') || lower.includes('chat')) return 'Social Platform';
  if (lower.includes('portfolio')) return 'Portfolio Website';
  if (lower.includes('saas')) return 'SaaS Platform';
  if (lower.includes('landing')) return 'Landing Page';
  if (lower.includes('api') || lower.includes('rest')) return 'REST API Backend';
  if (lower.includes('auth')) return 'Authentication System';
  const words = prompt.split(' ').slice(0, 4).join(' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

// Build generated files based on stack
function buildFiles(prompt: string, stack: TechStack[], opts: GenerationOptions): GeneratedFile[] {
  const files: GeneratedFile[] = [];
  const hasReact = stack.includes('React');
  const hasNode = stack.includes('Node.js');
  const hasMongo = stack.includes('MongoDB');
  const hasPostgres = stack.includes('PostgreSQL');
  const hasAuth = stack.includes('JWT Auth');
  const hasTailwind = stack.includes('Tailwind CSS');
  const hasTS = stack.includes('TypeScript');
  const ext = hasTS ? 'tsx' : 'jsx';
  const tsExt = hasTS ? 'ts' : 'js';

  if (hasReact) {
    files.push({
      id: generateId(), name: 'App.' + ext, path: 'src/App.' + ext,
      language: hasTS ? 'typescriptreact' : 'javascriptreact',
      content: generateAppComponent(prompt, hasTailwind, hasTS),
      size: 800, type: 'component',
    });
    files.push({
      id: generateId(), name: 'main.' + ext, path: 'src/main.' + ext,
      language: hasTS ? 'typescriptreact' : 'javascriptreact',
      content: `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport App from './App';\nimport './index.css';\n\nReactDOM.createRoot(document.getElementById('root')!).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>\n);`,
      size: 200, type: 'component',
    });
    if (hasTailwind) {
      files.push({
        id: generateId(), name: 'index.css', path: 'src/index.css',
        language: 'css',
        content: '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n\n:root {\n  font-family: Inter, system-ui, sans-serif;\n}\n\nbody {\n  @apply bg-gray-50 text-gray-900;\n}\n\n.dark body {\n  @apply bg-gray-900 text-gray-100;\n}',
        size: 180, type: 'stylesheet',
      });
    }
    if (hasTS) {
      files.push({
        id: generateId(), name: 'types.ts', path: 'src/types.ts',
        language: 'typescript',
        content: generateTypes(prompt),
        size: 600, type: 'utility',
      });
    }
    files.push({
      id: generateId(), name: 'package.json', path: 'package.json',
      language: 'json',
      content: generatePackageJson(prompt, stack),
      size: 700, type: 'config',
    });
  }

  if (hasNode) {
    files.push({
      id: generateId(), name: 'server.' + tsExt, path: 'server/server.' + tsExt,
      language: hasTS ? 'typescript' : 'javascript',
      content: generateServerFile(prompt, hasMongo, hasPostgres, hasAuth, hasTS),
      size: 1200, type: 'api',
    });
    files.push({
      id: generateId(), name: 'routes.' + tsExt, path: 'server/routes.' + tsExt,
      language: hasTS ? 'typescript' : 'javascript',
      content: generateRoutes(prompt, hasAuth, hasTS),
      size: 900, type: 'api',
    });
    if (hasAuth) {
      files.push({
        id: generateId(), name: 'authMiddleware.' + tsExt, path: 'server/middleware/authMiddleware.' + tsExt,
        language: hasTS ? 'typescript' : 'javascript',
        content: generateAuthMiddleware(hasTS),
        size: 500, type: 'utility',
      });
    }
    if (hasMongo) {
      files.push({
        id: generateId(), name: 'models.' + tsExt, path: 'server/models/index.' + tsExt,
        language: hasTS ? 'typescript' : 'javascript',
        content: generateMongoModels(prompt, hasTS),
        size: 700, type: 'model',
      });
    }
  }

  if (opts.includeTests) {
    files.push({
      id: generateId(), name: 'App.test.' + ext, path: 'src/__tests__/App.test.' + ext,
      language: hasTS ? 'typescriptreact' : 'javascriptreact',
      content: generateTests(prompt, hasTS),
      size: 500, type: 'test',
    });
  }

  if (opts.includeDocker) {
    files.push({
      id: generateId(), name: 'Dockerfile', path: 'Dockerfile',
      language: 'plaintext',
      content: generateDockerfile(),
      size: 300, type: 'config',
    });
    files.push({
      id: generateId(), name: 'docker-compose.yml', path: 'docker-compose.yml',
      language: 'yaml',
      content: generateDockerCompose(hasMongo, hasPostgres),
      size: 400, type: 'config',
    });
  }

  files.push({
    id: generateId(), name: '.env.example', path: '.env.example',
    language: 'plaintext',
    content: generateEnvExample(hasMongo, hasPostgres, hasAuth),
    size: 200, type: 'config',
  });

  if (opts.includeDocumentation !== false) {
    files.push({
      id: generateId(), name: 'README.md', path: 'README.md',
      language: 'markdown',
      content: generateReadme(prompt, stack),
      size: 1500, type: 'documentation',
    });
  }

  return files;
}

// ─── Template generators ──────────────────────────────────────────────────────

function generateAppComponent(prompt: string, tailwind: boolean, ts: boolean): string {
  const type = ts ? ': React.FC' : '';
  return `import React, { useState } from 'react';
${tailwind ? "// Tailwind CSS utility classes used throughout" : "import './App.css';"}

const App${type} = () => {
  const [count, setCount] = useState(0);

  return (
    <div className="${tailwind ? 'min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center' : 'app'}">
      <div className="${tailwind ? 'text-center p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full mx-4' : 'container'}">
        <h1 className="${tailwind ? 'text-4xl font-bold text-gray-900 dark:text-white mb-4' : 'title'}">
          🚀 Generated App
        </h1>
        <p className="${tailwind ? 'text-gray-500 dark:text-gray-400 mb-8 text-lg' : 'subtitle'}">
          Based on: "${prompt.slice(0, 60)}..."
        </p>
        <div className="${tailwind ? 'flex flex-col gap-4' : 'actions'}">
          <button
            onClick={() => setCount(c => c + 1)}
            className="${tailwind ? 'px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors' : 'btn-primary'}"
          >
            Count: {count}
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;`;
}

function generateTypes(prompt: string): string {
  const lower = prompt.toLowerCase();
  const entityName = lower.includes('user') ? 'User'
    : lower.includes('product') ? 'Product'
    : lower.includes('post') || lower.includes('blog') ? 'Post'
    : lower.includes('task') || lower.includes('todo') ? 'Task'
    : 'Item';

  return `// Auto-generated TypeScript types

export interface ${entityName} {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AuthUser {
  id: string;
  email: string;
  role: 'user' | 'admin';
  token: string;
}`;
}

function generatePackageJson(prompt: string, stack: TechStack[]): string {
  const hasReact = stack.includes('React');
  const hasNode = stack.includes('Node.js');
  const hasTS = stack.includes('TypeScript');
  const deps: Record<string, string> = {};
  const devDeps: Record<string, string> = {};

  if (hasReact) {
    deps['react'] = '^18.3.1';
    deps['react-dom'] = '^18.3.1';
    deps['react-router-dom'] = '^7.0.0';
    deps['axios'] = '^1.7.0';
  }
  if (hasNode) {
    deps['express'] = '^4.21.0';
    deps['cors'] = '^2.8.5';
    deps['dotenv'] = '^16.4.0';
    deps['bcryptjs'] = '^2.4.3';
  }
  if (stack.includes('JWT Auth')) deps['jsonwebtoken'] = '^9.0.2';
  if (stack.includes('MongoDB')) deps['mongoose'] = '^8.5.0';
  if (hasTS) { devDeps['typescript'] = '^5.5.0'; devDeps['@types/node'] = '^22.0.0'; }

  return JSON.stringify({
    name: prompt.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/ +/g, '-').slice(0, 40) || 'my-app',
    version: '1.0.0',
    description: prompt.slice(0, 100),
    scripts: {
      dev: hasNode && hasReact ? 'concurrently "npm run dev:client" "npm run dev:server"' : hasReact ? 'vite' : 'nodemon src/server.js',
      build: hasTS ? 'tsc && vite build' : 'vite build',
      start: hasNode ? 'node dist/server.js' : 'vite preview',
    },
    dependencies: deps,
    devDependencies: devDeps,
  }, null, 2);
}

function generateServerFile(prompt: string, mongo: boolean, postgres: boolean, auth: boolean, ts: boolean): string {
  return `import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
${mongo ? "import mongoose from 'mongoose';" : ''}
${auth ? "import { authRouter } from './routes/auth';" : ''}
import { apiRouter } from './routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
${auth ? "app.use('/api/auth', authRouter);" : ''}
app.use('/api', apiRouter);

// Error handler
app.use((err${ts ? ': Error' : ''}, _req${ts ? ': express.Request' : ''}, res${ts ? ': express.Response' : ''}, _next${ts ? ': express.NextFunction' : ''}) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

${mongo ? `// Connect to MongoDB and start server
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/myapp')
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(\`🚀 Server running on port \${PORT}\`));
  })
  .catch(err => { console.error('❌ MongoDB error:', err); process.exit(1); });`
  : `app.listen(PORT, () => console.log(\`🚀 Server running on http://localhost:\${PORT}\`));`}

export default app;`;
}

function generateRoutes(prompt: string, auth: boolean, ts: boolean): string {
  const lower = prompt.toLowerCase();
  const resource = lower.includes('product') ? 'product'
    : lower.includes('post') ? 'post'
    : lower.includes('task') ? 'task'
    : lower.includes('user') ? 'user'
    : 'item';

  return `import { Router } from 'express';
${auth ? "import { protect } from './middleware/authMiddleware';" : ''}

export const apiRouter = Router();

// GET all ${resource}s
apiRouter.get('/${resource}s', ${auth ? 'protect, ' : ''}async (req${ts ? ': any' : ''}, res${ts ? ': any' : ''}) => {
  try {
    // TODO: fetch from database
    const items = [];
    res.json({ data: items, total: items.length });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET single ${resource}
apiRouter.get('/${resource}s/:id', ${auth ? 'protect, ' : ''}async (req${ts ? ': any' : ''}, res${ts ? ': any' : ''}) => {
  try {
    const { id } = req.params;
    // TODO: fetch by id
    res.json({ data: { id } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST create ${resource}
apiRouter.post('/${resource}s', ${auth ? 'protect, ' : ''}async (req${ts ? ': any' : ''}, res${ts ? ': any' : ''}) => {
  try {
    const data = req.body;
    // TODO: validate + save to database
    res.status(201).json({ data, message: '${resource} created' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT update ${resource}
apiRouter.put('/${resource}s/:id', ${auth ? 'protect, ' : ''}async (req${ts ? ': any' : ''}, res${ts ? ': any' : ''}) => {
  try {
    const { id } = req.params;
    const data = req.body;
    // TODO: update in database
    res.json({ data: { id, ...data }, message: '${resource} updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE ${resource}
apiRouter.delete('/${resource}s/:id', ${auth ? 'protect, ' : ''}async (req${ts ? ': any' : ''}, res${ts ? ': any' : ''}) => {
  try {
    const { id } = req.params;
    // TODO: delete from database
    res.json({ message: '${resource} deleted', id });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});`;
}

function generateAuthMiddleware(ts: boolean): string {
  return `import jwt from 'jsonwebtoken';
${ts ? "import { Request, Response, NextFunction } from 'express';" : ''}

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key';

export const protect = (req${ts ? ': any' : ''}, res${ts ? ': Response' : ''}, next${ts ? ': NextFunction' : ''}) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

export const generateToken = (payload${ts ? ': object' : ''}) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};`;
}

function generateMongoModels(prompt: string, ts: boolean): string {
  const lower = prompt.toLowerCase();
  const name = lower.includes('product') ? 'Product'
    : lower.includes('post') ? 'Post'
    : lower.includes('task') ? 'Task'
    : 'Item';

  return `import mongoose from 'mongoose';

// User model
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  avatar: { type: String },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);

// ${name} model
const ${name.toLowerCase()}Schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, maxlength: 5000 },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tags: [{ type: String }],
  isPublished: { type: Boolean, default: false },
  views: { type: Number, default: 0 },
}, { timestamps: true });

${name.toLowerCase()}Schema.index({ title: 'text', description: 'text' });

export const ${name} = mongoose.model('${name}', ${name.toLowerCase()}Schema);`;
}

function generateTests(prompt: string, ts: boolean): string {
  return `import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
${ts ? "import { describe, it, expect } from 'vitest';" : ''}
import App from '../App';

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    expect(document.body).toBeTruthy();
  });

  it('displays the main heading', () => {
    render(<App />);
    const heading = screen.getByRole('heading');
    expect(heading).toBeTruthy();
  });

  it('counter increments on click', async () => {
    render(<App />);
    const button = screen.getByRole('button');
    await userEvent.click(button);
    expect(button.textContent).toContain('1');
  });
});`;
}

function generateDockerfile(): string {
  return `# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]`;
}

function generateDockerCompose(mongo: boolean, postgres: boolean): string {
  const services: string[] = [`  app:
    build: .
    ports:
      - "3000:80"
    environment:
      - NODE_ENV=production
    depends_on:
      - ${mongo ? 'mongodb' : postgres ? 'postgres' : 'db'}
    restart: unless-stopped`];

  if (mongo) services.push(`  mongodb:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password`);

  if (postgres) services.push(`  postgres:
    image: postgres:16
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: password
      POSTGRES_DB: myapp`);

  const volumes = mongo ? '\nvolumes:\n  mongodb_data:' : postgres ? '\nvolumes:\n  postgres_data:' : '';
  return `version: '3.8'\nservices:\n${services.join('\n')}\n${volumes}`;
}

function generateEnvExample(mongo: boolean, postgres: boolean, auth: boolean): string {
  const lines = [
    '# Application',
    'NODE_ENV=development',
    'PORT=5000',
    'CLIENT_URL=http://localhost:5173',
    '',
  ];
  if (auth) lines.push('# Authentication', 'JWT_SECRET=your-super-secret-key-change-in-production', 'JWT_EXPIRES_IN=7d', '');
  if (mongo) lines.push('# MongoDB', 'MONGODB_URI=mongodb://localhost:27017/myapp', '');
  if (postgres) lines.push('# PostgreSQL', 'DATABASE_URL=postgresql://user:password@localhost:5432/myapp', '');
  lines.push('# Optional', '# SMTP_HOST=smtp.gmail.com', '# SMTP_PORT=587', '# SMTP_USER=your@email.com');
  return lines.join('\n');
}

function generateReadme(prompt: string, stack: TechStack[]): string {
  const title = generateTitle(prompt);
  return `# ${title}

> ${prompt}

## 🚀 Tech Stack

${stack.map((s) => `- **${s}**`).join('\n')}

## 📦 Installation

\`\`\`bash
git clone <repo-url>
cd project
npm install
cp .env.example .env
# Fill in your environment variables
npm run dev
\`\`\`

## 🗂️ Project Structure

\`\`\`
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/          # Page components
│   ├── hooks/          # Custom React hooks
│   ├── services/       # API service layer
│   ├── types/          # TypeScript types
│   └── utils/          # Utility functions
├── server/             # Backend API
│   ├── routes/         # API routes
│   ├── middleware/     # Express middleware
│   └── models/         # Database models
├── .env.example        # Environment variables template
└── README.md
\`\`\`

## 🛠️ Scripts

| Command | Description |
|---------|-------------|
| \`npm run dev\` | Start development server |
| \`npm run build\` | Build for production |
| \`npm run preview\` | Preview production build |
| \`npm test\` | Run test suite |

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | \`/api/health\` | Health check |
| POST | \`/api/auth/register\` | User registration |
| POST | \`/api/auth/login\` | User login |
| GET | \`/api/items\` | Get all items |
| POST | \`/api/items\` | Create item |
| PUT | \`/api/items/:id\` | Update item |
| DELETE | \`/api/items/:id\` | Delete item |

## 🔒 Environment Variables

See \`.env.example\` for all required environment variables.

## 📄 License

MIT`;
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function simulateGeneration(
  opts: GenerationOptions,
  onProgress?: (pct: number) => void
): Promise<GenerationResult> {
  // Simulate streaming progress (replace with real SSE / streaming in production)
  const steps = [10, 25, 40, 60, 75, 90, 100];
  for (const pct of steps) {
    await new Promise((r) => setTimeout(r, 300 + Math.random() * 200));
    onProgress?.(pct);
  }

  const stack = opts.stack && opts.stack.length > 0 ? opts.stack : detectStack(opts.prompt);
  const files = buildFiles(opts.prompt, stack, opts);
  const title = generateTitle(opts.prompt);

  return {
    projectTitle: title,
    projectDescription: `Generated from prompt: "${opts.prompt.slice(0, 120)}"`,
    files,
    techStack: stack,
    readme: files.find((f) => f.name === 'README.md')?.content ?? '',
    folderStructure: {
      name: title.toLowerCase().replace(/\s+/g, '-'),
      type: 'folder',
      children: files.map((f) => ({
        name: f.name,
        type: 'file' as const,
        content: f.content,
        language: f.language,
      })),
    },
  };
}
