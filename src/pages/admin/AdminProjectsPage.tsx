import { useState, useEffect } from 'react';
import { FolderOpen, Search, Download, Trash2, Star, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import api from '../../services/api';
import type { Project, User } from '../../types';
import { formatRelativeTime } from '../../lib/utils';
import toast from 'react-hot-toast';

export const AdminProjectsPage = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  useEffect(() => {
    const fetch = async () => {
      try {
        const [pRes, uRes] = await Promise.all([
          api.get<Project[]>('/projects?_sort=createdAt&_order=desc'),
          api.get<User[]>('/users'),
        ]);
        setProjects(pRes.data);
        setUsers(uRes.data);
      } catch { toast.error('Failed to load projects'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    await api.delete(`/projects/${id}`);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    toast.success('Project deleted');
  };

  const filtered = projects.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch = p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    return matchSearch && (statusFilter === 'all' || p.status === statusFilter);
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const getUserName = (userId: string) => users.find((u) => u.id === userId)?.username || 'Unknown';

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-1">All Projects</h1>
        <p className="text-muted-foreground">{projects.length} total projects across all users</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: projects.length, color: 'text-brand-500', bg: 'bg-brand-500/10' },
          { label: 'Completed', value: projects.filter((p) => p.status === 'completed').length, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Generating', value: projects.filter((p) => p.status === 'generating').length, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
          { label: 'Total Downloads', value: projects.reduce((a, p) => a + p.downloadCount, 0), color: 'text-purple-500', bg: 'bg-purple-500/10' },
        ].map((s) => (
          <Card key={s.label} className="hover-card">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`h-10 w-10 rounded-lg ${s.bg} flex items-center justify-center`}>
                <FolderOpen className={`h-5 w-5 ${s.color}`} />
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
            <input type="text" placeholder="Search projects..." value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full h-10 pl-9 pr-4 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="flex gap-2">
            {['all', 'completed', 'generating', 'failed', 'draft'].map((s) => (
              <Button key={s} size="sm" variant={statusFilter === s ? 'default' : 'outline'}
                onClick={() => { setStatusFilter(s); setPage(1); }} className="capitalize">
                {s}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader><CardTitle>Projects ({filtered.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1,2,3].map((i) => <div key={i} className="skeleton h-14 rounded-lg" />)}
            </div>
          ) : paginated.length === 0 ? (
            <div className="text-center py-16">
              <FolderOpen className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No projects found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    {['Project','User','Stack','Status','Downloads','Created','Actions'].map((h) => (
                      <th key={h} className="text-left py-3 px-5 text-xs font-semibold text-muted-foreground uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {paginated.map((p) => (
                    <tr key={p.id} className="hover:bg-accent/40 transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                            <FolderOpen className="h-4 w-4 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-sm text-foreground">{p.title}</p>
                            <p className="text-xs text-muted-foreground truncate max-w-[180px]">{p.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-sm text-foreground">@{getUserName(p.userId)}</td>
                      <td className="py-4 px-5">
                        <div className="flex flex-wrap gap-1">
                          {p.stack.slice(0, 2).map((t) => <span key={t} className="badge badge-default text-xs">{t}</span>)}
                          {p.stack.length > 2 && <span className="badge badge-default text-xs">+{p.stack.length - 2}</span>}
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <span className={`badge text-xs ${p.status==='completed'?'badge-success':p.status==='generating'?'badge-warning':p.status==='failed'?'badge-danger':'badge-default'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-sm text-foreground">{p.downloadCount}</td>
                      <td className="py-4 px-5 text-sm text-muted-foreground">{formatRelativeTime(p.createdAt)}</td>
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-1">
                          <button title="View" className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-accent text-muted-foreground hover:text-foreground transition-colors">
                            <Eye className="h-4 w-4" />
                          </button>
                          <button title="Delete" onClick={() => handleDelete(p.id, p.title)}
                            className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                {(page-1)*PER_PAGE+1}–{Math.min(page*PER_PAGE, filtered.length)} of {filtered.length}
              </p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={page===1} onClick={() => setPage(p=>p-1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground px-2">Page {page}/{totalPages}</span>
                <Button size="sm" variant="outline" disabled={page===totalPages} onClick={() => setPage(p=>p+1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
