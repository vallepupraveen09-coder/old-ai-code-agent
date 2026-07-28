import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import type { Project } from '../types';
import { useAuthStore } from '../store/authStore';
import { generateId } from '../lib/utils';
import { QUERY_KEYS } from '../constants';
import toast from 'react-hot-toast';

export function useProjects() {
  const user = useAuthStore((s) => s.user);

  return useQuery<Project[]>({
    queryKey: [QUERY_KEYS.PROJECTS, user?.id],
    queryFn: async () => {
      const res = await api.get<Project[]>(`/projects?userId=${user?.id}&_sort=createdAt&_order=desc`);
      return res.data;
    },
    enabled: !!user?.id,
    refetchOnWindowFocus: true,
    staleTime: 0, // always re-fetch when invalidated
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: async (data: Partial<Project>) => {
      const newProject: Project = {
        id: `proj_${generateId()}`,
        userId: user!.id,
        title: data.title || 'Untitled Project',
        description: data.description || '',
        prompt: data.prompt || '',
        status: 'generating',
        stack: data.stack || [],
        files: data.files || [],
        tags: data.tags || [],
        isFavorite: false,
        isPublic: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        downloadCount: 0,
        views: 0,
        ...data,
      };
      const res = await api.post<Project>('/projects', newProject);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.PROJECTS] });
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.HISTORY] });
      toast.success('Project created!');
    },
    onError: () => toast.error('Failed to create project'),
  });
}

export function useUpdateProject() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Project> }) => {
      const res = await api.patch<Project>(`/projects/${id}`, {
        ...data,
        updatedAt: new Date().toISOString(),
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.PROJECTS] });
    },
    onError: () => toast.error('Failed to update project'),
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/projects/${id}`);
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.PROJECTS] });
      toast.success('Project deleted');
    },
    onError: () => toast.error('Failed to delete project'),
  });
}

export function useToggleFavorite() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ project }: { project: Project }) => {
      const res = await api.patch<Project>(`/projects/${project.id}`, {
        isFavorite: !project.isFavorite,
        updatedAt: new Date().toISOString(),
      });
      return res.data;
    },
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.PROJECTS] });
      toast.success(updated.isFavorite ? 'Added to favorites' : 'Removed from favorites');
    },
  });
}
