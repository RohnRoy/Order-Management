"use client";

import { useCallback } from "react";
import { api } from "@/lib/api";
import { useAuthContext } from "@/context/AuthContext";
import type { ApiSuccess, LoginRequest, Token } from "@/lib/types";

export function useAuth() {
  const { token, isAuthenticated, isLoading, setToken } = useAuthContext();

  const login = useCallback(
    async (username: string, password: string) => {
      const payload: LoginRequest = { username, password };
      const res = await api.post<ApiSuccess<Token>>("/auth/login", payload);
      setToken(res.data.data.access_token);
    },
    [setToken]
  );

  const logout = useCallback(() => {
    setToken(null);
  }, [setToken]);

  return { token, isAuthenticated, isLoading, login, logout };
}
