import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
  Dispatch,
  SetStateAction,
} from "react";
import Cookies from "js-cookie";
import { clientRequest } from "@/lib/clientApi";
import { logout as nextAuthLogout } from "@/lib/logout";

export interface UserInfo {
  id: number;
  twitter_id: string;
  username: string;
  display_name: string;
  role_name: string;
  profile_url: string;
}

type MeResponse = {
  user: UserInfo;
};
type LoginResponse = {
  access_token: string;
  refresh_token: string;
  user: UserInfo;
};

interface AuthContextValue {
  user: UserInfo | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  setAuth: Dispatch<SetStateAction<UserInfo | null>>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function storeTokens(access: string, refresh: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem("authToken", access);
    localStorage.setItem("refreshToken", refresh);
  }
  Cookies.set("authToken", access, { sameSite: "lax" });
  Cookies.set("refreshToken", refresh, { sameSite: "lax" });
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const initialize = useCallback(async () => {
    try {
      const token = Cookies.get("authToken");
      const refresh = Cookies.get("refreshToken");
      if (token && refresh) {
        const res = (await clientRequest(
          "/api/auth/me",
          { method: "GET" }
        )) as MeResponse;
        setUser(res.user);
        localStorage.setItem("user", JSON.stringify(res.user));
      } else {
        const saved = localStorage.getItem("user");
        if (saved) setUser(JSON.parse(saved));
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = (await clientRequest(
        "/api/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email, password }),
        }
      )) as LoginResponse;
      storeTokens(res.access_token, res.refresh_token);
      setUser(res.user);
      localStorage.setItem("user", JSON.stringify(res.user));
      return true;
    } catch (e) {
      console.error("login error:", e);
      return false;
    }
  }, []);

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      try {
        await clientRequest("/api/auth/signup", {
          method: "POST",
          body: JSON.stringify({ name, email, password }),
        });
        return login(email, password);
      } catch (e) {
        console.error("signup error:", e);
        return false;
      }
    },
    [login]
  );

  const logout = useCallback(async () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("authToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
    }
    Cookies.remove("authToken");
    Cookies.remove("refreshToken");
    setUser(null);
    await nextAuthLogout();
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, signup, logout, setAuth: setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
