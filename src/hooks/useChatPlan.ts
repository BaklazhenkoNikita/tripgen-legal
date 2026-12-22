'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api/client';
import { endpoints } from '@/lib/api/endpoints';
import type { TravelData } from '@/types';

/** A plan the user made with Periplo inside Claude or ChatGPT; kept for 7 days. */
export function useChatPlan(draftId: string) {
  return useQuery({
    queryKey: ['chatPlan', draftId],
    queryFn: async (): Promise<TravelData | null> => {
      try {
        return (await api.get<{ trip: TravelData }>(endpoints.chatPlan(draftId))).trip;
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) return null;
        throw err;
      }
    },
    staleTime: Infinity,
  });
}

/** Keep the plan as one of the user's own trips. */
export function useSaveChatPlan(draftId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (startDate: string) =>
      api.post<{ search_id: string }>(endpoints.chatPlanSave(draftId), { start_date: startDate }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['trips'] }),
  });
}
