// Project Specification Types
export interface ProjectSpec {
  name: string;
  description: string;
  type: ProjectType;
  frontend: FrontendConfig;
  backend: BackendConfig | null;
  database: DatabaseConfig | null;
  auth: AuthConfig | null;
  apis: APIConfig[];
  deployment: DeploymentConfig;
  features: string[];
  pages: PageSpec[];
  components: ComponentSpec[];
  complexity: 'simple' | 'medium' | 'complex';
  estimatedTime: string;
}

export type ProjectType = 
  | 'web-app'
  | 'landing-page'
  | 'e-commerce'
  | 'saas'
  | 'blog'
  | 'dashboard'
  | 'api'
  | 'mobile-web'
  | 'admin-panel';

export interface FrontendConfig {
  framework: 'react' | 'vue' | 'nextjs' | 'svelte' | 'vanilla';
  language: 'typescript' | 'javascript';
  styling: 'tailwind' | 'css-modules' | 'styled-components' | 'sass';
  uiLibrary: UIFramework | null;
  stateManagement: StateManagement;
  routing: boolean;
  packages: string[];
}

export type UIFramework = 
  | 'shadcn-ui'
  | 'mantine'
  | 'chakra-ui'
  | 'antd'
  | 'radix-ui'
  | 'headless-ui'
  | 'blueprint'
  | 'material'
  | null;

export type StateManagement = 
  | 'none'
  | 'zustand'
  | 'redux'
  | 'mobx'
  | 'jotai'
  | 'recoil'
  | 'context';

export interface BackendConfig {
  framework: 'express' | 'fastify' | 'nestjs' | 'koa' | 'hono' | 'nodejs';
  language: 'typescript' | 'javascript';
  packages: string[];
}

export interface DatabaseConfig {
  type: 'postgresql' | 'mongodb' | 'mysql' | 'sqlite' | 'redis' | 'none';
  orm: 'prisma' | 'mongoose' | 'sequelize' | 'drizzle' | 'typeorm' | null;
  packages: string[];
}

export interface AuthConfig {
  type: 'jwt' | 'session' | 'oauth' | 'firebase' | 'supabase' | 'none';
  providers: AuthProvider[];
  packages: string[];
}

export type AuthProvider = 
  | 'google'
  | 'github'
  | 'facebook'
  | 'twitter'
  | 'discord'
  | 'email';

export interface APIConfig {
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  description: string;
  auth: boolean;
}

export interface DeploymentConfig {
  platform: 'vercel' | 'netlify' | 'cloudflare' | 'railway' | 'render' | 'docker';
  ci: 'github-actions' | 'gitlab-ci' | 'none';
  environment: 'development' | 'production' | 'staging';
}

export interface PageSpec {
  id: string;
  name: string;
  route: string;
  component: string;
  layout: string | null;
  auth: 'public' | 'private' | 'optional';
  features: string[];
}

export interface ComponentSpec {
  id: string;
  name: string;
  type: 'ui' | 'layout' | 'feature' | 'page';
  props: PropSpec[];
  dependencies: string[];
}

export interface PropSpec {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description: string;
}

// Detection helpers
export interface DetectedTech {
  frontend: FrontendConfig | null;
  backend: BackendConfig | null;
  database: DatabaseConfig | null;
  auth: AuthConfig | null;
  projectType: ProjectType;
  features: string[];
  pages: string[];
  complexity: 'simple' | 'medium' | 'complex';
}

export const PROJECT_TYPES: { value: ProjectType; label: string; description: string; icon: string }[] = [
  { value: 'web-app', label: 'Full Web App', description: 'Complete application with multiple pages', icon: '🖥️' },
  { value: 'landing-page', label: 'Landing Page', description: 'Single page marketing site', icon: '📄' },
  { value: 'e-commerce', label: 'E-Commerce', description: 'Online store with products', icon: '🛒' },
  { value: 'saas', label: 'SaaS Platform', description: 'Subscription-based software', icon: '☁️' },
  { value: 'blog', label: 'Blog / CMS', description: 'Content management system', icon: '📝' },
  { value: 'dashboard', label: 'Admin Dashboard', description: 'Data and analytics dashboard', icon: '📊' },
  { value: 'api', label: 'REST API', description: 'Backend API only', icon: '🔌' },
  { value: 'mobile-web', label: 'Mobile Web App', description: 'Mobile-first application', icon: '📱' },
  { value: 'admin-panel', label: 'Admin Panel', description: 'Management interface', icon: '⚙️' },
];

export const FRONTEND_FRAMEWORKS: { value: FrontendConfig['framework']; label: string; icon: string }[] = [
  { value: 'react', label: 'React', icon: '⚛️' },
  { value: 'nextjs', label: 'Next.js', icon: '▲' },
  { value: 'vue', label: 'Vue.js', icon: '💚' },
  { value: 'svelte', label: 'Svelte', icon: '🔥' },
  { value: 'vanilla', label: 'Vanilla JS', icon: '🟨' },
];

export const STYLING_OPTIONS: { value: FrontendConfig['styling']; label: string; icon: string }[] = [
  { value: 'tailwind', label: 'Tailwind CSS', icon: '🌊' },
  { value: 'css-modules', label: 'CSS Modules', icon: '📦' },
  { value: 'styled-components', label: 'Styled Components', icon: '💅' },
  { value: 'sass', label: 'SASS/SCSS', icon: '🦊' },
];

export const UI_LIBRARIES: { value: UIFramework; label: string; icon: string }[] = [
  { value: 'shadcn-ui', label: 'shadcn/ui', icon: '🎨' },
  { value: 'mantine', label: 'Mantine', icon: '💎' },
  { value: 'chakra-ui', label: 'Chakra UI', icon: '🧘' },
  { value: 'antd', label: 'Ant Design', icon: '🐜' },
  { value: 'radix-ui', label: 'Radix UI', icon: '🔘' },
  { value: 'headless-ui', label: 'Headless UI', icon: '🎯' },
  { value: 'blueprint', label: 'Blueprint JS', icon: '🗺️' },
  { value: 'material', label: 'Material UI', icon: '🎭' },
  { value: null, label: 'None (Custom)', icon: '✋' },
];

export const BACKEND_FRAMEWORKS: { value: BackendConfig['framework']; label: string; icon: string }[] = [
  { value: 'express', label: 'Express.js', icon: '🚀' },
  { value: 'fastify', label: 'Fastify', icon: '⚡' },
  { value: 'nestjs', label: 'NestJS', icon: '🥚' },
  { value: 'koa', label: 'Koa', icon: '🍊' },
  { value: 'hono', label: 'Hono', icon: '🔥' },
  { value: 'nodejs', label: 'Plain Node.js', icon: '🟢' },
];

export const DATABASE_TYPES: { value: DatabaseConfig['type']; label: string; icon: string }[] = [
  { value: 'postgresql', label: 'PostgreSQL', icon: '🐘' },
  { value: 'mongodb', label: 'MongoDB', icon: '🍃' },
  { value: 'mysql', label: 'MySQL', icon: '🐬' },
  { value: 'sqlite', label: 'SQLite', icon: '🪶' },
  { value: 'redis', label: 'Redis', icon: '🔴' },
  { value: 'none', label: 'No Database', icon: '❌' },
];

export const AUTH_TYPES: { value: AuthConfig['type']; label: string; icon: string }[] = [
  { value: 'jwt', label: 'JWT Tokens', icon: '🔐' },
  { value: 'session', label: 'Session-based', icon: '🍪' },
  { value: 'oauth', label: 'OAuth 2.0', icon: '🔓' },
  { value: 'firebase', label: 'Firebase Auth', icon: '🔥' },
  { value: 'supabase', label: 'Supabase Auth', icon: '🟢' },
  { value: 'none', label: 'No Auth', icon: '🔓' },
];

export const DEPLOYMENT_PLATFORMS: { value: DeploymentConfig['platform']; label: string; icon: string }[] = [
  { value: 'vercel', label: 'Vercel', icon: '▲' },
  { value: 'netlify', label: 'Netlify', icon: '🏗️' },
  { value: 'cloudflare', label: 'Cloudflare', icon: '☁️' },
  { value: 'railway', label: 'Railway', icon: '🚂' },
  { value: 'render', label: 'Render', icon: '🎨' },
  { value: 'docker', label: 'Docker', icon: '🐳' },
];

export const STATE_MANAGEMENT_OPTIONS: { value: StateManagement; label: string; icon: string }[] = [
  { value: 'none', label: 'None', icon: '✋' },
  { value: 'zustand', label: 'Zustand', icon: '🗃️' },
  { value: 'redux', label: 'Redux Toolkit', icon: '🔄' },
  { value: 'jotai', label: 'Jotai', icon: '💫' },
  { value: 'recoil', label: 'Recoil', icon: '⚛️' },
  { value: 'mobx', label: 'MobX', icon: '📊' },
  { value: 'context', label: 'React Context', icon: '🔗' },
];