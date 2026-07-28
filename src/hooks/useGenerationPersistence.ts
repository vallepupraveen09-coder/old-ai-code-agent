/**
 * useGenerationPersistence
 *
 * Single source of truth for saving generated projects.
 * Uses projectStorage.ts which:
 *   - Saves file contents to localStorage (no size limit)
 *   - Saves lightweight metadata to json-server
 *   - Saves history entry
 *   - Saves all files to savedCode collection
 *   - Invalidates all React Query caches immediately
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import { generateId } from '../lib/utils';
import type { GenerationResult } from '../types';
import { QUERY_KEYS } from '../constants';
import { saveGeneratedProject, saveFilesToLocal } from '../services/projectStorage';
import toast from 'react-hot-toast';
import type { GeneratedFile } from '../types';

// Re-export for backward compat
export { QUERY_KEYS };

export interface PersistGenerationPayload {
  result: GenerationResult;
  prompt: string;
  stack: string[];
  responseTimeMs: number;
}

export function useGenerationPersistence() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: async ({ result, prompt, stack, responseTimeMs }: PersistGenerationPayload) => {
      if (!user) throw new Error('Not authenticated');

      console.log(`[Persistence] Saving project: "${result.projectTitle}"`);
      const { project } = await saveGeneratedProject(
        user.id,
        result,
        prompt,
        stack,
        responseTimeMs
      );
      console.log(`[Persistence] Project saved: ${project.id}`);
      return project;
    },

    onSuccess: (project) => {
      console.log(`[Persistence] Invalidating caches for user's projects/history/savedCode`);
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.PROJECTS] });
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.HISTORY] });
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.SAVED_CODE] });
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.FAVORITES] });
      console.log(`[Persistence] Dashboard updated with new project: ${project.title}`);
    },

    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Failed to save project';
      console.error('[Persistence] Save failed:', msg);
      toast.error('Project generated but could not be saved', { duration: 5000 });
    },
  });
}

// ── Log history event ─────────────────────────────────────────────────────

export function useLogHistory() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: async (payload: {
      prompt: string;
      projectId?: string;
      projectTitle?: string;
      status: 'success' | 'failed';
      tokensUsed?: number;
      responseTime?: number;
    }) => {
      if (!user) return null;
      const res = await api.post('/history', {
        id: `hist_${generateId()}`,
        userId: user.id,
        generatedAt: new Date().toISOString(),
        tokensUsed: payload.tokensUsed ?? 0,
        responseTime: payload.responseTime ?? 0,
        ...payload,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.HISTORY] });
    },
  });
}

// ── Saved Code — backend CRUD ─────────────────────────────────────────────

export interface SavedCodeItem {
  id: string;
  userId: string;
  projectId?: string;
  title: string;
  code: string;
  language: string;
  description?: string;
  tags: string[];
  savedAt: string;
}

export function useSavedCode() {
  const user = useAuthStore((s) => s.user);

  return useQuery<SavedCodeItem[]>({
    queryKey: [QUERY_KEYS.SAVED_CODE, user?.id],
    queryFn: async () => {
      const res = await api.get<SavedCodeItem[]>(
        `/savedCode?userId=${user?.id}&_sort=savedAt&_order=desc`
      );
      return res.data;
    },
    enabled: !!user?.id,
    staleTime: 0,
  });
}

export function useSaveCode() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: async (payload: Omit<SavedCodeItem, 'id' | 'userId' | 'savedAt'>) => {
      if (!user) throw new Error('Not authenticated');
      const res = await api.post<SavedCodeItem>('/savedCode', {
        id: `code_${generateId()}`,
        userId: user.id,
        savedAt: new Date().toISOString(),
        ...payload,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.SAVED_CODE] });
      toast.success('Code saved!');
    },
    onError: () => toast.error('Failed to save code'),
  });
}

export function useDeleteSavedCode() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/savedCode/${id}`);
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.SAVED_CODE] });
      toast.success('Snippet deleted');
    },
  });
}
