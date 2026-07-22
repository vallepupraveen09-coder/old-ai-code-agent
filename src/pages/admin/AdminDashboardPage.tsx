import { useEffect, useState } from 'react';
import { Users, FolderOpen, Sparkles, Download, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import api from '../../services/api';
import type { User, Project } from '../../types';
import { formatRelativeTime, formatDate } from '../../lib/utils';

export const AdminDashboardPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, projectsRes] = await Promise.all([
          api.get<User[]>('/users'),
          api.get<Project[]>('/projects'),
        ]);
        setUsers(usersRes.data);
        setProjects(projectsRes.data);
      } catch {
        // ignore for demo
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const stats = [
    {
      title: 'Total Users',
      value: loading ? '...' : String(users.length),
      icon: Users,
      color: 'text-brand-500',
      bg: 'bg-brand-500/10',
      change: '+12%',
    },
    {
      title: 'Total Projects',
      value: loading ? '...' : String(projects.length),
      icon: FolderOpen,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
      change: '+8%',
    },
    {
      title: 'AI Generations',
      value: '247',
      icon: Sparkles,
      color: 'text-yellow-500',
      bg: 'bg-yellow-500/10',
      change: '+23%',
    },
    {
      title: 'Total Downloads',
      value: '89',
      icon: Download,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
      change: '+5%',
    },
  ];

  const systemHealth = [
    { label: 'API Server', status: 'operational', uptime: '99.9%' },
    { label: 'Database', status: 'operational', uptime: '100%' },
    { label: 'AI Engine', status: 'operational', uptime: '98.5%' },
    { label: 'Storage', status: 'operational', uptime: '99.7%' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-1">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Platform overview — {formatDate(new Date())}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge badge-success">All Systems Operational</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="hover-card">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <TrendingUp className="h-3 w-3 text-emerald-500" />
                    <span className="text-xs text-emerald-500">{stat.change} this month</span>
                  </div>
                </div>
                <div className={`h-12 w-12 rounded-xl ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Users */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Users</CardTitle>
              <a href="/admin/users" className="text-sm text-primary hover:underline">
                View all
              </a>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg">
                    <div className="skeleton h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-4 w-32 rounded" />
                      <div className="skeleton h-3 w-48 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground text-sm">No users found</p>
              </div>
            ) : (
              <div className="space-y-2">
                {users.slice(0, 5).map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-accent transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
                        {user.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-sm text-foreground">{user.fullName}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={user.isActive ? 'badge badge-success' : 'badge badge-danger'}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatRelativeTime(user.joinedAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* System Health */}
        <Card>
          <CardHeader>
            <CardTitle>System Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {systemHealth.map((item) => (
                <div key={item.label} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                  <div className="text-right">
                    <span className="badge badge-success text-xs">{item.status}</span>
                    <p className="text-xs text-muted-foreground mt-0.5">{item.uptime}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <p className="text-sm text-emerald-500 font-medium">All systems normal</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Projects */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Projects</CardTitle>
            <a href="/admin/projects" className="text-sm text-primary hover:underline">
              View all
            </a>
          </div>
        </CardHeader>
        <CardContent>
          {projects.length === 0 ? (
            <div className="text-center py-8">
              <FolderOpen className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">No projects found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Project</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">User</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Downloads</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.slice(0, 5).map((project) => {
                    const user = users.find((u) => u.id === project.userId);
                    return (
                      <tr key={project.id} className="border-b border-border/50 hover:bg-accent/50 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-medium text-sm text-foreground">{project.title}</p>
                          <p className="text-xs text-muted-foreground truncate-2 max-w-xs">{project.description}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm text-foreground">{user?.username || 'Unknown'}</p>
                        </td>
                        <td className="py-3 px-4">
                          <span className={
                            project.status === 'completed' ? 'badge badge-success' :
                            project.status === 'generating' ? 'badge badge-warning' :
                            project.status === 'failed' ? 'badge badge-danger' :
                            'badge badge-default'
                          }>
                            {project.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <Download className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm text-foreground">{project.downloadCount}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm text-muted-foreground">{formatRelativeTime(project.createdAt)}</p>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Manage Users', icon: Users, href: '/admin/users', color: 'text-brand-500' },
              { label: 'View Projects', icon: FolderOpen, href: '/admin/projects', color: 'text-purple-500' },
              { label: 'AI History', icon: Sparkles, href: '/admin/history', color: 'text-yellow-500' },
              { label: 'System Settings', icon: AlertCircle, href: '/admin/settings', color: 'text-red-500' },
            ].map((action) => (
              <a
                key={action.label}
                href={action.href}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border hover:bg-accent transition-colors text-center"
              >
                <action.icon className={`h-6 w-6 ${action.color}`} />
                <span className="text-sm font-medium text-foreground">{action.label}</span>
              </a>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
