// Template Engine - generates complete, production-ready file sets
// Never generates Docker/backend files unless explicitly requested
// Always produces runnable Vite + React + TypeScript projects for frontend prompts

import type { GeneratedFile } from '../../types';
import { generateId } from '../../lib/utils';

export type ProjectTemplate =
  | 'react-vite-ts'
  | 'next-js'
  | 'node-express'
  | 'mern'
  | 'python-flask'
  | 'fastapi';

export interface TemplateContext {
  title: string;
  description: string;
  features: string[];
  hasAuth: boolean;
  hasDatabase: boolean;
  hasTailwind: boolean;
  hasRouter: boolean;
  hasCharts: boolean;
  hasDarkMode: boolean;
  hasSearch: boolean;
  hasPayment: boolean;
  projectType: string;
  entityName: string;
}

function file(
  name: string,
  path: string,
  language: string,
  content: string,
  type: GeneratedFile['type'] = 'other'
): GeneratedFile {
  return { id: generateId(), name, path, language, content: content.trim(), size: content.length, type };
}

// ── Core config files ───────────────────────────────────────────────────────

function packageJson(ctx: TemplateContext): GeneratedFile {
  const name = ctx.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const deps: Record<string, string> = {
    react: '^18.3.1',
    'react-dom': '^18.3.1',
    'react-router-dom': '^6.26.0',
    axios: '^1.7.7',
  };
  if (ctx.hasTailwind) {
    deps['clsx'] = '^2.1.1';
    deps['tailwind-merge'] = '^2.5.2';
  }
  if (ctx.hasAuth) {
    deps['jwt-decode'] = '^4.0.0';
  }
  if (ctx.hasCharts) {
    deps['recharts'] = '^2.12.7';
  }
  if (ctx.hasPayment) {
    deps['@stripe/stripe-js'] = '^4.4.0';
  }
  const devDeps: Record<string, string> = {
    '@types/react': '^18.3.5',
    '@types/react-dom': '^18.3.0',
    '@vitejs/plugin-react': '^4.3.1',
    typescript: '^5.5.3',
    vite: '^5.4.2',
  };
  if (ctx.hasTailwind) {
    devDeps['tailwindcss'] = '^3.4.10';
    devDeps['postcss'] = '^8.4.44';
    devDeps['autoprefixer'] = '^10.4.20';
  }
  const content = JSON.stringify({
    name,
    version: '0.1.0',
    private: true,
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'tsc -b && vite build',
      preview: 'vite preview',
      lint: 'tsc --noEmit',
    },
    dependencies: deps,
    devDependencies: devDeps,
  }, null, 2);
  return file('package.json', 'package.json', 'json', content, 'config');
}

function tsConfig(): GeneratedFile {
  const content = JSON.stringify({
    files: [],
    references: [{ path: './tsconfig.app.json' }, { path: './tsconfig.node.json' }],
  }, null, 2);
  return file('tsconfig.json', 'tsconfig.json', 'json', content, 'config');
}

function tsConfigApp(): GeneratedFile {
  const content = JSON.stringify({
    compilerOptions: {
      target: 'ES2020',
      useDefineForClassFields: true,
      lib: ['ES2020', 'DOM', 'DOM.Iterable'],
      module: 'ESNext',
      skipLibCheck: true,
      moduleResolution: 'bundler',
      allowImportingTsExtensions: true,
      isolatedModules: true,
      moduleDetection: 'force',
      noEmit: true,
      jsx: 'react-jsx',
      strict: true,
      noUnusedLocals: true,
      noUnusedParameters: true,
      noFallthroughCasesInSwitch: true,
    },
    include: ['src'],
  }, null, 2);
  return file('tsconfig.app.json', 'tsconfig.app.json', 'json', content, 'config');
}

function tsConfigNode(): GeneratedFile {
  const content = JSON.stringify({
    compilerOptions: {
      target: 'ES2022',
      lib: ['ES2023'],
      module: 'ESNext',
      skipLibCheck: true,
      moduleResolution: 'bundler',
      allowSyntheticDefaultImports: true,
      strict: true,
      noEmit: true,
    },
    include: ['vite.config.ts'],
  }, null, 2);
  return file('tsconfig.node.json', 'tsconfig.node.json', 'json', content, 'config');
}

function viteConfig(): GeneratedFile {
  const content = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
        },
      },
    },
  },
});`;
  return file('vite.config.ts', 'vite.config.ts', 'typescript', content, 'config');
}

function indexHtml(ctx: TemplateContext): GeneratedFile {
  const content = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${ctx.title}</title>
    <meta name="description" content="${ctx.description}" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;
  return file('index.html', 'index.html', 'html', content);
}

function gitIgnore(): GeneratedFile {
  const content = `node_modules
dist
dist-ssr
*.local
.env
.env.local
.DS_Store
coverage
*.tsbuildinfo`;
  return file('.gitignore', '.gitignore', 'plaintext', content, 'config');
}

function tailwindConfig(): GeneratedFile {
  const content = `/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};`;
  return file('tailwind.config.js', 'tailwind.config.js', 'javascript', content, 'config');
}

function postcssConfig(): GeneratedFile {
  const content = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};`;
  return file('postcss.config.js', 'postcss.config.js', 'javascript', content, 'config');
}

function envExample(ctx: TemplateContext): GeneratedFile {
  const lines = ['VITE_APP_TITLE=' + ctx.title];
  if (ctx.hasAuth) lines.push('VITE_API_URL=http://localhost:3001/api', 'VITE_JWT_SECRET=change_me_in_production');
  if (ctx.hasPayment) lines.push('VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxx');
  return file('.env.example', '.env.example', 'plaintext', lines.join('\n'), 'config');
}

// ── src/ files ──────────────────────────────────────────────────────────────

function indexCss(hasTailwind: boolean): GeneratedFile {
  const content = hasTailwind
    ? `@tailwind base;
@tailwind components;
@tailwind utilities;

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: Inter, system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}`
    : `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
}`;
  return file('index.css', 'src/index.css', 'css', content, 'stylesheet');
}

function mainTsx(): GeneratedFile {
  const content = `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);`;
  return file('main.tsx', 'src/main.tsx', 'typescriptreact', content, 'component');
}

function appTsx(ctx: TemplateContext): GeneratedFile {
  const pages = buildPageList(ctx);
  const hasMultiplePages = pages.length > 1;

  const imports = hasMultiplePages
    ? `import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';`
    : '';

  const routeImports = pages.map(p => `import { ${p.component} } from './pages/${p.component}';`).join('\n');

  const navItems = hasMultiplePages
    ? pages
        .filter(p => p.showInNav)
        .map(p => `        <NavLink to="${p.path}" className={({ isActive }) => isActive ? 'text-blue-600 font-semibold' : 'text-gray-600 hover:text-blue-600'}>`)
        .join('\n') + '\n'
    : '';

  const routes = hasMultiplePages
    ? pages.map(p => `          <Route path="${p.path}" element={<${p.component} />} />`).join('\n')
    : '';

  let content: string;
  if (hasMultiplePages) {
    content = `import { Suspense } from 'react';
${imports}
${routeImports}

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <span className="text-xl font-bold text-gray-900">${ctx.title}</span>
            <div className="flex items-center gap-6">
${navItems}            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto px-6 py-8">
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
${routes}
            </Routes>
          </Suspense>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;`;
  } else {
    const singlePage = pages[0];
    content = `import { ${singlePage.component} } from './pages/${singlePage.component}';

function App() {
  return <${singlePage.component} />;
}

export default App;`;
  }
  return file('App.tsx', 'src/App.tsx', 'typescriptreact', content, 'component');
}

// ── Page list builder ────────────────────────────────────────────────────────

interface PageInfo {
  component: string;
  path: string;
  showInNav: boolean;
}

function buildPageList(ctx: TemplateContext): PageInfo[] {
  const pages: PageInfo[] = [];
  const pt = ctx.projectType.toLowerCase();

  if (pt.includes('e-commerce') || pt.includes('shop') || pt.includes('store')) {
    pages.push(
      { component: 'HomePage', path: '/', showInNav: true },
      { component: 'ProductsPage', path: '/products', showInNav: true },
      { component: 'CartPage', path: '/cart', showInNav: true },
    );
    if (ctx.hasAuth) pages.push({ component: 'LoginPage', path: '/login', showInNav: false });
  } else if (pt.includes('dashboard') || pt.includes('analytics') || pt.includes('admin')) {
    pages.push(
      { component: 'DashboardPage', path: '/', showInNav: true },
      { component: 'AnalyticsPage', path: '/analytics', showInNav: true },
      { component: 'SettingsPage', path: '/settings', showInNav: true },
    );
    if (ctx.hasAuth) pages.push({ component: 'LoginPage', path: '/login', showInNav: false });
  } else if (pt.includes('blog') || pt.includes('cms') || pt.includes('article')) {
    pages.push(
      { component: 'HomePage', path: '/', showInNav: true },
      { component: 'BlogPage', path: '/blog', showInNav: true },
      { component: 'PostPage', path: '/post/:id', showInNav: false },
    );
  } else if (pt.includes('portfolio')) {
    pages.push(
      { component: 'HomePage', path: '/', showInNav: false },
    );
  } else if (pt.includes('social') || pt.includes('chat') || pt.includes('community')) {
    pages.push(
      { component: 'FeedPage', path: '/', showInNav: true },
      { component: 'ProfilePage', path: '/profile/:id', showInNav: false },
      { component: 'MessagesPage', path: '/messages', showInNav: true },
    );
    if (ctx.hasAuth) pages.push({ component: 'LoginPage', path: '/login', showInNav: false });
  } else if (pt.includes('saas') || pt.includes('subscription')) {
    pages.push(
      { component: 'LandingPage', path: '/', showInNav: true },
      { component: 'DashboardPage', path: '/dashboard', showInNav: true },
      { component: 'PricingPage', path: '/pricing', showInNav: true },
    );
    if (ctx.hasAuth) pages.push({ component: 'LoginPage', path: '/login', showInNav: false });
  } else if (pt.includes('task') || pt.includes('todo') || pt.includes('project management')) {
    pages.push(
      { component: 'BoardPage', path: '/', showInNav: true },
      { component: 'TaskPage', path: '/task/:id', showInNav: false },
    );
  } else {
    // Generic web app
    pages.push({ component: 'HomePage', path: '/', showInNav: false });
    if (ctx.hasAuth) {
      pages.push(
        { component: 'DashboardPage', path: '/dashboard', showInNav: true },
        { component: 'LoginPage', path: '/login', showInNav: false },
      );
    }
  }

  return pages;
}

// ── Page generators ──────────────────────────────────────────────────────────

function generatePage(pageName: string, ctx: TemplateContext): GeneratedFile {
  const lower = pageName.toLowerCase();

  if (lower.includes('home')) return generateHomePage(ctx);
  if (lower.includes('dashboard')) return generateDashboardPage(ctx);
  if (lower.includes('products') || lower.includes('product')) return generateProductsPage(ctx);
  if (lower.includes('cart')) return generateCartPage(ctx);
  if (lower.includes('login')) return generateLoginPage(ctx);
  if (lower.includes('analytics')) return generateAnalyticsPage(ctx);
  if (lower.includes('settings')) return generateSettingsPage(ctx);
  if (lower.includes('blog')) return generateBlogPage(ctx);
  if (lower.includes('post')) return generatePostPage(ctx);
  if (lower.includes('feed')) return generateFeedPage(ctx);
  if (lower.includes('profile')) return generateProfilePage(ctx);
  if (lower.includes('messages')) return generateMessagesPage(ctx);
  if (lower.includes('landing')) return generateLandingPage(ctx);
  if (lower.includes('pricing')) return generatePricingPage(ctx);
  if (lower.includes('board') || lower.includes('task')) return generateBoardPage(ctx);

  // Fallback generic page
  return file(`${pageName}.tsx`, `src/pages/${pageName}.tsx`, 'typescriptreact',
    `export function ${pageName}() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900">${pageName.replace('Page', '')}</h1>
      <p className="text-gray-500 mt-2">This page is ready for your content.</p>
    </div>
  );
}`, 'page');
}

function generateHomePage(ctx: TemplateContext): GeneratedFile {
  return file('HomePage.tsx', 'src/pages/HomePage.tsx', 'typescriptreact',
`import { useState } from 'react';

export function HomePage() {
  const [count, setCount] = useState(0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          ${ctx.title}
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          ${ctx.description}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => setCount(c => c + 1)}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg"
          >
            Get Started ({count})
          </button>
          <button className="px-8 py-3 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
            Learn More
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: 'Fast', desc: 'Blazing fast performance out of the box' },
            { title: 'Modern', desc: 'Built with the latest React 18 features' },
            { title: 'Responsive', desc: 'Looks great on all screen sizes' },
          ].map(card => (
            <div key={card.title} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{card.title}</h3>
              <p className="text-gray-500">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}`, 'page');
}

function generateDashboardPage(ctx: TemplateContext): GeneratedFile {
  return file('DashboardPage.tsx', 'src/pages/DashboardPage.tsx', 'typescriptreact',
`import { useState } from 'react';

interface StatCardProps {
  label: string;
  value: string;
  change: string;
  positive: boolean;
}

function StatCard({ label, value, change, positive }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      <p className={\`text-sm mt-1 \${positive ? 'text-green-600' : 'text-red-500'}\`}>
        {positive ? '↑' : '↓'} {change} from last month
      </p>
    </div>
  );
}

const STATS = [
  { label: 'Total Users', value: '12,847', change: '12%', positive: true },
  { label: 'Revenue', value: '$48,295', change: '8%', positive: true },
  { label: 'Active Sessions', value: '2,340', change: '3%', positive: false },
  { label: 'Conversion Rate', value: '3.6%', change: '0.4%', positive: true },
];

const RECENT = [
  { id: 1, name: 'Alice Johnson', action: 'Signed up', time: '2 min ago' },
  { id: 2, name: 'Bob Smith', action: 'Made purchase', time: '5 min ago' },
  { id: 3, name: 'Carol White', action: 'Updated profile', time: '12 min ago' },
  { id: 4, name: 'Dan Brown', action: 'Subscribed', time: '18 min ago' },
  { id: 5, name: 'Eve Davis', action: 'Requested refund', time: '25 min ago' },
];

export function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'reports'>('overview');

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm">Welcome back. Here is what is happening.</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
          Export Report
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {STATS.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      <div className="flex gap-2 border-b border-gray-200">
        {(['overview', 'users', 'reports'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={\`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors \${
              activeTab === tab
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }\`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Activity</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {RECENT.map(row => (
              <div key={row.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{row.name}</p>
                  <p className="text-xs text-gray-500">{row.action}</p>
                </div>
                <span className="text-xs text-gray-400">{row.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <p className="text-gray-500 text-sm">User management table would appear here.</p>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <p className="text-gray-500 text-sm">Reports and charts would appear here.</p>
        </div>
      )}
    </div>
  );
}`, 'page');
}

function generateProductsPage(_ctx: TemplateContext): GeneratedFile {
  return file('ProductsPage.tsx', 'src/pages/ProductsPage.tsx', 'typescriptreact',
`import { useState } from 'react';

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  rating: number;
  image: string;
}

const PRODUCTS: Product[] = [
  { id: 1, name: 'Wireless Headphones', price: 79.99, category: 'Electronics', rating: 4.5, image: '🎧' },
  { id: 2, name: 'Running Shoes', price: 129.99, category: 'Sports', rating: 4.8, image: '👟' },
  { id: 3, name: 'Coffee Maker', price: 49.99, category: 'Kitchen', rating: 4.2, image: '☕' },
  { id: 4, name: 'Yoga Mat', price: 34.99, category: 'Sports', rating: 4.6, image: '🧘' },
  { id: 5, name: 'Mechanical Keyboard', price: 149.99, category: 'Electronics', rating: 4.7, image: '⌨️' },
  { id: 6, name: 'Water Bottle', price: 24.99, category: 'Sports', rating: 4.3, image: '💧' },
];

const CATEGORIES = ['All', ...new Set(PRODUCTS.map(p => p.category))];

export function ProductsPage() {
  const [cart, setCart] = useState<number[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = PRODUCTS.filter(p => {
    const matchCat = activeCategory === 'All' || p.category === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const addToCart = (id: number) => setCart(prev => [...prev, id]);
  const isInCart = (id: number) => cart.includes(id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <span className="bg-blue-600 text-white text-sm px-3 py-1 rounded-full">
          Cart: {cart.length}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          placeholder="Search products..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={\`px-3 py-1.5 text-sm rounded-lg border transition-colors \${
                activeCategory === cat
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-gray-300 text-gray-600 hover:border-blue-400'
              }\`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(product => (
          <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
            <div className="h-40 bg-gray-50 flex items-center justify-center text-6xl">
              {product.image}
            </div>
            <div className="p-4">
              <span className="text-xs text-blue-600 font-medium bg-blue-50 px-2 py-0.5 rounded">
                {product.category}
              </span>
              <h3 className="font-semibold text-gray-900 mt-2">{product.name}</h3>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-yellow-400 text-sm">★</span>
                <span className="text-sm text-gray-500">{product.rating}</span>
              </div>
              <div className="flex items-center justify-between mt-3">
                <span className="text-xl font-bold text-gray-900">\${product.price}</span>
                <button
                  onClick={() => addToCart(product.id)}
                  disabled={isInCart(product.id)}
                  className={\`px-4 py-2 text-sm rounded-lg font-medium transition-colors \${
                    isInCart(product.id)
                      ? 'bg-green-100 text-green-700 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }\`}
                >
                  {isInCart(product.id) ? '✓ Added' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No products found.</p>
        </div>
      )}
    </div>
  );
}`, 'page');
}

function generateCartPage(_ctx: TemplateContext): GeneratedFile {
  return file('CartPage.tsx', 'src/pages/CartPage.tsx', 'typescriptreact',
`import { useState } from 'react';

interface CartItem {
  id: number;
  name: string;
  price: number;
  qty: number;
  image: string;
}

const INITIAL_CART: CartItem[] = [
  { id: 1, name: 'Wireless Headphones', price: 79.99, qty: 1, image: '🎧' },
  { id: 2, name: 'Mechanical Keyboard', price: 149.99, qty: 1, image: '⌨️' },
];

export function CartPage() {
  const [items, setItems] = useState<CartItem[]>(INITIAL_CART);

  const updateQty = (id: number, delta: number) =>
    setItems(prev =>
      prev.map(i => i.id === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i)
    );
  const remove = (id: number) => setItems(prev => prev.filter(i => i.id !== id));
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Shopping Cart ({items.length})</h1>

      {items.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-4xl mb-4">🛒</p>
          <p className="text-gray-500">Your cart is empty.</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl border border-gray-200 divide-y">
            {items.map(item => (
              <div key={item.id} className="flex items-center gap-4 p-4">
                <span className="text-3xl">{item.image}</span>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{item.name}</p>
                  <p className="text-blue-600 font-semibold">\${item.price}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQty(item.id, -1)} className="w-7 h-7 rounded border flex items-center justify-center hover:bg-gray-100">-</button>
                  <span className="w-6 text-center text-sm">{item.qty}</span>
                  <button onClick={() => updateQty(item.id, 1)} className="w-7 h-7 rounded border flex items-center justify-center hover:bg-gray-100">+</button>
                </div>
                <button onClick={() => remove(item.id)} className="text-red-400 hover:text-red-600 ml-2">✕</button>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>\${subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-gray-600"><span>Shipping</span><span>Free</span></div>
            <div className="flex justify-between text-lg font-bold text-gray-900 border-t pt-4"><span>Total</span><span>\${subtotal.toFixed(2)}</span></div>
            <button className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors">
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
}`, 'page');
}

function generateLoginPage(ctx: TemplateContext): GeneratedFile {
  return file('LoginPage.tsx', 'src/pages/LoginPage.tsx', 'typescriptreact',
`import { useState, type FormEvent } from 'react';

export function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    if (!form.email || !form.password) {
      setError('Please fill in all fields.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">${ctx.title}</h1>
        <p className="text-gray-500 text-sm mb-6">Sign in to your account</p>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              placeholder="you@example.com"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              placeholder="••••••••"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-blue-600 text-white rounded-lg font-semibold text-sm hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Don\\'t have an account?{' '}
          <a href="#" className="text-blue-600 hover:underline font-medium">Sign Up</a>
        </p>
      </div>
    </div>
  );
}`, 'page');
}

function generateAnalyticsPage(_ctx: TemplateContext): GeneratedFile {
  return file('AnalyticsPage.tsx', 'src/pages/AnalyticsPage.tsx', 'typescriptreact',
`const DATA = [
  { month: 'Jan', users: 1200, revenue: 8400 },
  { month: 'Feb', users: 1800, revenue: 12600 },
  { month: 'Mar', users: 2400, revenue: 16800 },
  { month: 'Apr', users: 2100, revenue: 14700 },
  { month: 'May', users: 3100, revenue: 21700 },
  { month: 'Jun', users: 3800, revenue: 26600 },
];

export function AnalyticsPage() {
  const maxRevenue = Math.max(...DATA.map(d => d.revenue));

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-6">Revenue Overview</h2>
        <div className="flex items-end gap-3 h-48">
          {DATA.map(d => (
            <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
              <span className="text-xs text-gray-500">\${(d.revenue / 1000).toFixed(1)}k</span>
              <div
                className="w-full bg-blue-500 rounded-t-md hover:bg-blue-600 transition-colors cursor-pointer"
                style={{ height: \`\${(d.revenue / maxRevenue) * 100}%\` }}
              />
              <span className="text-xs text-gray-500">{d.month}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Top Metrics</h2>
          <div className="space-y-4">
            {[
              { label: 'Page Views', value: '124,320', progress: 80 },
              { label: 'Bounce Rate', value: '42.3%', progress: 42 },
              { label: 'Avg. Session', value: '4m 32s', progress: 65 },
            ].map(m => (
              <div key={m.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{m.label}</span>
                  <span className="font-medium">{m.value}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: \`\${m.progress}%\` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">User Growth</h2>
          <div className="space-y-3">
            {DATA.map(d => (
              <div key={d.month} className="flex items-center gap-3">
                <span className="text-sm text-gray-500 w-8">{d.month}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: \`\${(d.users / 4000) * 100}%\` }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-700 w-12 text-right">{d.users}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}`, 'page');
}

function generateSettingsPage(_ctx: TemplateContext): GeneratedFile {
  return file('SettingsPage.tsx', 'src/pages/SettingsPage.tsx', 'typescriptreact',
`import { useState } from 'react';

export function SettingsPage() {
  const [settings, setSettings] = useState({
    name: 'John Doe',
    email: 'john@example.com',
    notifications: true,
    darkMode: false,
    language: 'en',
  });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      <div className="bg-white rounded-xl border border-gray-200 divide-y">
        <div className="p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                value={settings.name}
                onChange={e => setSettings(p => ({ ...p, name: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={settings.email}
                onChange={e => setSettings(p => ({ ...p, email: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 mb-2">Preferences</h2>
          {[
            { key: 'notifications' as const, label: 'Email Notifications' },
            { key: 'darkMode' as const, label: 'Dark Mode' },
          ].map(pref => (
            <div key={pref.key} className="flex items-center justify-between">
              <span className="text-sm text-gray-700">{pref.label}</span>
              <button
                onClick={() => setSettings(p => ({ ...p, [pref.key]: !p[pref.key] }))}
                className={\`w-11 h-6 rounded-full transition-colors \${settings[pref.key] ? 'bg-blue-600' : 'bg-gray-200'}\`}
              >
                <div className={\`w-5 h-5 bg-white rounded-full shadow transition-transform \${settings[pref.key] ? 'translate-x-5' : 'translate-x-0.5'}\`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={handleSave}
        className={\`px-6 py-2.5 rounded-lg font-medium text-sm transition-colors \${
          saved ? 'bg-green-600 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'
        }\`}
      >
        {saved ? '✓ Saved!' : 'Save Changes'}
      </button>
    </div>
  );
}`, 'page');
}

function generateBlogPage(_ctx: TemplateContext): GeneratedFile {
  return file('BlogPage.tsx', 'src/pages/BlogPage.tsx', 'typescriptreact',
`import { useState } from 'react';

const POSTS = [
  { id: 1, title: 'Getting Started with React', excerpt: 'Learn the basics of React and how to build your first component.', author: 'Alice', date: 'Jul 20, 2025', category: 'React', readTime: '5 min' },
  { id: 2, title: 'TypeScript Best Practices', excerpt: 'Discover the best practices for writing clean TypeScript code.', author: 'Bob', date: 'Jul 18, 2025', category: 'TypeScript', readTime: '8 min' },
  { id: 3, title: 'Tailwind CSS Tips', excerpt: 'Boost your productivity with these Tailwind CSS tips and tricks.', author: 'Carol', date: 'Jul 15, 2025', category: 'CSS', readTime: '4 min' },
];

export function BlogPage() {
  const [search, setSearch] = useState('');
  const filtered = POSTS.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Blog</h1>
        <input
          type="text"
          placeholder="Search posts..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
        />
      </div>
      <div className="space-y-6">
        {filtered.map(post => (
          <article key={post.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-medium bg-blue-50 text-blue-600 px-2 py-0.5 rounded">{post.category}</span>
              <span className="text-xs text-gray-400">{post.readTime} read</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2 hover:text-blue-600 cursor-pointer">{post.title}</h2>
            <p className="text-gray-600 text-sm leading-relaxed mb-4">{post.excerpt}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                  {post.author[0]}
                </div>
                <span className="text-sm text-gray-600">{post.author}</span>
              </div>
              <span className="text-xs text-gray-400">{post.date}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}`, 'page');
}

function generatePostPage(_ctx: TemplateContext): GeneratedFile {
  return file('PostPage.tsx', 'src/pages/PostPage.tsx', 'typescriptreact',
`import { useParams } from 'react-router-dom';

export function PostPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="space-y-4">
        <span className="text-xs font-medium bg-blue-50 text-blue-600 px-2 py-0.5 rounded">React</span>
        <h1 className="text-4xl font-bold text-gray-900 leading-tight">
          Getting Started with React
        </h1>
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <span>By Alice Johnson</span>
          <span>·</span>
          <span>Jul 20, 2025</span>
          <span>·</span>
          <span>5 min read</span>
        </div>
      </div>

      <div className="prose max-w-none text-gray-700 space-y-4">
        <p>Post ID: {id}</p>
        <p>
          React is a powerful JavaScript library for building user interfaces.
          It lets you compose complex UIs from small and isolated pieces of code called components.
        </p>
        <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Why React?</h2>
        <p>
          React makes it painless to create interactive UIs. Design simple views for each state in your
          application, and React will efficiently update and render just the right components when your data changes.
        </p>
      </div>
    </div>
  );
}`, 'page');
}

function generateFeedPage(_ctx: TemplateContext): GeneratedFile {
  return file('FeedPage.tsx', 'src/pages/FeedPage.tsx', 'typescriptreact',
`import { useState } from 'react';

interface Post {
  id: number;
  user: string;
  content: string;
  likes: number;
  comments: number;
  time: string;
  liked: boolean;
}

const INITIAL_POSTS: Post[] = [
  { id: 1, user: 'Alice', content: 'Just launched my new project! Check it out 🚀', likes: 24, comments: 5, time: '2m ago', liked: false },
  { id: 2, user: 'Bob', content: 'Great article on TypeScript generics. Highly recommend.', likes: 18, comments: 3, time: '15m ago', liked: false },
  { id: 3, user: 'Carol', content: 'Beautiful day for coding ☀️', likes: 42, comments: 8, time: '1h ago', liked: true },
];

export function FeedPage() {
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [newPost, setNewPost] = useState('');

  const toggleLike = (id: number) =>
    setPosts(prev => prev.map(p =>
      p.id === id ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p
    ));

  const addPost = () => {
    if (!newPost.trim()) return;
    setPosts(prev => [{
      id: Date.now(),
      user: 'You',
      content: newPost,
      likes: 0,
      comments: 0,
      time: 'just now',
      liked: false,
    }, ...prev]);
    setNewPost('');
  };

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <textarea
          value={newPost}
          onChange={e => setNewPost(e.target.value)}
          placeholder="What's on your mind?"
          rows={3}
          className="w-full text-sm resize-none focus:outline-none text-gray-700"
        />
        <div className="flex justify-end mt-2">
          <button
            onClick={addPost}
            className="px-4 py-1.5 bg-blue-600 text-white text-sm rounded-lg font-medium hover:bg-blue-700"
          >
            Post
          </button>
        </div>
      </div>

      {posts.map(post => (
        <div key={post.id} className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white text-sm font-bold">
              {post.user[0]}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">{post.user}</p>
              <p className="text-xs text-gray-400">{post.time}</p>
            </div>
          </div>
          <p className="text-gray-700 text-sm leading-relaxed">{post.content}</p>
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100">
            <button
              onClick={() => toggleLike(post.id)}
              className={\`flex items-center gap-1 text-sm transition-colors \${post.liked ? 'text-blue-600' : 'text-gray-400 hover:text-blue-600'}\`}
            >
              {post.liked ? '❤️' : '🤍'} {post.likes}
            </button>
            <button className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600">
              💬 {post.comments}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}`, 'page');
}

function generateProfilePage(_ctx: TemplateContext): GeneratedFile {
  return file('ProfilePage.tsx', 'src/pages/ProfilePage.tsx', 'typescriptreact',
`import { useParams } from 'react-router-dom';

export function ProfilePage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
            {id ? id[0].toUpperCase() : 'U'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">User {id}</h2>
            <p className="text-sm text-gray-500">Member since 2024</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-100 text-center">
          <div><p className="text-2xl font-bold text-gray-900">42</p><p className="text-xs text-gray-500">Posts</p></div>
          <div><p className="text-2xl font-bold text-gray-900">1.2k</p><p className="text-xs text-gray-500">Followers</p></div>
          <div><p className="text-2xl font-bold text-gray-900">345</p><p className="text-xs text-gray-500">Following</p></div>
        </div>
      </div>
    </div>
  );
}`, 'page');
}

function generateMessagesPage(_ctx: TemplateContext): GeneratedFile {
  return file('MessagesPage.tsx', 'src/pages/MessagesPage.tsx', 'typescriptreact',
`import { useState } from 'react';

const CONTACTS = [
  { id: 1, name: 'Alice', last: 'Hey, how are you?', time: '2m', unread: 2 },
  { id: 2, name: 'Bob', last: 'Thanks for sharing!', time: '1h', unread: 0 },
  { id: 3, name: 'Carol', last: 'See you tomorrow', time: '3h', unread: 1 },
];

export function MessagesPage() {
  const [active, setActive] = useState(CONTACTS[0]);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { from: 'Alice', text: 'Hey, how are you?', time: '2:30 PM' },
    { from: 'me', text: 'I am doing great! How about you?', time: '2:31 PM' },
  ]);

  const send = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { from: 'me', text: input, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    setInput('');
  };

  return (
    <div className="flex h-[calc(100vh-12rem)] bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="w-64 border-r border-gray-100 flex flex-col">
        <div className="p-4 border-b border-gray-100 font-semibold text-gray-900">Messages</div>
        <div className="flex-1 overflow-y-auto">
          {CONTACTS.map(c => (
            <button
              key={c.id}
              onClick={() => setActive(c)}
              className={\`w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors \${active.id === c.id ? 'bg-blue-50' : ''}\`}
            >
              <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">{c.name[0]}</div>
              <div className="flex-1 min-w-0 text-left">
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-gray-900">{c.name}</p>
                  <span className="text-xs text-gray-400">{c.time}</span>
                </div>
                <p className="text-xs text-gray-500 truncate">{c.last}</p>
              </div>
              {c.unread > 0 && <span className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center">{c.unread}</span>}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-gray-100 font-semibold text-gray-900">{active.name}</div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((m, i) => (
            <div key={i} className={\`flex \${m.from === 'me' ? 'justify-end' : 'justify-start'}\`}>
              <div className={\`max-w-xs px-4 py-2 rounded-2xl text-sm \${m.from === 'me' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-gray-100 text-gray-900 rounded-bl-sm'}\`}>
                <p>{m.text}</p>
                <p className={\`text-xs mt-0.5 \${m.from === 'me' ? 'text-blue-200' : 'text-gray-400'}\`}>{m.time}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="p-4 border-t border-gray-100 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Type a message..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button onClick={send} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">Send</button>
        </div>
      </div>
    </div>
  );
}`, 'page');
}

function generateLandingPage(ctx: TemplateContext): GeneratedFile {
  return file('LandingPage.tsx', 'src/pages/LandingPage.tsx', 'typescriptreact',
`export function LandingPage() {
  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-24 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-6">${ctx.title}</h1>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">${ctx.description}</p>
          <div className="flex gap-4 justify-center">
            <button className="px-8 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
              Start Free Trial
            </button>
            <button className="px-8 py-3 border-2 border-white text-white rounded-lg font-semibold hover:bg-white/10 transition-colors">
              Learn More
            </button>
          </div>
        </div>
      </section>
      <section className="py-20 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Why Choose Us?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: '⚡', title: 'Lightning Fast', desc: 'Built for speed and performance from day one.' },
              { icon: '🔒', title: 'Secure', desc: 'Enterprise-grade security to protect your data.' },
              { icon: '📈', title: 'Scalable', desc: 'Grows with your business, no limits.' },
            ].map(f => (
              <div key={f.title} className="text-center p-6 rounded-xl border border-gray-100 hover:shadow-md transition-shadow">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}`, 'page');
}

function generatePricingPage(_ctx: TemplateContext): GeneratedFile {
  return file('PricingPage.tsx', 'src/pages/PricingPage.tsx', 'typescriptreact',
`import { useState } from 'react';

const PLANS = [
  { name: 'Starter', price: { monthly: 9, yearly: 90 }, features: ['5 projects', '10 GB storage', 'Basic support'], popular: false },
  { name: 'Pro', price: { monthly: 29, yearly: 290 }, features: ['Unlimited projects', '100 GB storage', 'Priority support', 'Analytics'], popular: true },
  { name: 'Enterprise', price: { monthly: 99, yearly: 990 }, features: ['Everything in Pro', '1 TB storage', '24/7 support', 'Custom integrations', 'SLA'], popular: false },
];

export function PricingPage() {
  const [yearly, setYearly] = useState(false);

  return (
    <div className="py-12 space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">Simple, Transparent Pricing</h1>
        <div className="flex items-center justify-center gap-3">
          <span className={\`text-sm \${!yearly ? 'font-semibold text-gray-900' : 'text-gray-500'}\`}>Monthly</span>
          <button onClick={() => setYearly(p => !p)} className={\`w-12 h-6 rounded-full transition-colors \${yearly ? 'bg-blue-600' : 'bg-gray-300'}\`}>
            <div className={\`w-5 h-5 bg-white rounded-full shadow transition-transform \${yearly ? 'translate-x-6' : 'translate-x-0.5'}\`} />
          </button>
          <span className={\`text-sm \${yearly ? 'font-semibold text-gray-900' : 'text-gray-500'}\`}>Yearly <span className="text-green-600 text-xs font-medium">Save 20%</span></span>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto px-6">
        {PLANS.map(plan => (
          <div key={plan.name} className={\`rounded-2xl border-2 p-6 \${plan.popular ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white'}\`}>
            {plan.popular && <span className="text-xs font-semibold bg-blue-600 text-white px-2 py-0.5 rounded-full">Most Popular</span>}
            <h3 className="text-xl font-bold text-gray-900 mt-2">{plan.name}</h3>
            <p className="text-4xl font-bold text-gray-900 my-4">\${yearly ? plan.price.yearly : plan.price.monthly}<span className="text-base font-normal text-gray-500">/{yearly ? 'yr' : 'mo'}</span></p>
            <ul className="space-y-2 mb-6">
              {plan.features.map(f => <li key={f} className="flex items-center gap-2 text-sm text-gray-600"><span className="text-green-500">✓</span>{f}</li>)}
            </ul>
            <button className={\`w-full py-2.5 rounded-lg font-semibold text-sm transition-colors \${plan.popular ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border-2 border-gray-300 text-gray-700 hover:border-blue-600 hover:text-blue-600'}\`}>
              Get Started
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}`, 'page');
}

function generateBoardPage(_ctx: TemplateContext): GeneratedFile {
  return file('BoardPage.tsx', 'src/pages/BoardPage.tsx', 'typescriptreact',
`import { useState } from 'react';

interface Task {
  id: number;
  title: string;
  priority: 'low' | 'medium' | 'high';
  assignee: string;
}

type Column = 'todo' | 'in-progress' | 'done';

const INITIAL: Record<Column, Task[]> = {
  todo: [
    { id: 1, title: 'Design homepage', priority: 'high', assignee: 'Alice' },
    { id: 2, title: 'Set up database', priority: 'medium', assignee: 'Bob' },
  ],
  'in-progress': [
    { id: 3, title: 'Build auth system', priority: 'high', assignee: 'Carol' },
  ],
  done: [
    { id: 4, title: 'Project setup', priority: 'low', assignee: 'Dan' },
  ],
};

const COLS: { key: Column; label: string; color: string }[] = [
  { key: 'todo', label: 'To Do', color: 'bg-gray-100' },
  { key: 'in-progress', label: 'In Progress', color: 'bg-blue-50' },
  { key: 'done', label: 'Done', color: 'bg-green-50' },
];

const PRIORITY_COLOR: Record<string, string> = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-green-100 text-green-700',
};

export function BoardPage() {
  const [board, setBoard] = useState(INITIAL);
  const [dragging, setDragging] = useState<{ id: number; from: Column } | null>(null);

  const drop = (to: Column) => {
    if (!dragging) return;
    const { id, from } = dragging;
    if (from === to) { setDragging(null); return; }
    const task = board[from].find(t => t.id === id);
    if (!task) return;
    setBoard(prev => ({
      ...prev,
      [from]: prev[from].filter(t => t.id !== id),
      [to]: [...prev[to], task],
    }));
    setDragging(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Project Board</h1>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">+ Add Task</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {COLS.map(col => (
          <div
            key={col.key}
            onDragOver={e => e.preventDefault()}
            onDrop={() => drop(col.key)}
            className={\`\${col.color} rounded-xl p-4 min-h-64\`}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-700 text-sm">{col.label}</h2>
              <span className="text-xs bg-white border border-gray-200 px-2 py-0.5 rounded-full text-gray-500">{board[col.key].length}</span>
            </div>
            <div className="space-y-3">
              {board[col.key].map(task => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={() => setDragging({ id: task.id, from: col.key })}
                  className="bg-white rounded-lg border border-gray-200 p-3 cursor-grab active:cursor-grabbing hover:shadow-sm transition-shadow"
                >
                  <p className="text-sm font-medium text-gray-900 mb-2">{task.title}</p>
                  <div className="flex items-center justify-between">
                    <span className={\`text-xs px-1.5 py-0.5 rounded font-medium \${PRIORITY_COLOR[task.priority]}\`}>{task.priority}</span>
                    <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs">{task.assignee[0]}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}`, 'page');
}

// ── Shared UI components ─────────────────────────────────────────────────────

function generateHooksFile(ctx: TemplateContext): GeneratedFile {
  const content = `import { useState, useEffect, useCallback } from 'react';

// Generic fetch hook
export function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(url);
      if (!res.ok) throw new Error(\`HTTP error \${res.status}\`);
      const json = await res.json() as T;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => { void fetchData(); }, [fetchData]);
  return { data, loading, error, refetch: fetchData };
}

// Local storage hook
export function useLocalStorage<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? (JSON.parse(stored) as T) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const set = useCallback((newValue: T) => {
    setValue(newValue);
    localStorage.setItem(key, JSON.stringify(newValue));
  }, [key]);

  return [value, set] as const;
}

// Dark mode hook
export function useDarkMode() {
  const [dark, setDark] = useLocalStorage('dark-mode', false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return { dark, toggle: () => setDark(!dark) };
}

// Debounce hook
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}`;
  return file('hooks.ts', 'src/hooks/hooks.ts', 'typescript', content);
}

function generateTypesFile(ctx: TemplateContext): GeneratedFile {
  const entity = ctx.entityName || 'Item';
  const content = `// Generated TypeScript types for ${ctx.title}

export interface ${entity} {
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

${ctx.hasAuth ? `export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  token: string;
}

export interface LoginForm {
  email: string;
  password: string;
}` : ''}`;
  return file('types.ts', 'src/types.ts', 'typescript', content);
}

function generateApiService(ctx: TemplateContext): GeneratedFile {
  const entity = (ctx.entityName || 'item').toLowerCase();
  const content = `import axios from 'axios';
import type { ApiResponse, PaginatedResponse } from './types';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach token if present
http.interceptors.request.use(config => {
  const token = localStorage.getItem('auth_token');
  if (token) config.headers.Authorization = \`Bearer \${token}\`;
  return config;
});

export const api = {
  getAll: <T>(path: string) => http.get<ApiResponse<T[]>>(path).then(r => r.data),
  getOne: <T>(path: string, id: string) => http.get<ApiResponse<T>>(\`\${path}/\${id}\`).then(r => r.data),
  create: <T, D>(path: string, data: D) => http.post<ApiResponse<T>>(path, data).then(r => r.data),
  update: <T, D>(path: string, id: string, data: D) => http.put<ApiResponse<T>>(\`\${path}/\${id}\`, data).then(r => r.data),
  remove: (path: string, id: string) => http.delete(\`\${path}/\${id}\`).then(r => r.data),
};

export const ${entity}Api = {
  getAll: (params?: Record<string, string>) => http.get<PaginatedResponse<Record<string, unknown>>>('/${entity}s', { params }).then(r => r.data),
  getById: (id: string) => http.get<ApiResponse<Record<string, unknown>>>(\`/${entity}s/\${id}\`).then(r => r.data),
  create: (data: Record<string, unknown>) => http.post<ApiResponse<Record<string, unknown>>>('/${entity}s', data).then(r => r.data),
  update: (id: string, data: Record<string, unknown>) => http.put<ApiResponse<Record<string, unknown>>>(\`/${entity}s/\${id}\`, data).then(r => r.data),
  delete: (id: string) => http.delete(\`/${entity}s/\${id}\`).then(r => r.data),
};`;
  return file('api.ts', 'src/services/api.ts', 'typescript', content);
}

function generateReadmeFile(ctx: TemplateContext, stack: string[]): GeneratedFile {
  const content = `# ${ctx.title}

> ${ctx.description}

## Tech Stack
${stack.map(s => `- ${s}`).join('\n')}

## Getting Started

\`\`\`bash
npm install
npm run dev
\`\`\`

Open [http://localhost:5173](http://localhost:5173).

## Available Scripts

| Command | Description |
|---------|-------------|
| \`npm run dev\` | Start development server |
| \`npm run build\` | Build for production |
| \`npm run preview\` | Preview production build |
| \`npm run lint\` | Type-check with tsc |

## Project Structure

\`\`\`
src/
├── pages/         # Route-level page components
├── hooks/         # Custom React hooks
├── services/      # API service layer
├── types.ts       # TypeScript interfaces
├── App.tsx        # Root component with routing
└── main.tsx       # Entry point
\`\`\`

## License
MIT`;
  return file('README.md', 'README.md', 'markdown', content, 'documentation');
}

// ── Main assembler ─────────────────────────────────────────────────────────

export function buildProjectFiles(ctx: TemplateContext, stack: string[]): GeneratedFile[] {
  const files: GeneratedFile[] = [];
  const pages = buildPageList(ctx);

  // Config files
  files.push(packageJson(ctx));
  files.push(tsConfig());
  files.push(tsConfigApp());
  files.push(tsConfigNode());
  files.push(viteConfig());
  files.push(indexHtml(ctx));
  files.push(gitIgnore());
  if (ctx.hasTailwind) {
    files.push(tailwindConfig());
    files.push(postcssConfig());
  }
  files.push(envExample(ctx));

  // Source
  files.push(indexCss(ctx.hasTailwind));
  files.push(mainTsx());
  files.push(appTsx(ctx));

  // Pages
  for (const pageInfo of pages) {
    files.push(generatePage(pageInfo.component, ctx));
  }

  // Shared utilities
  files.push(generateHooksFile(ctx));
  files.push(generateTypesFile(ctx));
  files.push(generateApiService(ctx));
  files.push(generateReadmeFile(ctx, stack));

  return files;
}
