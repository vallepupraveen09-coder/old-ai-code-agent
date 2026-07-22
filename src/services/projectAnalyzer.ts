import type { 
  ProjectSpec, ProjectType, FrontendConfig, BackendConfig, 
  DatabaseConfig, AuthConfig, AuthProvider, DetectedTech, PageSpec 
} from '../types/project';

/**
 * Intelligent Project Analyzer
 * Analyzes user prompts to detect project requirements
 */
export class ProjectAnalyzer {
  private readonly keywordPatterns = {
    // Project Types
    projectTypes: {
      'e-commerce': ['e-commerce', 'ecommerce', 'online store', 'shop', 'cart', 'checkout', 'payment', 'products', 'inventory'],
      'saas': ['saas', 'subscription', 'pricing', 'plans', 'tier', 'billing', 'stripe', 'membership'],
      'blog': ['blog', 'cms', 'content', 'posts', 'articles', 'markdown', 'writer', 'publication'],
      'dashboard': ['dashboard', 'analytics', 'charts', 'metrics', 'admin', 'monitoring', 'stats', 'kpi'],
      'landing-page': ['landing page', 'landingpage', 'marketing', 'hero', 'landing'],
      'web-app': ['web app', 'webapp', 'application', 'app', 'platform'],
      'admin-panel': ['admin', 'panel', 'management', 'cms', 'backoffice'],
      'mobile-web': ['mobile', 'responsive', 'pwa', 'progressive'],
      'api': ['api', 'rest', 'backend', 'endpoints', 'crud'],
    },
    
    // Frontend Frameworks
    frontend: {
      'react': ['react', 'jsx', 'tsx', 'create-react-app', 'vite react'],
      'nextjs': ['nextjs', 'next.js', 'nextjs app', 'next'],
      'vue': ['vue', 'vuejs', 'vue3', 'nuxt'],
      'svelte': ['svelte', 'sveltekit'],
      'vanilla': ['vanilla javascript', 'plain js', 'html css js'],
    },
    
    // Languages
    languages: {
      'typescript': ['typescript', ' ts ', '.ts', '.tsx', 'typed'],
      'javascript': ['javascript', ' js ', '.js', '.jsx', 'es6'],
    },
    
    // Styling
    styling: {
      'tailwind': ['tailwind', 'tailwindcss', 'utility-first'],
      'css-modules': ['css modules', 'module.css'],
      'styled-components': ['styled-components', 'styled components', 'css-in-js'],
      'sass': ['sass', 'scss', 'sasscss'],
    },
    
    // UI Libraries
    uiLibraries: {
      'shadcn-ui': ['shadcn', 'shadcn/ui', 'radix primitives'],
      'mantine': ['mantine', 'mantine ui'],
      'chakra-ui': ['chakra', 'chakra ui'],
      'antd': ['antd', 'ant design', 'ant-design'],
      'material': ['material ui', 'material design', 'mui'],
      'blueprint': ['blueprint', 'blueprintjs'],
    },
    
    // Backend Frameworks
    backend: {
      'express': ['express', 'expressjs'],
      'fastify': ['fastify'],
      'nestjs': ['nestjs', 'nest.js', 'nest'],
      'koa': ['koa', 'koajs'],
      'hono': ['hono'],
      'nodejs': ['node', 'node.js', 'nodejs'],
    },
    
    // Databases
    database: {
      'postgresql': ['postgres', 'postgresql', 'psql', 'pg'],
      'mongodb': ['mongodb', 'mongo', 'mongoose'],
      'mysql': ['mysql', 'mariadb'],
      'sqlite': ['sqlite', 'sqlite3'],
      'redis': ['redis', 'caching', 'cache'],
    },
    
    // Authentication
    auth: {
      'jwt': ['jwt', 'json web token', 'token auth'],
      'session': ['session', 'cookie', 'express-session'],
      'oauth': ['oauth', 'oauth2', 'social login', 'google auth', 'github login'],
      'firebase': ['firebase auth', 'firebase authentication'],
      'supabase': ['supabase', 'supabase auth'],
    },
    
    // Features
    features: {
      'search': ['search', 'filter', 'find'],
      'pagination': ['pagination', 'paging', 'load more'],
      'upload': ['upload', 'file upload', 'drag drop', 'image upload'],
      'export': ['export', 'download pdf', 'csv export', 'excel'],
      'email': ['email', 'mail', 'sendgrid', 'nodemailer'],
      'websocket': ['websocket', 'realtime', 'socket.io', 'live'],
      'notifications': ['notification', 'toast', 'alert', 'push'],
      'dark-mode': ['dark mode', 'dark theme', 'dark mode toggle'],
      'i18n': ['i18n', 'internationalization', 'multi-language', 'i18n', 'translation'],
      'testing': ['test', 'jest', 'vitest', 'testing'],
      'docker': ['docker', 'container', 'dockerfile', 'docker-compose'],
    },
    
    // Pages
    pages: {
      'home': ['home', 'homepage', 'landing'],
      'about': ['about', 'about us', 'company'],
      'contact': ['contact', 'contact us', 'form'],
      'pricing': ['pricing', 'plans', 'subscription', 'billing'],
      'blog': ['blog', 'posts', 'articles', 'news'],
      'dashboard': ['dashboard', 'admin', 'panel'],
      'login': ['login', 'sign in', 'signin', 'log in'],
      'register': ['register', 'sign up', 'signup', 'sign up'],
      'profile': ['profile', 'account', 'settings'],
      'products': ['products', 'catalog', 'shop'],
      'cart': ['cart', 'shopping cart', 'basket'],
      'checkout': ['checkout', 'payment'],
      'search': ['search', 'search results'],
      'error': ['error', '404', 'not found'],
    },
  };

  analyze(prompt: string): DetectedTech {
    const lowerPrompt = prompt.toLowerCase();
    
    return {
      frontend: this.detectFrontend(lowerPrompt),
      backend: this.detectBackend(lowerPrompt),
      database: this.detectDatabase(lowerPrompt),
      auth: this.detectAuth(lowerPrompt),
      projectType: this.detectProjectType(lowerPrompt),
      features: this.detectFeatures(lowerPrompt),
      pages: this.detectPages(lowerPrompt),
      complexity: this.detectComplexity(lowerPrompt),
    };
  }

  private detectFrontend(prompt: string): FrontendConfig {
    const framework = this.detectValue(prompt, this.keywordPatterns.frontend) as FrontendConfig['framework'] || 'react';
    const language = this.detectValue(prompt, this.keywordPatterns.languages) as FrontendConfig['language'] || 'typescript';
    const styling = this.detectValue(prompt, this.keywordPatterns.styling) as FrontendConfig['styling'] || 'tailwind';
    const uiLibrary = this.detectValue(prompt, this.keywordPatterns.uiLibraries) as FrontendConfig['uiLibrary'] || null;
    
    return {
      framework,
      language,
      styling,
      uiLibrary,
      stateManagement: uiLibrary ? 'zustand' : 'none',
      routing: true,
      packages: this.getFrontendPackages(framework, styling, uiLibrary, language),
    };
  }

  private detectBackend(prompt: string): BackendConfig | null {
    if (prompt.includes('frontend only') || prompt.includes('no backend') || prompt.includes('static')) {
      return null;
    }
    
    // Check if backend is mentioned or implied
    const hasBackend = Object.values(this.keywordPatterns.backend).some(keywords =>
      keywords.some(keyword => prompt.includes(keyword))
    );
    
    if (!hasBackend && !prompt.includes('server') && !prompt.includes('api') && !prompt.includes('backend')) {
      return null;
    }
    
    const framework = this.detectValue(prompt, this.keywordPatterns.backend) as BackendConfig['framework'] || 'express';
    const language = this.detectValue(prompt, this.keywordPatterns.languages) as BackendConfig['language'] || 'typescript';
    
    return {
      framework,
      language,
      packages: this.getBackendPackages(framework, language),
    };
  }

  private detectDatabase(prompt: string): DatabaseConfig | null {
    if (prompt.includes('no database') || prompt.includes('without database') || prompt.includes('static site')) {
      return { type: 'none', orm: null, packages: [] };
    }
    
    const type = this.detectValue(prompt, this.keywordPatterns.database) as DatabaseConfig['type'] || 'postgresql';
    
    return {
      type,
      orm: type === 'none' ? null : this.getORM(type),
      packages: this.getDatabasePackages(type),
    };
  }

  private detectAuth(prompt: string): AuthConfig | null {
    if (prompt.includes('no auth') || prompt.includes('no authentication') || prompt.includes('public only')) {
      return null;
    }
    
    const type = this.detectValue(prompt, this.keywordPatterns.auth) as AuthConfig['type'] || 'jwt';
    const providers = this.detectAuthProviders(prompt);
    
    return {
      type,
      providers,
      packages: this.getAuthPackages(type, providers),
    };
  }

  private detectProjectType(prompt: string): ProjectType {
    for (const [type, keywords] of Object.entries(this.keywordPatterns.projectTypes)) {
      if (keywords.some(keyword => prompt.includes(keyword))) {
        return type as ProjectType;
      }
    }
    return 'web-app';
  }

  private detectFeatures(prompt: string): string[] {
    const features: string[] = [];
    for (const [feature, keywords] of Object.entries(this.keywordPatterns.features)) {
      if (keywords.some(keyword => prompt.includes(keyword))) {
        features.push(feature);
      }
    }
    return features;
  }

  private detectPages(prompt: string): string[] {
    const pages: string[] = [];
    for (const [page, keywords] of Object.entries(this.keywordPatterns.pages)) {
      if (keywords.some(keyword => prompt.includes(keyword))) {
        pages.push(page);
      }
    }
    return pages;
  }

  private detectComplexity(prompt: string): 'simple' | 'medium' | 'complex' {
    const length = prompt.length;
    const featureCount = this.detectFeatures(prompt).length;
    const pageCount = this.detectPages(prompt).length;
    
    if (length > 500 || featureCount > 5 || pageCount > 5) {
      return 'complex';
    }
    if (length > 200 || featureCount > 2 || pageCount > 2) {
      return 'medium';
    }
    return 'simple';
  }

  private detectValue(prompt: string, patterns: Record<string, string[]>): string | null {
    for (const [value, keywords] of Object.entries(patterns)) {
      if (keywords.some(keyword => prompt.includes(keyword))) {
        return value;
      }
    }
    return null;
  }

  private detectAuthProviders(prompt: string): AuthProvider[] {
    const providers: AuthProvider[] = [];
    
    if (prompt.includes('google')) providers.push('google');
    if (prompt.includes('github')) providers.push('github');
    if (prompt.includes('facebook')) providers.push('facebook');
    if (prompt.includes('twitter')) providers.push('twitter');
    if (prompt.includes('discord')) providers.push('discord');
    
    return providers;
  }

  private getFrontendPackages(framework: string, styling: string, uiLibrary: string | null, language: string): string[] {
    const basePackages = [
      'axios',
      'react-hook-form',
      'zod',
      'dayjs',
    ];
    
    const langPrefix = language === 'typescript' ? '@types/' : '';
    
    switch (framework) {
      case 'react':
      case 'nextjs':
        return [
          ...basePackages,
          'react-router-dom',
          'lucide-react',
          'clsx',
          'tailwind-merge',
        ];
      case 'vue':
        return [
          ...basePackages,
          'vue-router',
          'pinia',
          '@vueuse/core',
        ];
      case 'svelte':
        return [
          ...basePackages,
          'svelte-routing',
          'svelte-persisted-store',
        ];
      default:
        return basePackages;
    }
  }

  private getBackendPackages(framework: string, language: string): string[] {
    const basePackages = [
      'cors',
      'helmet',
      'morgan',
      'dotenv',
      'zod',
    ];
    
    switch (framework) {
      case 'express':
        return [...basePackages, 'express'];
      case 'fastify':
        return [...basePackages, 'fastify'];
      case 'nestjs':
        return [...basePackages, '@nestjs/core', '@nestjs/common', '@nestjs/platform-express'];
      case 'koa':
        return [...basePackages, 'koa', 'koa-router', 'koa-bodyparser'];
      case 'hono':
        return [...basePackages, 'hono'];
      default:
        return [...basePackages, 'express'];
    }
  }

  private getORM(database: string): 'prisma' | 'mongoose' | 'sequelize' | 'drizzle' | 'typeorm' | null {
    if (database === 'mongodb') return 'mongoose';
    if (database === 'postgresql' || database === 'mysql') return 'prisma';
    return 'prisma';
  }

  private getDatabasePackages(type: string): string[] {
    switch (type) {
      case 'postgresql':
        return ['pg', 'prisma', '@prisma/client'];
      case 'mongodb':
        return ['mongoose', 'mongodb'];
      case 'mysql':
        return ['mysql2', 'prisma', '@prisma/client'];
      case 'sqlite':
        return ['better-sqlite3', 'prisma', '@prisma/client'];
      case 'redis':
        return ['redis', 'ioredis'];
      default:
        return [];
    }
  }

  private getAuthPackages(type: string, providers: AuthProvider[]): string[] {
    switch (type) {
      case 'jwt':
        return ['jsonwebtoken', 'bcryptjs'];
      case 'firebase':
        return ['firebase', 'firebase-admin'];
      case 'supabase':
        return ['@supabase/supabase-js', '@supabase/ssr'];
      case 'oauth':
        return ['passport', 'passport-google-oauth20', ...providers.map(p => `passport-${p}`)];
      default:
        return ['jsonwebtoken', 'bcryptjs'];
    }
  }
}

export const projectAnalyzer = new ProjectAnalyzer();

export function generateProjectName(prompt: string): string {
  const lower = prompt.toLowerCase();
  
  // Extract key words
  const words = lower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 3)
    .slice(0, 4);
  
  if (words.length === 0) {
    return `my-project-${Date.now().toString(36)}`;
  }
  
  return words.join('-');
}

export function generateDescription(prompt: string): string {
  // Take first sentence or first 150 chars
  const sentences = prompt.split(/[.!?]/);
  const firstSentence = sentences[0] || prompt;
  return firstSentence.trim().length > 150 
    ? firstSentence.trim().slice(0, 147) + '...' 
    : firstSentence.trim();
}

export function estimateBuildTime(complexity: 'simple' | 'medium' | 'complex'): string {
  switch (complexity) {
    case 'simple':
      return '2-5 minutes';
    case 'medium':
      return '5-15 minutes';
    case 'complex':
      return '15-30 minutes';
    default:
      return '5-10 minutes';
  }
}