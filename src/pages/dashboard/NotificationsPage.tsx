import { useState, useEffect } from 'react';
import { Bell, Check, CheckCheck, Info, AlertTriangle, XCircle, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import type { Notification } from '../../types';
import { formatRelativeTime } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';

const typeIcons: Record<string, React.ReactNode> = {
  info: <Info className="h-4 w-4 text-blue-500" />,
  success: <Sparkles className="h-4 w-4 text-emerald-500" />,
  warning: <AlertTriangle className="h-4 w-4 text-yellow-500" />,
  error: <XCircle className="h-4 w-4 text-destructive" />,
  system: <Bell className="h-4 w-4 text-purple-500" />,
};

const typeBg: Record<string, string> = {
  info: 'bg-blue-500/10',
  success: 'bg-emerald-500/10',
  warning: 'bg-yellow-500/10',
  error: 'bg-destructive/10',
  system: 'bg-purple-500/10',
};

export const NotificationsPage = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      try {
        const res = await api.get<Notification[]>(
          `/notifications?userId=${user.id}&_sort=createdAt&_order=desc`
        );
        setNotifications(res.data);
      } catch {
        //
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [user]);

  const markAsRead = async (id: string) => {
    await api.patch(`/notifications/${id}`, { isRead: true });
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllRead = async () => {
    const unread = notifications.filter((n) => !n.isRead);
    await Promise.all(unread.map((n) => api.patch(`/notifications/${n.id}`, { isRead: true })));
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const filtered = notifications.filter((n) =>
    filter === 'all' ? true : !n.isRead
  );

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-1">Notifications</h1>
          <p className="text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button size="sm" variant="outline" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4" />
            Mark all read
          </Button>
        )}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        <Button size="sm" variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')}>
          All ({notifications.length})
        </Button>
        <Button size="sm" variant={filter === 'unread' ? 'default' : 'outline'} onClick={() => setFilter('unread')}>
          Unread ({unreadCount})
        </Button>
      </div>

      {/* Notifications */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-2 p-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-3 p-3">
                  <div className="skeleton h-10 w-10 rounded-full flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-4 w-3/4 rounded" />
                    <div className="skeleton h-3 w-full rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <Bell className="h-14 w-14 text-muted-foreground mx-auto mb-3" />
              <p className="text-lg text-muted-foreground">No notifications</p>
              <p className="text-sm text-muted-foreground mt-1">
                {filter === 'unread' ? 'All notifications have been read' : "You're all caught up!"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {filtered.map((notif) => (
                <div
                  key={notif.id}
                  className={`flex items-start gap-4 p-5 transition-colors cursor-pointer group ${
                    !notif.isRead ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-accent/40'
                  }`}
                  onClick={() => {
                    markAsRead(notif.id);
                    if (notif.link) navigate(notif.link);
                  }}
                >
                  <div className={`h-10 w-10 rounded-full ${typeBg[notif.type]} flex items-center justify-center flex-shrink-0`}>
                    {typeIcons[notif.type]}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-medium ${!notif.isRead ? 'text-foreground' : 'text-foreground/80'}`}>
                        {notif.title}
                      </p>
                      {!notif.isRead && (
                        <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5 truncate-2">{notif.message}</p>
                    <p className="text-xs text-muted-foreground mt-1.5">{formatRelativeTime(notif.createdAt)}</p>
                  </div>

                  {!notif.isRead && (
                    <button
                      onClick={(e) => { e.stopPropagation(); markAsRead(notif.id); }}
                      className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-accent text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-all"
                      title="Mark as read"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
