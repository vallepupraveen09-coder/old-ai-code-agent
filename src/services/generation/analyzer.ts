// Stage 1: Prompt Analyzer
// Analyzes user prompts to detect project requirements

import type { TechStack } from '../../types';

export interface ProjectAnalysis {
  projectType: string;
  description: string;
  technologies: TechStack[];
  features: string[];
  architecture: 'frontend' | 'backend' | 'fullstack' | 'mobile' | 'extension' | 'api';
  hasAuth: boolean;
  hasDatabase: boolean;
  hasRealtime: boolean;
  hasPayment: boolean;
  hasSearch: boolean;
  hasUploads: boolean;
  hasDarkMode: boolean;
  hasResponsive: boolean;
}

// Project type patterns
const PROJECT_TYPES: Record<string, { keywords: string[]; description: string }> = {
  'E-Commerce Platform': {
    keywords: ['e-commerce', 'ecommerce', 'shop', 'store', 'cart', 'payment', 'stripe', 'checkout', 'product'],
    description: 'Online store with product catalog, cart, and checkout functionality',
  },
  'Blog Platform': {
    keywords: ['blog', 'cms', 'article', 'post', 'wordpress', 'markdown', 'blogging'],
    description: 'Content management system with articles and categories',
  },
  'Dashboard Application': {
    keywords: ['dashboard', 'admin', 'analytics', 'charts', 'metrics', 'admin panel', 'management'],
    description: 'Analytics dashboard with data visualization and admin controls',
  },
  'Social Platform': {
    keywords: ['social', 'chat', 'messaging', 'community', 'friends', 'feed', 'posts', 'comments'],
    description: 'Social network with user interactions and real-time features',
  },
  'Portfolio Website': {
    keywords: ['portfolio', 'personal', 'showcase', 'resume', 'cv', 'personal site'],
    description: 'Personal portfolio to showcase work and skills',
  },
  'SaaS Application': {
    keywords: ['saas', 'subscription', 'pricing', 'billing', 'multi-tenant', 'software as a service'],
    description: 'Subscription-based software application',
  },
  'Mobile App': {
    keywords: ['mobile', 'react native', 'ios', 'android', 'app'],
    description: 'Mobile application for iOS and/or Android',
  },
  'REST API Backend': {
    keywords: ['api', 'rest', 'backend', 'microservice', 'server', 'endpoint'],
    description: 'Backend API service with REST endpoints',
  },
  'Web Application': {
    keywords: ['web app', 'website', 'web application', 'site'],
    description: 'General web application',
  },
};

// Technology detection patterns
const TECH_PATTERNS: Record<string, RegExp[]> = {
  'React': [/react(?!\s*native)/i, /frontend/i, /ui\s*library/i],
  'Next.js': [/next\.?js/i, /nextjs/i, /ssr/i, /server\s*side/i],
  'Vue.js': [/vue(?!\s*x)/i, /vuejs/i],
  'Angular': [/angular/i],
  'TypeScript': [/typescript/i, / ts\b/i],
  'JavaScript': [/javascript/i, / js\b/i],
  'Node.js': [/node\.?js/i, /nodejs/i, /backend/i, /express/i],
  'Express': [/express/i, /node\s*backend/i],
  'NestJS': [/nestjs/i, /nest/i],
  'Python': [/python/i, /py\b/i],
  'FastAPI': [/fastapi/i, /fast\s*api/i],
  'Django': [/django/i],
  'MongoDB': [/mongo(?!\s*db\s*atlas)/i, /mongodb/i, /no.?sql/i],
  'PostgreSQL': [/postgres/i, /postgresql/i, /sql\s*database/i],
  'MySQL': [/mysql/i],
  'Redis': [/redis/i, /caching/i],
  'Firebase': [/firebase/i, /firestore/i],
  'Supabase': [/supabase/i],
  'JWT': [/jwt/i, /token/i, /authentication/i, /auth/i],
  'Clerk': [/clerk/i],
  'Auth0': [/auth0/i],
  'NextAuth': [/nextauth/i, /next.?auth/i],
  'GraphQL': [/graphql/i, /gql/i],
  'Socket.io': [/socket\.?io/i, /websocket/i, /real.?time/i, /realtime/i],
  'Tailwind CSS': [/tailwind/i, /tailwindcss/i],
  'Shadcn': [/shadcn/i, /shadcn.?ui/i],
  'Material UI': [/material(?!\s*ui)/i, /mui/i],
  'Docker': [/docker/i, /container/i],
  'AWS': [/aws/i, /amazon\s*web/i, /ec2/i, /s3/i, /lambda/i],
  'Vercel': [/vercel/i, /deploy/i],
  'Netlify': [/netlify/i],
};

// Feature detection
const FEATURE_PATTERNS: Record<string, RegExp> = {
  auth: /auth|login|signin|signup|register|password|jwt|clerk|oauth/i,
  database: /database|mongodb|postgres|mysql|firebase|supabase|sql/i,
  realtime: /realtime|websocket|socket\.?io|live|chat|notification/i,
  payment: /payment|stripe|checkout|paypal|subscription|billing/i,
  search: /search|filter|find|query|filtering/i,
  uploads: /upload|image|file|avatar|photo|storage|s3/i,
  darkMode: /dark|theme|light|mode/i,
  responsive: /responsive|mobile|tablet|adaptive|screen/i,
};

export class PromptAnalyzer {
  analyze(prompt: string, userStack: TechStack[] = []): ProjectAnalysis {
    const lowerPrompt = prompt.toLowerCase();

    // Detect project type
    let projectType = 'Web Application';
    let description = 'A modern web application';
    
    for (const [type, config] of Object.entries(PROJECT_TYPES)) {
      if (config.keywords.some(kw => lowerPrompt.includes(kw))) {
        projectType = type;
        description = config.description;
        break;
      }
    }

    // Detect technologies
    const technologies: TechStack[] = this.detectTechnologies(prompt, userStack);

    // Detect architecture
    const architecture = this.detectArchitecture(technologies, lowerPrompt);

    // Detect features
    const features = this.detectFeatures(lowerPrompt);

    return {
      projectType,
      description,
      technologies,
      features,
      architecture,
      hasAuth: features.includes('auth'),
      hasDatabase: features.includes('database'),
      hasRealtime: features.includes('realtime'),
      hasPayment: features.includes('payment'),
      hasSearch: features.includes('search'),
      hasUploads: features.includes('uploads'),
      hasDarkMode: features.includes('darkMode'),
      hasResponsive: features.includes('responsive'),
    };
  }

  private detectTechnologies(prompt: string, userStack: TechStack[]): TechStack[] {
    const stack = new Set<TechStack>();
    const lower = prompt.toLowerCase();

    // Add user-provided stack
    userStack.forEach((tech: TechStack) => stack.add(tech));

    // Detect from patterns
    for (const [tech, patterns] of Object.entries(TECH_PATTERNS)) {
      if (patterns.some(pattern => pattern.test(prompt))) {
        stack.add(tech as TechStack);
      }
    }

    // Frontend defaults
    const hasReact = stack.has('React');
    const hasNext = stack.has('Next.js');
    const hasVue = stack.has('Vue.js');
    const hasAngular = stack.has('Angular');

    // Language defaults
    const hasTS = stack.has('TypeScript');
    const hasJS = stack.has('JavaScript');

    // Add defaults if no frontend framework detected
    if (!hasReact && !hasNext && !hasVue && !hasAngular && stack.size === 0) {
      stack.add('React');
      stack.add('TypeScript');
      stack.add('Tailwind CSS');
    }

    // Ensure Tailwind for React projects
    if ((hasReact || hasNext) && !stack.has('Tailwind CSS')) {
      stack.add('Tailwind CSS');
    }

    // Backend defaults
    const hasNode = stack.has('Node.js');
    const hasPython = stack.has('Python');

    if (hasNode && !stack.has('Express')) {
      stack.add('Express');
    }

    return Array.from(stack);
  }

  private detectArchitecture(technologies: TechStack[], prompt: string): ProjectAnalysis['architecture'] {
    const lower = prompt.toLowerCase();
    
    // Explicit mentions
    if (/mobile\s*app|react\s*native|ios|android/i.test(prompt)) return 'mobile';
    if (/chrome\s*extension|browser\s*extension|extension/i.test(prompt)) return 'extension';
    if (/api(?!\s*key)|rest\s*api|backend(?!\s*frontend)|microservice/i.test(prompt)) return 'api';
    
    // Stack-based detection
    const hasFrontend = technologies.some(t => 
      ['React', 'Next.js', 'Vue.js', 'Angular'].includes(t)
    );
    const hasBackend = technologies.some(t =>
      ['Node.js', 'Express', 'NestJS', 'Python', 'FastAPI', 'Django'].includes(t)
    );

    if (hasFrontend && hasBackend) return 'fullstack';
    if (hasFrontend) return 'frontend';
    if (hasBackend) return 'api';

    return 'frontend'; // Default
  }

  private detectFeatures(prompt: string): string[] {
    const features: string[] = [];
    
    for (const [feature, pattern] of Object.entries(FEATURE_PATTERNS)) {
      if (pattern.test(prompt)) {
        features.push(feature);
      }
    }

    return features;
  }
}