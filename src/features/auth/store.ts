import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser } from "@/types";
import { setToken } from "@/core/api/client";

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (token, user) => {
        setToken(token);
        set({ token, user, isAuthenticated: true });
      },
      logout: () => {
        setToken(null);
        set({ token: null, user: null, isAuthenticated: false });
      },
    }),
    { name: "sc_auth" }
  )
);
