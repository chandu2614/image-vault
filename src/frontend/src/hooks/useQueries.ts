import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Image } from "../backend";
import { ExternalBlob } from "../backend";
import { useActor } from "./useActor";

export function useGetAllUserImages() {
  const { actor, isFetching } = useActor();
  return useQuery<Image[]>({
    queryKey: ["userImages"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUserImages();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUploadImage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      file,
      onProgress,
    }: {
      title: string;
      file: File;
      onProgress: (pct: number) => void;
    }) => {
      if (!actor) throw new Error("Not connected");
      const bytes = new Uint8Array(await file.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress(onProgress);
      return actor.uploadImage(title, blob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userImages"] });
    },
  });
}

export function useLockImage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (blobId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.lockImage(blobId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userImages"] });
    },
  });
}

export function useUnlockImage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (blobId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.unlockImage(blobId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userImages"] });
    },
  });
}

export function useDeleteImage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (blobId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteImage(blobId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userImages"] });
    },
  });
}
