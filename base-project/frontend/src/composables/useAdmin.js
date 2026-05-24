/**
 * Admin guard – isAdmin from user.roles; use with router meta requiresAdmin.
 */
import { computed } from "vue";
import { useBackendAuth } from "@/composables/useBackendAuth.js";

export function useAdmin() {
  const { user } = useBackendAuth();
  const isAdmin = computed(() => {
    const roles = user?.value?.roles;
    return Array.isArray(roles) && roles.includes("ADMIN");
  });
  return { isAdmin, user };
}
