import { useState } from 'react';
import { BookOpen, Copy, Search, Sparkles, Check, Star } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { copyToClipboard } from '../../lib/utils';
import { ROUTES } from '../../constants';
import toast from 'react-hot-toast';

interface PromptItem {
  id: string;
  title: string;
  prompt: string;
  category: string;
  tags: string[];
  usageCount: number;
}

const PROMPTS: PromptItem[] = [
  { id: '1', title: 'Full-Stack E-Commerce', category: 'E-Commerce', tags: ['React','Node.js','MongoDB','Stripe'], usageCount: 2341,
    prompt: 'Build a full-stack e-commerce website with React, TypeScript, Node.js, and MongoDB. Include user authentication with JWT, product listing with search/filter/pagination, shopping cart, Stripe checkout, order management, and an admin panel to manage products and orders.' },
  { id: '2', title: 'SaaS Dashboard', category: 'Dashboard', tags: ['React','TypeScript','Tailwind','Charts'], usageCount: 1876,
    prompt: 'Create a modern SaaS analytics dashboard with React and TypeScript. Include a sidebar navigation, KPI metric cards, line/bar/pie charts, a data table with sorting and filtering, dark/light mode, and a responsive layout.' },
  { id: '3', title: 'REST API with Auth', category: 'Backend', tags: ['Node.js','Express','MongoDB','JWT'], usageCount: 3102,
    prompt: 'Build a production-ready REST API with Node.js, Express.js, and MongoDB. Include JWT authentication with refresh tokens, role-based access control, input validation, error handling middleware, rate limiting, and Swagger API documentation.' },
  { id: '4', title: 'Blog Platform', category: 'Blog', tags: ['Next.js','TypeScript','PostgreSQL','Prisma'], usageCount: 987,
    prompt: 'Create a blog platform with Next.js 14, TypeScript, Tailwind CSS, and PostgreSQL with Prisma. Include markdown post creation, categories/tags, search, SEO optimization, author profiles, comments, and an RSS feed.' },
  { id: '5', title: 'Real-Time Chat App', category: 'Social', tags: ['React','Socket.io','Node.js','Redis'], usageCount: 1543,
    prompt: 'Build a real-time chat application with React, Socket.io, Node.js, and Redis. Include direct messages, group channels, online/offline status, message read receipts, file sharing, emoji reactions, and message history with pagination.' },
  { id: '6', title: 'Task Management Kanban', category: 'Productivity', tags: ['React','TypeScript','DnD'], usageCount: 1234,
    prompt: 'Create a Kanban task management app with React and TypeScript. Include drag-and-drop columns and cards, task creation/editing/deletion, priority levels, due dates, assignees, labels, filtering, and localStorage persistence.' },
  { id: '7', title: 'Authentication System', category: 'Auth', tags: ['Node.js','JWT','bcrypt','Email'], usageCount: 4210,
    prompt: 'Build a complete authentication system with Node.js and Express. Include registration with email verification, login with JWT access/refresh tokens, password reset via email, Google OAuth, two-factor authentication, session management, and brute-force protection.' },
  { id: '8', title: 'Portfolio Website', category: 'Portfolio', tags: ['React','Framer Motion','Tailwind'], usageCount: 876,
    prompt: 'Create a stunning developer portfolio website with React, Tailwind CSS, and Framer Motion. Include a hero section with animated text, projects showcase, skills section, work experience timeline, contact form, and smooth scroll animations.' },
  { id: '9', title: 'GraphQL API', category: 'Backend', tags: ['Node.js','GraphQL','Apollo','MongoDB'], usageCount: 789,
    prompt: 'Build a GraphQL API with Node.js, Apollo Server, and MongoDB. Include queries, mutations, subscriptions, authentication middleware, DataLoader for N+1 prevention, input validation, error handling, and a GraphQL playground.' },
  { id: '10', title: 'Food Delivery App', category: 'E-Commerce', tags: ['React','Node.js','Maps','Stripe'], usageCount: 1102,
    prompt: 'Create a food delivery app with React, Node.js, and MongoDB. Include restaurant listing, menu browsing, cart management, real-time order tracking with Google Maps, Stripe payment, order history, and a restaurant admin dashboard.' },
  { id: '11', title: 'React Native Mobile App', category: 'Mobile', tags: ['React Native','Expo','TypeScript'], usageCount: 654,
    prompt: 'Build a React Native mobile app with Expo and TypeScript. Include tab navigation, stack navigation, custom UI components, a home feed, user profile screen, settings page, push notifications setup, and AsyncStorage for local data persistence.' },
  { id: '12', title: 'Video Streaming Platform', category: 'Media', tags: ['React','Node.js','AWS S3','FFmpeg'], usageCount: 445,
    prompt: 'Build a video streaming platform with React and Node.js. Include video upload to AWS S3, FFmpeg transcoding, HLS streaming, custom video player, categories, search, user subscriptions, likes/comments, and a creator dashboard with analytics.' },
];

const CATEGORIES = ['All','E-Commerce','Dashboard','Backend','Blog','Social','Productivity','Auth','Portfolio','Mobile','Media'];

export const PromptLibraryPage = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [copied, setCopied] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set(['1','3','7']));

  const filtered = PROMPTS.filter((p) => {
    const matchSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.prompt.toLowerCase().includes(search.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    return matchSearch && (category === 'All' || p.category === category);
  });

  const handleCopy = async (item: PromptItem) => {
    await copyToClipboard(item.prompt);
    setCopied(item.id);
    toast.success('Prompt copied!');
    setTimeout(() => setCopied(null), 2000);
  };

  const handleUse = (item: PromptItem) => {
    localStorage.setItem('acg_last_prompt', item.prompt);
    toast.success('Prompt loaded — opening Generator!');
    navigate(ROUTES.GENERATOR);
  };

  const toggleFav = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); toast('Removed from favorites'); }
      else { next.add(id); toast.success('Added to favorites!'); }
      return next;
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-1 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          Prompt Library
        </h1>
        <p className="text-muted-foreground">
          {PROMPTS.length} ready-to-use AI prompts — click <strong>Use</strong> to open in Generator
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search prompts by title, tech stack, or keyword..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full h-11 pl-10 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
              category === cat
                ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                : 'bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Result count */}
      <p className="text-sm text-muted-foreground">
        Showing <span className="font-semibold text-foreground">{filtered.length}</span> prompts
        {category !== 'All' && <> in <span className="text-primary">{category}</span></>}
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="h-14 w-14 text-muted-foreground mx-auto mb-3" />
          <p className="text-lg text-muted-foreground">No prompts found</p>
          <p className="text-sm text-muted-foreground mt-1">Try a different search or category</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <Card key={item.id} className="hover-card flex flex-col group">
              <CardContent className="p-5 flex flex-col flex-1">
                {/* Top row */}
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-sm text-foreground">{item.title}</h3>
                    <span className="badge badge-purple text-xs mt-1 inline-block">{item.category}</span>
                  </div>
                  <button onClick={() => toggleFav(item.id)} className="text-muted-foreground hover:text-yellow-500 transition-colors ml-2 flex-shrink-0">
                    <Star className={`h-4 w-4 ${favorites.has(item.id) ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                  </button>
                </div>

                {/* Prompt preview */}
                <p className="text-xs text-muted-foreground leading-relaxed flex-1 mb-3 line-clamp-3">
                  {item.prompt}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {item.tags.map((tag) => (
                    <span key={tag} className="badge badge-default text-xs">{tag}</span>
                  ))}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-border mt-auto">
                  <span className="text-xs text-muted-foreground">{item.usageCount.toLocaleString()} uses</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCopy(item)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-border hover:bg-accent transition-all text-muted-foreground hover:text-foreground"
                    >
                      {copied === item.id
                        ? <><Check className="h-3.5 w-3.5 text-emerald-500" /><span className="text-emerald-500">Copied</span></>
                        : <><Copy className="h-3.5 w-3.5" />Copy</>}
                    </button>
                    <Button size="sm" onClick={() => handleUse(item)} className="h-7 px-3 text-xs">
                      <Sparkles className="h-3.5 w-3.5" />
                      Use
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
