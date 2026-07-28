export const APP_NAME = 'AI Code Generator';
export const APP_VERSION = '1.0.0';
export const APP_DESCRIPTION = 'Generate production-ready applications with AI';

export const API_BASE_URL = 'http://localhost:3001';

export const ROUTES = {
  // Auth
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  ADMIN_LOGIN: '/admin/login',

  // Dashboard
  DASHBOARD: '/dashboard',
  HOME: '/dashboard',
  GENERATOR: '/dashboard/generator',
  PROJECTS: '/dashboard/projects',
  PROJECT_DETAIL: '/dashboard/projects/:id',
  TEMPLATES: '/dashboard/templates',
  PROMPT_LIBRARY: '/dashboard/prompt-library',
  SAVED_CODE: '/dashboard/saved-code',
  HISTORY: '/dashboard/history',
  DOCUMENTATION: '/dashboard/documentation',
  PROFILE: '/dashboard/profile',
  SETTINGS: '/dashboard/settings',
  NOTIFICATIONS: '/dashboard/notifications',

  // Admin
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_USERS: '/admin/users',
  ADMIN_PROJECTS: '/admin/projects',
  ADMIN_HISTORY: '/admin/history',
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_ANALYTICS: '/admin/analytics',

  // Errors
  NOT_FOUND: '/404',
  SERVER_ERROR: '/500',
} as const;

export const TECH_STACKS = [
  'React',
  'TypeScript',
  'JavaScript',
  'Node.js',
  'Express.js',
  'MongoDB',
  'PostgreSQL',
  'MySQL',
  'Tailwind CSS',
  'Python',
  'Django',
  'FastAPI',
  'Vue.js',
  'Next.js',
  'HTML',
  'CSS',
  'REST API',
  'GraphQL',
  'Docker',
  'JWT Auth',
] as const;

export const TEMPLATE_CATEGORIES = [
  'E-Commerce',
  'Dashboard',
  'Landing Page',
  'Blog',
  'SaaS',
  'Portfolio',
  'API',
  'Mobile App',
  'Authentication',
  'Social Media',
] as const;

export const USER_ROLES = ['user', 'admin', 'moderator'] as const;

export const FILE_LANGUAGES = {
  tsx: 'typescriptreact',
  ts: 'typescript',
  jsx: 'javascriptreact',
  js: 'javascript',
  py: 'python',
  html: 'html',
  css: 'css',
  json: 'json',
  md: 'markdown',
  yml: 'yaml',
  yaml: 'yaml',
  sh: 'shell',
  sql: 'sql',
  env: 'plaintext',
} as const;

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
export const MAX_PROMPT_LENGTH = 2000;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PROJECTS_PER_USER = 50;

export const SIDEBAR_ITEMS = [
  {
    id: 'home',
    label: 'Home',
    icon: 'Home',
    path: '/dashboard',
    exact: true,
  },
  {
    id: 'generator',
    label: 'AI Generator',
    icon: 'Sparkles',
    path: '/dashboard/generator',
    badge: 'New',
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: 'FolderOpen',
    path: '/dashboard/projects',
  },
  {
    id: 'templates',
    label: 'Templates',
    icon: 'LayoutTemplate',
    path: '/dashboard/templates',
  },
  {
    id: 'prompt-library',
    label: 'Prompt Library',
    icon: 'BookOpen',
    path: '/dashboard/prompt-library',
  },
  {
    id: 'saved-code',
    label: 'Saved Code',
    icon: 'Bookmark',
    path: '/dashboard/saved-code',
  },
  {
    id: 'history',
    label: 'History',
    icon: 'History',
    path: '/dashboard/history',
  },
  {
    id: 'documentation',
    label: 'Documentation',
    icon: 'FileText',
    path: '/dashboard/documentation',
  },
] as const;

export const ADMIN_SIDEBAR_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'LayoutDashboard',
    path: '/admin/dashboard',
  },
  {
    id: 'users',
    label: 'Users',
    icon: 'Users',
    path: '/admin/users',
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: 'FolderOpen',
    path: '/admin/projects',
  },
  {
    id: 'history',
    label: 'AI History',
    icon: 'History',
    path: '/admin/history',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: 'BarChart3',
    path: '/admin/analytics',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'Settings',
    path: '/admin/settings',
  },
  {
    id: 'profile',
    label: 'My Profile',
    icon: 'UserCircle',
    path: '/admin/profile',
  },
] as const;

export const NOTIFICATION_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error',
  SYSTEM: 'system',
} as const;

export const PROMPT_EXAMPLES = [
  'Build a full-stack e-commerce website with React, Node.js, and MongoDB',
  'Create a REST API for a social media platform with JWT authentication',
  'Generate a dashboard with analytics charts using React and Tailwind CSS',
  'Build a blog platform with Next.js, TypeScript, and PostgreSQL',
  'Create a real-time chat application with WebSocket and Express.js',
  'Generate a portfolio website with React and Framer Motion animations',
  'Build a task management app with drag-and-drop functionality',
  'Create a REST API with Express.js, MongoDB, and Swagger documentation',
  'Generate a SaaS boilerplate with authentication and subscription management',
  'Build a food delivery app with React Native and Firebase',
] as const;

export const CODE_THEMES = [
  { label: 'VS Dark', value: 'vs-dark' },
  { label: 'VS Light', value: 'vs' },
  { label: 'High Contrast', value: 'hc-black' },
] as const;

export const LOCAL_STORAGE_KEYS = {
  AUTH_TOKEN: 'acg_auth_token',
  AUTH_USER: 'acg_auth_user',
  AUTH_ADMIN: 'acg_auth_admin',
  THEME: 'acg_theme',
  SIDEBAR_COLLAPSED: 'acg_sidebar_collapsed',
  LAST_PROMPT: 'acg_last_prompt',
  CODE_THEME: 'acg_code_theme',
  USER_AVATAR: 'acg_user_avatar',  // stored separately — base64 can be large
  CHAT_SESSIONS: 'acg_chat_sessions',
} as const;

export const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days in ms
export const REMEMBER_ME_DURATION = 30 * 24 * 60 * 60 * 1000; // 30 days in ms
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

// React Query cache keys — shared across all hooks and pages
export const QUERY_KEYS = {
  PROJECTS: 'projects',
  HISTORY: 'history',
  SAVED_CODE: 'savedCode',
  FAVORITES: 'favoriteProjects',
  NOTIFICATIONS: 'notifications',
  TEMPLATES: 'templates',
  SETTINGS: 'settings',
  USERS: 'users',
} as const;
