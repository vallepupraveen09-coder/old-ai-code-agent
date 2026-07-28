import { useState } from 'react';
import { History, Search, Clock, Zap, CheckCircle, XCircle, ChevronRight, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import type { PromptHistory } from '../../types';
import { formatRelativeTime } from '../../lib/utils';
import { ROUTES, QUERY_KEYS } from '../../constants';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export const HistoryPage = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'success' | 'failed'>('all');

  // React Query — auto-refreshes when cache is invalidated
  const { data: history = [], isLoading } = useQuery<PromptHistory[]>({
    queryKey: [QUERY_KEYS.HISTORY, user?.id],
    queryFn: async () => {
      const res = await api.get<PromptHistory[]>(
        `/history?userId=${user?.id}&_sort=generatedAt&_order=desc`
      );
      return res.data;
    },
    enabled: !!user?.id,
    refetchInterval: 15000, // auto-refresh every 15s
  });

  const deleteHistory = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/history/${id}`);
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.HISTORY] });
      toast.success('Entry deleted');
    },
  });

  const clearAll = useMutation({
    mutationFn: async () => {
      await Promise.all(history.map(h => api.delete(`/history/${h.id}`)));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.HISTORY] });
      toast.success('History cleared');
    },
  });

  const filtered = history.filter((h) => {
    const matchesSearch = h.prompt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || h.status === filter;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: history.length,
    success: history.filter((h) => h.status === 'success').length,
    failed: history.filter((h) => h.status === 'failed').length,
    avgTokens: history.length
      ? Math.round(history.reduce((a, b) => a + b.tokensUsed, 0) / history.length)
      : 0,
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-1">Generation History</h1>
          <p className="text-muted-foreground">View all your past AI generation requests</p>
        </div>
        {history.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.confirm('Clear all history?') && clearAll.mutate()}
            isLoading={clearAll.isPending}
            className="text-destructive hover:bg-destructive/10 border-destructive/30"
          >
            <Trash2 className="h-4 w-4" /> Clear All
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Generations', value: stats.total, icon: History, color: 'text-brand-500', bg: 'bg-brand-500/10' },
          { label: 'Successful', value: stats.success, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Failed', value: stats.failed, icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10' },
          { label: 'Avg Tokens', value: stats.avgTokens.toLocaleString(), icon: Zap, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
        ].map((s) => (
          <Card key={s.label} className="hover-card">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`h-10 w-10 rounded-lg ${s.bg} flex items-center justify-center flex-shrink-0`}>
                <s.icon className={`h-5 w-5 ${s.color}`} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-xl font-bold text-foreground">{s.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search prompts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-4 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="flex gap-2">
              {(['all', 'success', 'failed'] as const).map((f) => (
                <Button key={f} size="sm" variant={filter === f ? 'default' : 'outline'} onClick={() => setFilter(f)}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* History List */}
      <Card>
        <CardHeader>
          <CardTitle>History ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-2 p-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-4 rounded-lg border border-border">
                  <div className="skeleton h-4 w-3/4 rounded mb-2" />
                  <div className="skeleton h-3 w-1/2 rounded" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <History className="h-14 w-14 text-muted-foreground mx-auto mb-3" />
              <p className="text-lg text-muted-foreground">No history found</p>
              <p className="text-sm text-muted-foreground mt-1 mb-4">Your generation history will appear here</p>
              <Button onClick={() => navigate(ROUTES.GENERATOR)}>Start Generating</Button>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-4 p-5 hover:bg-accent/40 transition-colors cursor-pointer group"
                  onClick={() => item.projectId && navigate(ROUTES.PROJECTS)}
                >
                  <div className={`h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    item.status === 'success' ? 'bg-emerald-500/10' : 'bg-destructive/10'
                  }`}>
                    {item.status === 'success'
                      ? <CheckCircle className="h-4 w-4 text-emerald-500" />
                      : <XCircle className="h-4 w-4 text-destructive" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground text-sm mb-1 line-clamp-2 group-hover:text-primary transition-colors">
                      {item.prompt}
                    </p>
                    {item.projectTitle && (
                      <p className="text-xs text-primary mb-1">→ {item.projectTitle}</p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatRelativeTime(item.generatedAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Zap className="h-3 w-3" />
                        {item.tokensUsed.toLocaleString()} tokens
                      </span>
                      {item.responseTime > 0 && (
                        <span>{(item.responseTime / 1000).toFixed(1)}s</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={item.status === 'success' ? 'badge badge-success' : 'badge badge-danger'}>
                      {item.status}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteHistory.mutate(item.id); }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:text-destructive text-muted-foreground transition-all rounded"
                      title="Delete entry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    {item.projectId && (
                      <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
