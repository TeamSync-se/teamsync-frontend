import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCurrentUser, updateCurrentUser } from "./api";
import type { UpdateProfileInput } from "./types";

export function useCurrentUser() {
  return useQuery({
    queryKey: ["current-user"],
    queryFn: ({ signal }) => getCurrentUser(signal),
  });
}

export function useUpdateCurrentUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateProfileInput) => updateCurrentUser(input),
    onSuccess: (user) => {
      queryClient.setQueryData(["current-user"], user);
    },
  });
}
