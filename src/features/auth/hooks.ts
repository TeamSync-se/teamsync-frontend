import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CURRENT_USER_QUERY_KEY, useCurrentUser } from "@/lib/current-user";
import { updateCurrentUser } from "./api";
import type { UpdateProfileInput } from "./types";

export { useCurrentUser };

export function useUpdateCurrentUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateProfileInput) => updateCurrentUser(input),
    onSuccess: (user) => {
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, user);
    },
  });
}
