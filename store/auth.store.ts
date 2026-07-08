"use client";

import type { User } from "@/types/rms";
import { create } from "zustand";

interface AuthState {
  user: User | null;
  token: string | null;
  setSession: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  setSession: (user, token) => set({ user, token }),
  logout: () => set({ user: null, token: null })
}));
