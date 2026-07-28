// Stage 2: Project Planner
// Creates a complete project plan with folder structure, components, and dependencies

import type { ProjectAnalysis, TechStack } from '../../types';
import type { FolderNode } from '../../types';

export interface ProjectPlan {
  title: string;
  description: string;
  folders: string[];
  components: string[];
  pages: string[];
  hooks: string[];
  services: string[];
  utilities: string[];
  types: string[];
  dependencies: string[];
  devDependencies: string[];
  folderStructure: FolderNode;
  environmentVariables: string[];
  scripts: Record<string, string>;
}

export class ProjectPlanner {
  createPlan(analysis: ProjectAnalysis, prompt: string): ProjectPlan {
    const title = this.generateTitle(prompt);
    const description = `Generated from prompt: "${prompt.slice(0, 120)}..."`;

    // Determine folders based on architecture
    const folders = this.determineFolders(analysis);

    // Determine components
    const components = this.determineComponents(analysis);

    // Determine pages
    const pages = this.determinePages(analysis);

    // Determine hooks
    const hooks = this.determineHooks(analysis);

    // Determine services
    const services = this.determineServices(analysis);

    // Determine utilities
    const utilities = this.determineUtilities(analysis);

    // Determine types
    const types = this.determineTypes(analysis);

    // Determine dependencies
    const { dependencies, devDependencies } = this.determineDependencies(analysis);

    // Determine environment variables
    const environmentVariables = this.determineEnvVars(analysis);

    // Determine scripts
    const scripts = this.determineScripts(analysis);

    // Create folder structure
    const folderStructure = this.createFolderStructure(folders, components, pages, hooks, services, utilities, types);

    return {
      title,
      description,
      folders,
      components,
      pages,
      hooks,
      services,
      utilities,
      types,
      dependencies,
      devDependencies,
      folderStructure,
      environmentVariables,
      scripts,
    };
  }

  private generateTitle(prompt: string): string {
    const lower = prompt.toLowerCase();
    
    const titlePatterns: [RegExp, string][] = [
      [/e-commerce|ecommerce|shop|store/i, 'E-Commerce Platform'],
      [/blog|cms|article/i, 'Blog Platform'],
      [/dashboard|admin|analytics/i, 'Analytics Dashboard'],
      [/todo|task|management/i, 'Task Management App'],
      [/social|chat|community/i, 'Social Platform'],
      [/portfolio|personal/i, 'Portfolio Website'],
      [/saas|subscription/i, 'SaaS Application'],
      [/landing\s*page/i, 'Landing Page'],
      [/rest\s*api|api\s*backend/i, 'REST API Backend'],
      [/auth.*system/i, 'Authentication System'],
      [/food\s*delivery|restaurant/i, 'Food Delivery App'],
      [/movie|streaming|netflix/i, 'Streaming Platform'],
      [/crm/i, 'CRM System'],
    ];

    for (const [pattern, title] of titlePatterns) {
      if (pattern.test(prompt)) return title;
    }

    // Fallback: extract first few words
    const words = prompt.split(' ').slice(0, 4).join(' ');
    return words.charAt(0).toUpperCase() + words.slice(1);
  }

  private determineFolders(analysis: ProjectAnalysis): string[] {
    const folders = ['src'];
    
    if (analysis.architecture === 'frontend' || analysis.architecture === 'fullstack') {
      folders.push('src/components', 'src/pages', 'src/hooks', 'src/services', 'src/utils', 'src/types', 'src/assets');
    }
    
    if (analysis.architecture === 'backend' || analysis.architecture === 'api' || analysis.architecture === 'fullstack') {
      folders.push('server/routes', 'server/middleware', 'server/models', 'server/controllers');
    }

    if (analysis.hasDatabase) {
      folders.push('server/models');
    }

    if (analysis.hasAuth) {
      folders.push('server/middleware/auth');
    }

    return folders;
  }

  private determineComponents(analysis: ProjectAnalysis): string[] {
    const components = ['Button', 'Input', 'Card'];

    if (analysis.hasAuth) {
      components.push('LoginForm', 'RegisterForm', 'AuthLayout');
    }

    if (analysis.hasDarkMode) {
      components.push('ThemeToggle', 'DarkModeProvider');
    }

    if (analysis.architecture === 'frontend' || analysis.architecture === 'fullstack') {
      components.push('Layout', 'Header', 'Footer', 'Sidebar', 'Modal');
    }

    if (analysis.hasSearch) {
      components.push('SearchBar', 'FilterPanel');
    }

    if (analysis.hasUploads) {
      components.push('FileUpload', 'ImageUpload', 'Dropzone');
    }

    if (analysis.projectType.includes('Dashboard')) {
      components.push('Dashboard', 'StatsCard', 'Chart', 'DataTable');
    }

    if (analysis.projectType.includes('E-Commerce')) {
      components.push('ProductCard', 'ProductList', 'Cart', 'Checkout');
    }

    return components;
  }

  private determinePages(analysis: ProjectAnalysis): string[] {
    const pages = ['Home', 'NotFound'];

    if (analysis.architecture === 'frontend' || analysis.architecture === 'fullstack') {
      pages.push('Dashboard', 'Settings', 'Profile');
    }

    if (analysis.hasAuth) {
      pages.push('Login', 'Register', 'ForgotPassword');
    }

    if (analysis.projectType.includes('E-Commerce')) {
      pages.push('Products', 'ProductDetail', 'CartPage', 'CheckoutPage');
    }

    if (analysis.projectType.includes('Blog')) {
      pages.push('Blog', 'BlogPost', 'BlogList');
    }

    return pages;
  }

  private determineHooks(analysis: ProjectAnalysis): string[] {
    const hooks = [];

    if (analysis.hasAuth) {
      hooks.push('useAuth', 'useUser');
    }

    if (analysis.hasDarkMode) {
      hooks.push('useTheme', 'useDarkMode');
    }

    hooks.push('useLocalStorage', 'useDebounce');

    if (analysis.hasRealtime) {
      hooks.push('useSocket', 'useRealtime');
    }

    if (analysis.hasUploads) {
      hooks.push('useFileUpload', 'useProgress');
    }

    if (analysis.hasSearch) {
      hooks.push('useSearch', 'useFilter');
    }

    return hooks;
  }

  private determineServices(analysis: ProjectAnalysis): string[] {
    const services = ['api'];

    if (analysis.hasAuth) {
      services.push('authService');
    }

    if (analysis.hasDatabase) {
      services.push('databaseService');
    }

    if (analysis.hasPayment) {
      services.push('paymentService');
    }

    if (analysis.hasUploads) {
      services.push('uploadService');
    }

    return services;
  }

  private determineUtilities(analysis: ProjectAnalysis): string[] {
    const utils = ['formatDate', 'formatCurrency', 'validateEmail', 'validatePhone'];

    if (analysis.hasAuth) {
      utils.push('hashPassword', 'comparePasswords', 'generateToken');
    }

    if (analysis.hasDarkMode) {
      utils.push('getThemeClass');
    }

    return utils;
  }

  private determineTypes(analysis: ProjectAnalysis): string[] {
    const types = ['User', 'ApiResponse', 'PaginatedResponse'];

    if (analysis.hasAuth) {
      types.push('AuthUser', 'LoginCredentials', 'RegisterData');
    }

    if (analysis.projectType.includes('E-Commerce')) {
      types.push('Product', 'Order', 'CartItem', 'Address');
    }

    if (analysis.projectType.includes('Blog')) {
      types.push('Post', 'Comment', 'Category', 'Tag');
    }

    return types;
  }

  private determineDependencies(analysis: ProjectAnalysis): { dependencies: string[]; devDependencies: string[] } {
    const dependencies: string[] = [];
    const devDependencies: string[] = [];

    const { technologies } = analysis;
    const hasTS = technologies.includes('TypeScript');
    const hasReact = technologies.includes('React');
    const hasTailwind = technologies.includes('Tailwind CSS');
    const hasNode = technologies.includes('Node.js');
    const hasAuth = technologies.some((t: TechStack) => ['JWT', 'Clerk', 'Auth0', 'NextAuth'].includes(t));

    // React
    if (hasReact) {
      dependencies.push('react@^18.3.1', 'react-dom@^18.3.1', 'react-router-dom@^7.0.0');
      if (hasAuth) dependencies.push('@clerk/react-router-dom');
    }

    // Node/Express
    if (hasNode) {
      dependencies.push('express@^4.21.0', 'cors@^2.8.5', 'dotenv@^16.4.0');
    }

    // Auth
    if (hasAuth) {
      if (technologies.includes('JWT')) dependencies.push('jsonwebtoken@^9.0.2', 'bcryptjs@^2.4.3');
      if (technologies.includes('Clerk')) dependencies.push('@clerk/clerk-react');
      if (technologies.includes('NextAuth')) dependencies.push('next-auth');
    }

    // Database
    if (technologies.includes('MongoDB')) dependencies.push('mongoose@^8.5.0');
    if (technologies.includes('PostgreSQL')) dependencies.push('pg@^8.11.0');
    if (technologies.includes('Redis')) dependencies.push('redis@^4.6.0');

    // Styling
    if (hasTailwind) {
      dependencies.push('tailwindcss@^3.4.0', 'postcss@^8.4.0', 'autoprefixer@^10.4.0');
    }
    if (technologies.includes('Shadcn')) dependencies.push('class-variance-authority', 'clsx', 'tailwind-merge');
    if (technologies.includes('Material UI')) dependencies.push('@mui/material', '@mui/icons-material');

    // API
    dependencies.push('axios@^1.7.0');

    // Real-time
    if (analysis.hasRealtime) {
      dependencies.push('socket.io@^4.7.0', 'socket.io-client@^4.7.0');
    }

    // Payment
    if (analysis.hasPayment) {
      dependencies.push('@stripe/stripe-js', '@stripe/react-stripe-js');
    }

    // Dev dependencies
    if (hasTS) {
      devDependencies.push('typescript@^5.5.0', '@types/node@^22.0.0');
      if (hasReact) devDependencies.push('@types/react@^18.3.0', '@types/react-dom@^18.3.0');
    }

    devDependencies.push('vite@^5.4.0');
    if (hasTailwind) devDependencies.push('tailwindcss@^3.4.0', 'postcss@^8.4.0', 'autoprefixer@^10.4.0');

    return { dependencies, devDependencies };
  }

  private determineEnvVars(analysis: ProjectAnalysis): string[] {
    const vars = ['NODE_ENV=development', 'PORT=5000'];

    if (analysis.hasAuth) {
      vars.push('JWT_SECRET=your-super-secret-key', 'JWT_EXPIRES_IN=7d');
      if (analysis.technologies.includes('Clerk')) {
        vars.push('VITE_CLERK_PUBLISHABLE_KEY=your-clerk-key');
      }
    }

    if (analysis.technologies.includes('MongoDB')) {
      vars.push('MONGODB_URI=mongodb://localhost:27017/myapp');
    }
    if (analysis.technologies.includes('PostgreSQL')) {
      vars.push('DATABASE_URL=postgresql://user:password@localhost:5432/myapp');
    }

    if (analysis.hasPayment) {
      vars.push('STRIPE_SECRET_KEY=sk_test_xxx', 'STRIPE_PUBLISHABLE_KEY=pk_test_xxx');
    }

    return vars;
  }

  private determineScripts(analysis: ProjectAnalysis): Record<string, string> {
    const hasTS = analysis.technologies.includes('TypeScript');
    const hasReact = analysis.technologies.includes('React');
    const hasNode = analysis.technologies.includes('Node.js');

    const scripts: Record<string, string> = {
      dev: hasReact ? 'vite' : 'nodemon src/server.js',
      build: hasTS ? 'tsc && vite build' : 'vite build',
      preview: 'vite preview',
      start: hasNode ? 'node dist/server.js' : 'vite preview',
    };

    if (hasNode && hasReact) {
      scripts.dev = 'concurrently "npm run dev:client" "npm run dev:server"';
      scripts['dev:client'] = 'vite';
      scripts['dev:server'] = 'nodemon server/server.js';
    }

    if (analysis.architecture === 'backend' || analysis.architecture === 'api') {
      scripts.start = 'node dist/server.js';
    }

    return scripts;
  }

  private createFolderStructure(
    folders: string[],
    components: string[],
    pages: string[],
    hooks: string[],
    services: string[],
    utilities: string[],
    types: string[]
  ): FolderNode {
    const root: FolderNode = {
      name: 'project',
      type: 'folder',
      children: [],
    };

    // Create src folder
    const srcNode: FolderNode = {
      name: 'src',
      type: 'folder',
      children: [],
    };

    // Add components
    if (components.length > 0) {
      srcNode.children!.push({
        name: 'components',
        type: 'folder',
        children: components.map(name => ({
          name: `${name}.tsx`,
          type: 'file' as const,
          language: 'typescriptreact',
        })),
      });
    }

    // Add pages
    if (pages.length > 0) {
      srcNode.children!.push({
        name: 'pages',
        type: 'folder',
        children: pages.map(name => ({
          name: `${name}.tsx`,
          type: 'file' as const,
          language: 'typescriptreact',
        })),
      });
    }

    // Add hooks
    if (hooks.length > 0) {
      srcNode.children!.push({
        name: 'hooks',
        type: 'folder',
        children: hooks.map(name => ({
          name: `use${name}.ts`,
          type: 'file' as const,
          language: 'typescript',
        })),
      });
    }

    // Add services
    if (services.length > 0) {
      srcNode.children!.push({
        name: 'services',
        type: 'folder',
        children: services.map(name => ({
          name: `${name}.ts`,
          type: 'file' as const,
          language: 'typescript',
        })),
      });
    }

    // Add utils
    if (utilities.length > 0) {
      srcNode.children!.push({
        name: 'utils',
        type: 'folder',
        children: utilities.map(name => ({
          name: `${name}.ts`,
          type: 'file' as const,
          language: 'typescript',
        })),
      });
    }

    // Add types
    if (types.length > 0) {
      srcNode.children!.push({
        name: 'types',
        type: 'folder',
        children: types.map(name => ({
          name: `${name}.ts`,
          type: 'file' as const,
          language: 'typescript',
        })),
      });
    }

    root.children!.push(srcNode);

    // Add server folder if exists
    if (folders.some(f => f.startsWith('server'))) {
      const serverNode: FolderNode = {
        name: 'server',
        type: 'folder',
        children: [],
      };

      if (folders.includes('server/routes')) {
        serverNode.children!.push({
          name: 'routes',
          type: 'folder',
          children: [{ name: 'index.ts', type: 'file', language: 'typescript' }],
        });
      }

      if (folders.includes('server/middleware')) {
        serverNode.children!.push({
          name: 'middleware',
          type: 'folder',
          children: [{ name: 'auth.ts', type: 'file', language: 'typescript' }],
        });
      }

      if (folders.includes('server/models')) {
        serverNode.children!.push({
          name: 'models',
          type: 'folder',
          children: [{ name: 'index.ts', type: 'file', language: 'typescript' }],
        });
      }

      root.children!.push(serverNode);
    }

    // Add root config files
    root.children!.push(
      { name: 'package.json', type: 'file', language: 'json' },
      { name: 'tsconfig.json', type: 'file', language: 'json' },
      { name: 'vite.config.ts', type: 'file', language: 'typescript' },
      { name: 'index.html', type: 'file', language: 'html' },
      { name: '.gitignore', type: 'file', language: 'plaintext' },
      { name: 'README.md', type: 'file', language: 'markdown' }
    );

    return root;
  }
}