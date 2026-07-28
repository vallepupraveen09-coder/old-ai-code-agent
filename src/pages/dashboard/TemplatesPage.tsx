import { useState, useEffect } from 'react';
import { LayoutTemplate, Search, Zap, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import type { Template } from '../../types';
import { ROUTES, TEMPLATE_CATEGORIES } from '../../constants';

export const TemplatesPage = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('all');

  useEffect(() => {
    api.get<Template[]>('/templates').then((res) => {
      setTemplates(res.data);
    }).finally(() => setLoading(false));
  }, []);

  const filtered = templates.filter((t) => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === 'all' || t.category === category;
    return matchSearch && matchCategory;
  });

  const useTemplate = (template: Template) => {
    localStorage.setItem('acg_last_prompt', template.prompt);
    navigate(ROUTES.GENERATOR);
  };

  const stackColorMap: Record<string, string> = {
    React: 'badge-default',
    TypeScript: 'badge-purple',
    'Node.js': 'badge-success',
    MongoDB: 'badge-success',
    'Tailwind CSS': 'badge-default',
    'JWT Auth': 'badge-warning',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-1">Templates</h1>
        <p className="text-muted-foreground">
          Start with a pre-built prompt template for faster development
        </p>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search templates..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-4 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <Button
            size="sm"
            variant={category === 'all' ? 'default' : 'outline'}
            onClick={() => setCategory('all')}
          >
            All
          </Button>
          {TEMPLATE_CATEGORIES.map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={category === cat ? 'default' : 'outline'}
              onClick={() => setCategory(cat)}
              className="whitespace-nowrap"
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Templates Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardContent className="p-6 space-y-3">
                <div className="skeleton h-6 w-3/4 rounded" />
                <div className="skeleton h-4 w-full rounded" />
                <div className="skeleton h-4 w-2/3 rounded" />
                <div className="flex gap-2">
                  <div className="skeleton h-5 w-16 rounded-full" />
                  <div className="skeleton h-5 w-20 rounded-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <LayoutTemplate className="h-14 w-14 text-muted-foreground mx-auto mb-3" />
          <p className="text-lg text-muted-foreground">No templates found</p>
          <p className="text-sm text-muted-foreground mt-1">Try a different search or category</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((template) => (
            <Card key={template.id} className="hover-card flex flex-col">
              <CardContent className="p-6 flex flex-col flex-1">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-foreground">{template.title}</h3>
                      {template.isPopular && (
                        <span className="badge badge-warning text-xs flex items-center gap-0.5">
                          <TrendingUp className="h-2.5 w-2.5" />
                          Popular
                        </span>
                      )}
                    </div>
                    <span className="badge badge-default text-xs">{template.category}</span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-muted-foreground mb-4 flex-1 truncate-2">
                  {template.description}
                </p>

                {/* Stack Badges */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {template.stack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className={`badge text-xs ${stackColorMap[tech] || 'badge-default'}`}
                    >
                      {tech}
                    </span>
                  ))}
                  {template.stack.length > 4 && (
                    <span className="badge badge-default text-xs">+{template.stack.length - 4}</span>
                  )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Zap className="h-3 w-3" />
                    {(template.usageCount ?? 0).toLocaleString()} uses
                  </span>
                  <Button
                    size="sm"
                    onClick={() => useTemplate(template)}
                  >
                    Use Template
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
