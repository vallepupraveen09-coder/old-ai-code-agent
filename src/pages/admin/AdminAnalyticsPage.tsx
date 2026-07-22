import { useState, useEffect } from 'react';
import { BarChart3, Users, FolderOpen, Sparkles, TrendingUp, Download, Star, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import api from '../../services/api';
import type { User, Project, PromptHistory } from '../../types';
import { formatDate } from '../../lib/utils';

export const AdminAnalyticsPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [history, setHistory] = useState<PromptHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [uRes, pRes, hRes] = await Promise.all([
          api.get<User[]>('/users'),
          api.get<Project[]>('/projects'),
          api.get<PromptHistory[]>('/history'),
        ]);
        setUsers(uRes.data); setProjects(pRes.data); setHistory(hRes.data);
      } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const totalDownloads = projects.reduce((a, p) => a + p.downloadCount, 0);
  const successRate = history.length
    ? Math.round((history.filter((h) => h.status === 'success').length / history.length) * 100)
    : 0;

  const topStacks = projects
    .flatMap((p) => p.stack)
    .reduce((acc: Record<string, number>, s) => { acc[s] = (acc[s] || 0) + 1; return acc; }, {});
  const topStacksSorted = Object.entries(topStacks).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const maxStackCount = topStacksSorted[0]?.[1] || 1;

  // Users joined per month (last 6 months)
  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    return { month: d.toLocaleString('default', { month: 'short' }), year: d.getFullYear(), date: d };
  });

  const usersByMonth = last6Months.map(({ month, year, date }) => ({
    label: `${month} ${year}`,
    count: users.filter((u) => {
      const d = new Date(u.joinedAt);
      return d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear();
    }).length,
  }));
  const maxMonthCount = Math.max(...usersByMonth.map((m) => m.count), 1);

  const kpis = [
    { label: 'Total Users', value: users.length, sub: `${users.filter((u) => u.isActive).length} active`, icon: Users, color: 'text-brand-500', bg: 'bg-brand-500/10' },
    { label: 'Total Projects', value: projects.length, sub: `${projects.filter((p) => p.status === 'completed').length} completed`, icon: FolderOpen, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { label: 'AI Generations', value: history.length, sub: `${successRate}% success rate`, icon: Sparkles, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
    { label: 'Total Downloads', value: totalDownloads, sub: `Avg ${projects.length ? (totalDownloads / projects.length).toFixed(1) : 0} per project`, icon: Download, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Favorites', value: projects.filter((p) => p.isFavorite).length, sub: 'Favorited projects', icon: Star, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { label: 'Suspended Users', value: users.filter((u) => u.isSuspended).length, sub: 'Restricted accounts', icon: Activity, color: 'text-red-500', bg: 'bg-red-500/10' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-1">Analytics</h1>
        <p className="text-muted-foreground">Platform-wide statistics and insights</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {kpis.map((k) => (
          <Card key={k.label} className="hover-card">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">{k.label}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">
                    {loading ? <span className="skeleton h-8 w-12 inline-block rounded" /> : k.value}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{k.sub}</p>
                </div>
                <div className={`h-11 w-11 rounded-xl ${k.bg} flex items-center justify-center flex-shrink-0`}>
                  <k.icon className={`h-5 w-5 ${k.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Registrations Chart */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-brand-500" />
              <CardTitle>User Registrations (Last 6 Months)</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-3 h-40">
              {usersByMonth.map((m) => (
                <div key={m.label} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-xs text-foreground font-medium">{m.count}</span>
                  <div className="w-full rounded-t-md bg-gradient-to-t from-brand-600 to-brand-400 transition-all"
                    style={{ height: `${Math.max((m.count / maxMonthCount) * 100, m.count > 0 ? 8 : 0)}%`, minHeight: m.count > 0 ? '8px' : '0' }} />
                  <span className="text-[10px] text-muted-foreground truncate w-full text-center">{m.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Tech Stacks */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-purple-500" />
              <CardTitle>Most Used Tech Stacks</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {loading ? (
                [1,2,3,4].map((i) => <div key={i} className="skeleton h-8 rounded" />)
              ) : topStacksSorted.length === 0 ? (
                <p className="text-muted-foreground text-sm text-center py-8">No data yet</p>
              ) : (
                topStacksSorted.map(([tech, count]) => (
                  <div key={tech} className="flex items-center gap-3">
                    <span className="text-xs font-medium text-foreground w-24 flex-shrink-0 truncate">{tech}</span>
                    <div className="flex-1 h-5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-brand-500 rounded-full transition-all"
                        style={{ width: `${(count / maxStackCount) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-6 text-right flex-shrink-0">{count}</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Project Status Breakdown */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5 text-emerald-500" />
              <CardTitle>Project Status Breakdown</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { label: 'Completed', status: 'completed', color: 'bg-emerald-500' },
                { label: 'Generating', status: 'generating', color: 'bg-yellow-500' },
                { label: 'Draft', status: 'draft', color: 'bg-brand-500' },
                { label: 'Failed', status: 'failed', color: 'bg-destructive' },
              ].map((s) => {
                const count = projects.filter((p) => p.status === s.status).length;
                const pct = projects.length ? Math.round((count / projects.length) * 100) : 0;
                return (
                  <div key={s.status} className="flex items-center gap-3">
                    <span className="text-xs font-medium text-foreground w-24 flex-shrink-0">{s.label}</span>
                    <div className="flex-1 h-5 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full ${s.color} rounded-full`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs text-muted-foreground w-12 text-right">{count} ({pct}%)</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-orange-500" />
              <CardTitle>Recent Signups</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {loading ? (
                [1,2,3].map((i) => <div key={i} className="skeleton h-12 rounded-lg" />)
              ) : users.slice().sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime()).slice(0, 5).map((u) => (
                <div key={u.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {u.fullName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{u.fullName}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </div>
                  <p className="text-xs text-muted-foreground flex-shrink-0">{formatDate(u.joinedAt)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
