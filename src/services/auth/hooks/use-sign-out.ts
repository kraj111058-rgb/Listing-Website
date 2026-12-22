import { COMMON_COOKIES } from "@/lib/common-constants";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteCookie } from "cookies-next";
import { toast } from "sonner";
import { AUTH_QUERY_KEYS } from "../auth-query-keys";
import { authService } from "../auth.service";

interface SignOutVariables {
  scope?: "global" | "local" | "others";
  silent?: boolean;
}

export function useSignOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables?: SignOutVariables) => authService.signOut(variables?.scope),
    onSuccess: (_data, variables) => {
      if (!variables?.silent) {
        toast.success("Signed out successfully.");
      }
      deleteCookie(COMMON_COOKIES.IS_PASSWORD_RECOVERY_PENDING, { path: "/" });
      queryClient.setQueryData(AUTH_QUERY_KEYS.CURRENT_USER, null);
      queryClient.invalidateQueries();
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
