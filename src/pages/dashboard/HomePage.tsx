import { useNavigate } from 'react-router-dom';
import { Sparkles, FolderOpen, Zap, TrendingUp, History, LayoutTemplate, ArrowRight, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import { useProjects } from '../../hooks/useProjects';
import { useUnreadCount } from '../../hooks/useNotifications';
import { formatRelativeTime, getInitials } from '../../lib/utils';
import { ROUTES } from '../../constants';

export const HomePage = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { data: projects = [], isLoading } = useProjects();
  const unreadCount = useUnreadCount();

  const stats = [
    { title: 'Total Projects', value: projects.length, icon: FolderOpen, color: 'text-brand-500', bg: 'bg-brand-500/10' },
    { title: 'Completed', value: projects.filter((p) => p.status === 'completed').length, icon: Zap, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { title: 'Favorites', value: projects.filter((p) => p.isFavorite).length, icon: Star, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
    { title: 'Notifications', value: unreadCount, icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  const recentProjects = projects.slice(0, 4);

  const quickActions = [
    { label: 'Generate Code', desc: 'Create a new project with AI', icon: Sparkles, path: ROUTES.GENERATOR, gradient: 'from-brand-500 to-purple-600' },
    { label: 'My Projects', desc: 'View and manage your projects', icon: FolderOpen, path: ROUTES.PROJECTS, gradient: 'from-purple-500 to-pink-600' },
    { label: 'Templates', desc: 'Start from a pre-built template', icon: LayoutTemplate, path: ROUTES.TEMPLATES, gradient: 'from-emerald-500 to-teal-600' },
    { label: 'History', desc: 'View past generations', icon: History, path: ROUTES.HISTORY, gradient: 'from-orange-500 to-yellow-600' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-purple-600 to-purple-700 p-6 md:p-8 text-white">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Profile Avatar */}
            <div className="h-16 w-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white text-xl font-bold overflow-hidden flex-shrink-0 border-2 border-white/30">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user?.fullName ?? 'User'}
                  className="h-full w-full object-cover"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                />
              ) : (
                <span>{getInitials(user?.fullName || 'U')}</span>
              )}
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold mb-1">
                Welcome back, {user?.fullName?.split(' ')[0]}! 👋
              </h1>
              <p className="text-white/80 text-sm md:text-base">
                Ready to build something amazing? Start generating your next project.
              </p>
              <div className="flex items-center gap-3 mt-2 text-xs text-white/60">
                <span>@{user?.username}</span>
                <span>·</span>
                <span>{user?.role}</span>
                {user?.companyName && <><span>·</span><span>{user.companyName}</span></>}
              </div>
            </div>
          </div>
          <Button
            size="lg"
            className="bg-white text-brand-600 hover:bg-white/90 font-semibold shadow-lg flex-shrink-0"
            onClick={() => navigate(ROUTES.GENERATOR)}
          >
            <Sparkles className="h-5 w-5" />
            New Generation
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="hover-card">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{stat.title}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">
                    {isLoading ? <span className="skeleton h-8 w-10 inline-block rounded" /> : stat.value}
                  </p>
                </div>
                <div className={`h-12 w-12 rounded-xl ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action) => (
              <button
                key={action.label}
                onClick={() => navigate(action.path)}
                className="group flex flex-col gap-3 p-4 rounded-xl border border-border hover:border-primary/40 hover:bg-accent transition-all text-left"
              >
                <div className={`h-11 w-11 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">{action.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{action.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Projects */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Projects</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.PROJECTS)}>
              View all <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                  <div className="skeleton h-10 w-10 rounded-lg flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-4 w-40 rounded" />
                    <div className="skeleton h-3 w-64 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentProjects.length === 0 ? (
            <div className="text-center py-10">
              <FolderOpen className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground font-medium">No projects yet</p>
              <p className="text-sm text-muted-foreground mt-1 mb-4">Generate your first project with AI</p>
              <Button onClick={() => navigate(ROUTES.GENERATOR)}>
                <Sparkles className="h-4 w-4" />
                Generate Now
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {recentProjects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => navigate(ROUTES.PROJECTS)}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent transition-all cursor-pointer group"
                >
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                    <FolderOpen className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm text-foreground truncate">{project.title}</p>
                      {project.isFavorite && <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500 flex-shrink-0" />}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`badge text-xs ${project.status === 'completed' ? 'badge-success' : project.status === 'generating' ? 'badge-warning' : 'badge-default'}`}>
                        {project.status}
                      </span>
                      <span className="text-xs text-muted-foreground">{formatRelativeTime(project.createdAt)}</span>
                    </div>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    {project.stack.slice(0, 2).map((s) => (
                      <span key={s} className="badge badge-default text-xs hidden sm:inline-flex">{s}</span>
                    ))}
                    {project.stack.length > 2 && (
                      <span className="badge badge-default text-xs hidden sm:inline-flex">+{project.stack.length - 2}</span>
                    )}
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default HomePage;