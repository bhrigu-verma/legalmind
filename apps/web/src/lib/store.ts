import { create } from "zustand";
import Cookies from "js-cookie";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  preferred_language: string;
  avatar_url: string | null;
  is_email_verified: boolean;
  organization_id: string;
  organization_name: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User) => void;
  setTokens: (access: string, refresh: string) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: !!Cookies.get("access_token"),
  isLoading: true,
  setUser: (user) => set({ user, isAuthenticated: true, isLoading: false }),
  setTokens: (access, refresh) => {
    Cookies.set("access_token", access, { expires: 1, sameSite: "lax" });
    Cookies.set("refresh_token", refresh, { expires: 30, sameSite: "lax" });
    set({ isAuthenticated: true });
  },
  logout: () => {
    Cookies.remove("access_token");
    Cookies.remove("refresh_token");
    set({ user: null, isAuthenticated: false, isLoading: false });
  },
  setLoading: (loading) => set({ isLoading: loading }),
}));
