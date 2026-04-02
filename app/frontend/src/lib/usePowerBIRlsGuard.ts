import { useEffect, useRef, useState } from "react";
import { useMsal } from "@azure/msal-react";
import Http from "@/services/HttpService";
import { waitForStoredUser } from "@/lib/utils";
import { loginRequest } from "@/services/authConfig";

const MSAL_RELOAD_KEY = "msal_login_reload_done";

interface RlsGuardResult {
  user: any;
  token: string | null;
  isReady: boolean;
  isAuthInProgress: boolean;
  triggerMsalLogin: () => Promise<void>;
}

export function usePowerBIRlsGuard(): RlsGuardResult {
  const { instance, accounts } = useMsal();

  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const authInProgressRef = useRef(false);

  /* --------------------------------------------------
   * Load application user (AFTER redirect if needed)
   * -------------------------------------------------- */
  useEffect(() => {
    const loadUser = async () => {
      // ✅ MSAL redirect finished
      if (accounts.length > 0) {
        authInProgressRef.current = false;
        localStorage.removeItem(MSAL_RELOAD_KEY);
      }

      const appUser = await waitForStoredUser();
      if (!appUser) return;

      setUser(appUser);
    };

    loadUser();
  }, [accounts]);

  /* --------------------------------------------------
   * Acquire token (AAD or Embed)
   * -------------------------------------------------- */
  useEffect(() => {
    if (!user) return;
    if (authInProgressRef.current) return;

    const fetchToken = async () => {
      try {
        // 🔐 AAD token (after MSAL login)
        if (accounts.length > 0) {
          const res = await instance.acquireTokenSilent({
            scopes: ["https://analysis.windows.net/powerbi/api/.default"],
            account: accounts[0],
          });

          setToken(res.accessToken);
          setIsReady(true);
          return;
        }

        // 🔑 Embedded token (normal login)
        const res = await Http.get("/v1/PBIManagement/getAccessToken");
        setToken(res.data.accessToken);
        setIsReady(true);
      } catch (err) {
        console.error("Token acquisition failed", err);
      }
    };

    fetchToken();
  }, [user, accounts, instance]);

  /* --------------------------------------------------
   * Trigger MSAL redirect SAFELY
   * -------------------------------------------------- */
  const triggerMsalLogin = async () => {
    if (authInProgressRef.current) return;

    if (!localStorage.getItem(MSAL_RELOAD_KEY)) {
      localStorage.setItem(MSAL_RELOAD_KEY, "true");
      authInProgressRef.current = true;

      await instance.loginRedirect(loginRequest);
    }
  };

  return {
    user,
    token,
    isReady,
    isAuthInProgress: authInProgressRef.current,
    triggerMsalLogin,
  };
}
