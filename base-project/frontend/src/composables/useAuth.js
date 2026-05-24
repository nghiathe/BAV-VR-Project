/**
 * Re-export useBackendAuth as useAuth for components that expect useAuth().
 */
import { useBackendAuth } from "@/composables/useBackendAuth";

export const useAuth = () => useBackendAuth();
