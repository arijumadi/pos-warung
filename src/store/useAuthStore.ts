import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api, setToken, getToken } from "@/lib/api-client";

interface AuthState {
  user: { id: string; name: string } | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (pin: string) => Promise<void>;
  register: (name: string, pin: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (pin: string) => {
        set({ isLoading: true, error: null });
        try {
          const data = await api.auth.login(pin);
          setToken(data.token);
          set({ user: data.user, token: data.token, isLoading: false });
        } catch (e) {
          set({
            isLoading: false,
            error: e instanceof Error ? e.message : "Login gagal",
          });
          throw e;
        }
      },

      register: async (name: string, pin: string) => {
        set({ isLoading: true, error: null });
        try {
          const data = await api.auth.register(name, pin);
          setToken(data.token);
          set({ user: data.user, token: data.token, isLoading: false });
        } catch (e) {
          set({
            isLoading: false,
            error: e instanceof Error ? e.message : "Register gagal",
          });
          throw e;
        }
      },

      logout: () => {
        setToken(null);
        set({ user: null, token: null, error: null });
      },

      checkAuth: () => {
        const token = getToken();
        if (token) {
          set({ token });
          return true;
        }
        return false;
      },
    }),
    {
      name: "pos-auth",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
    }
  )
);
