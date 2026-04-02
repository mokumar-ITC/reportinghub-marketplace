import { waitForStoredUser } from "@/lib/utils";
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

interface AuthContextType {
  user: any;
  userloading: boolean;
  reloadUser: () => Promise<void>;
  formatDateOnly: (isoDate: string) => string;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<any>(null);
  const [userloading, setUserLoading] = useState(true);

  const loadUser = useCallback(async () => {
    setUserLoading(true);
    const finalUser = await waitForStoredUser();
    setUser(finalUser);
    setUserLoading(false);
  }, []);

  const formatDateOnly = (isoDate: string) => {
    if (!isoDate) return "-";
    return new Date(isoDate).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  useEffect(() => {
    loadUser(); // 🔥 runs once at app start
  }, [loadUser]);

  return (
    <AuthContext.Provider
      value={{ user, userloading: userloading, reloadUser: loadUser, formatDateOnly }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
