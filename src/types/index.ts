// Type definitions for the AI Code Generator

// User interface matching db.json
export interface User {
  id: string;
  fullName: string;
  username: string;
  email: string;
  mobile?: string;
  companyName?: string;
  role: 'user' | 'admin' | 'moderator' | 'superadmin';
  password?: string;
  avatar?: string | null;
  bio?: string;
  website?: string;
  location?: string;
  joinedAt: string;
  lastLoginAt?: string;
  isActive: boolean;
  isSuspended: boolean;
  loginAttempts: number;
  preferences: {
    theme: string;
    language?: string;
    notifications: boolean;
    emailNotifications: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

// Admin interface matching db.json
export interface Admin {
  id: string;
  fullName: string;
  username: string;
  email: string;
  password?: string;
  avatar?: string | null;
  role: 'admin' | 'superadmin';
  permissions: string[];
  joinedAt: string;
  lastLoginAt?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Generated file interface
export interface GeneratedFile {
  id: string;
  name: string;
  path: string;
  language: string;
  content: string;
  size: number;
  type: 'component' | 'page' | 'api' | 'config' | 'utility' | 'model' | 'test' | 'stylesheet' | 'documentation' | 'other';
}

// Project interface matching db.json
export interface Project {
  id: string;
  userId: string;
  title: string;
  description: string;
  prompt: string;
  status: 'generating' | 'built' | 'running' | 'error' | 'completed' | 'draft' | 'failed';
  stack: string[];
  files: GeneratedFile[];
  tags: string[];
  isFavorite: boolean;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  downloadCount: number;
  views: number;
}

// Generation result
export interface GenerationResult {
  projectTitle: string;
  projectDescription: string;
  files: GeneratedFile[];
  techStack: string[];
  readme: string;
  folderStructure: FolderNode;
  warnings?: string[];
}

// Folder structure
export interface FolderNode {
  name: string;
  type: 'folder' | 'file';
  children?: FolderNode[];
  content?: string;
  language?: string;
}

// Build related interfaces
export interface BuildLog {
  id: string;
  type: 'info' | 'error' | 'warning' | 'success';
  message: string;
  timestamp: string;
  command?: string;
}

export interface ConsoleMessage {
  id: string;
  type: 'log' | 'error' | 'warn' | 'info';
  message: string;
  timestamp: string;
  source?: string;
}

export interface BuildProgress {
  stage: 'idle' | 'analyzing' | 'generating' | 'installing' | 'building' | 'starting' | 'ready' | 'error';
  progress: number;
  message: string;
}

// Notification interface
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  link?: string;
  createdAt: string;
}

// Prompt history
export interface PromptHistory {
  id: string;
  userId: string;
  prompt: string;
  projectId?: string;
  projectTitle?: string;
  responseTime: number;
  tokensUsed: number;
  status: 'success' | 'failed';
  generatedAt: string;
}

// Template interface
export interface Template {
  id: string;
  title: string;
  description: string;
  prompt: string;
  stack: string[];
  category: string;
  tags: string[];
  isPopular?: boolean;
  usageCount?: number;
  downloads: number;
  rating: number;
  createdAt: string;
}

// Login credentials
export interface LoginCredentials {
  identifier?: string;
  email: string;
  password: string;
  remember?: boolean;
  rememberMe?: boolean;
}

// Register data
export interface RegisterData {
  fullName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  mobile?: string;
  companyName?: string;
  avatar?: string;
  role?: string;
  acceptTerms?: boolean;
}

// App settings
export interface AppSettings {
  id?: string;
  siteName: string;
  siteDescription: string;
  maintenanceMode: boolean;
  allowRegistration: boolean;
  defaultTheme: 'light' | 'dark';
  maxProjectsPerUser: number;
  maxProjects?: number;
  maxFileSize?: number;
  aiModel?: string;
  maxTokensPerRequest?: number;
}

// Tech Stack type
export type TechStack = string;

// Project analysis for AI generation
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