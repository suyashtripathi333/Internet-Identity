import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AnalysisRecord,
  backendInterface as BackendAPI,
} from "../backend.d";
import { useActor } from "./useActor";

export function useGetHistory() {
  const { actor, isFetching } = useActor();
  return useQuery<AnalysisRecord[]>({
    queryKey: ["history"],
    queryFn: async () => {
      if (!actor) return [];
      return (actor as unknown as BackendAPI).getHistory();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data) return false;
      const hasActive = data.some(
        (a) => "pending" in a.status || "processing" in a.status,
      );
      return hasActive ? 5000 : false;
    },
  });
}

export function useGetAnalysis(id: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["analysis", id],
    queryFn: async () => {
      if (!actor || !id) return null;
      const res = await (actor as unknown as BackendAPI).getAnalysis(id);
      if ("err" in res) throw new Error(res.err);
      return res.ok;
    },
    enabled: !!actor && !isFetching && !!id,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data) return false;
      const isActive = "pending" in data.status || "processing" in data.status;
      return isActive ? 3000 : false;
    },
  });
}

export function useSubmitAnalysis() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (repoUrl: string) => {
      if (!actor) throw new Error("Not connected");
      const res = await (actor as unknown as BackendAPI).submitAnalysis(
        repoUrl,
      );
      if ("err" in res) throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
  });
}

export function useDeleteAnalysis() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      const res = await (actor as unknown as BackendAPI).deleteAnalysis(id);
      if ("err" in res) throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
  });
}
