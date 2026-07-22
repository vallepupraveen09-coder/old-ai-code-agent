import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import type { Notification } from '../types';
import { useAuthStore } from '../store/authStore';

const QUERY_KEY = 'notifications';

export function useNotifications() {
  const user = useAuthStore((s) => s.user);

  return useQuery<Notification[]>({
    queryKey: [QUERY_KEY, user?.id],
    queryFn: async () => {
      const res = await api.get<Notification[]>(
        `/notifications?userId=${user?.id}&_sort=createdAt&_order=desc`
      );
      return res.data;
    },
    enabled: !!user?.id,
    refetchInterval: 30_000, // poll every 30s
  });
}

export function useUnreadCount() {
  const { data = [] } = useNotifications();
  return data.filter((n) => !n.isRead).length;
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/notifications/${id}`, { isRead: true });
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}
