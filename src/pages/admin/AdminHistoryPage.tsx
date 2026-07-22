import { useState, useEffect } from 'react';
import { History, Search, CheckCircle, XCircle, Clock, Zap, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import api from '../../services/api';
import type { PromptHistory, User } from '../../types';
import { formatRelativeTime } from '../../lib/utils';

export const AdminHistoryPage = () => {
  const [history, setHistory] = useState<PromptHistory[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const PER_PAGE = 12;

  useEffect(() => {
    const fetch = async () => {
      try {
        const [hRes, uRes] = await Promise.all([
          api.get<PromptHistory[]>('/history?_sort=generatedAt&_order=desc'),
          api.get<User[]>('/users'),
        ]);
        setHistory(hRes.data);
        setUsers(uRes.data);
      } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const filtered = history.filter((h) => {
    const matchSearch = h.prompt.toLowerCase().includes(search.toLowerCase());
    return matchSearch && (statusFilter === 'all' || h.status === statusFilter);
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const getUser = (userId: string) => users.find((u) => u.id === userId);

  const stats = {
    total: history.length,
    success: history.filter((h) => h.status === 'success').length,
    failed: history.filter((h) => h.status === 'failed').length,
    avgTokens: history.length ? Math.round(history.reduce((a, h) => a + h.tokensUsed, 0) / history.length) : 0,
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-1">AI Generation History</h1>
        <p className="text-muted-foreground">All AI code generation requests across all users</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Requests', value: stats.total, icon: History, color: 'text-brand-500', bg: 'bg-brand-500/10' },
          { label: 'Successful', value: stats.success, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Failed', value: stats.failed, icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10' },
          { label: 'Avg Tokens', value: stats.avgTokens.toLocaleString(), icon: Zap, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
        ].map((s) => (
          <Card key={s.label} className="hover-card">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`h-10 w-10 rounded-lg ${s.bg} flex items-center justify-center`}>
                <s.icon className={`h-5 w-5 ${s.color}`} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input type="text" placeholder="Search prompts..." value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full h-10 pl-9 pr-4 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="flex gap-2">
            {['all', 'success', 'failed', 'pending'].map((s) => (
              <Button key={s} size="sm" variant={statusFilter === s ? 'default' : 'outline'}
                onClick={() => { setStatusFilter(s); setPage(1); }} className="capitalize">
                {s}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* History list */}
      <Card>
        <CardHeader><CardTitle>History ({filtered.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1,2,3,4].map((i) => <div key={i} className="skeleton h-16 rounded-lg" />)}
            </div>
          ) : paginated.length === 0 ? (
            <div className="text-center py-16">
              <History className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No history found</p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {paginated.map((item) => {
                const user = getUser(item.userId);
                return (
                  <div key={item.id} className="flex items-start gap-4 p-5 hover:bg-accent/40 transition-colors">
                    <div className={`h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                      item.status === 'success' ? 'bg-emerald-500/10' : 'bg-destructive/10'
                    }`}>
                      {item.status === 'success'
                        ? <CheckCircle className="h-4 w-4 text-emerald-500" />
                        : <XCircle className="h-4 w-4 text-destructive" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground font-medium line-clamp-2">{item.prompt}</p>
                      <div className="flex items-center flex-wrap gap-3 mt-1.5 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">@{user?.username || item.userId}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{formatRelativeTime(item.generatedAt)}</span>
                        <span className="flex items-center gap-1"><Zap className="h-3 w-3" />{item.tokensUsed.toLocaleString()} tokens</span>
                        <span>{(item.responseTime / 1000).toFixed(1)}s</span>
                      </div>
                    </div>
                    <span className={`badge text-xs flex-shrink-0 ${item.status === 'success' ? 'badge-success' : 'badge-danger'}`}>
                      {item.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-border">
              <p className="text-sm text-muted-foreground">{(page-1)*PER_PAGE+1}–{Math.min(page*PER_PAGE, filtered.length)} of {filtered.length}</p>
              <div className="flex gap-2 items-center">
                <Button size="sm" variant="outline" disabled={page===1} onClick={() => setPage(p=>p-1)}><ChevronLeft className="h-4 w-4" /></Button>
                <span className="text-sm text-muted-foreground">Page {page}/{totalPages}</span>
                <Button size="sm" variant="outline" disabled={page===totalPages} onClick={() => setPage(p=>p+1)}><ChevronRight className="h-4 w-4" /></Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
