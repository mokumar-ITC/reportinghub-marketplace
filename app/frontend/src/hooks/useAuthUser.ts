// hooks/useAuthUser.ts
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

export const useAuthUser = () => {
  const user = useSelector((state: RootState) => state.report.setUserInfoRole);

  return {
    userId: user?.userId ?? 0,
    organizationId: user?.organizationId ?? 0,
    role: user?.role,
    email: user?.email,
    name: user?.name,
    isReady: !!user,
  };
};
