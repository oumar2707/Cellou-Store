"use client";

import { API_BASE_URL } from "../utils/config";
import { apiErrorMessage } from "../utils/errors";
import { useI18n } from "./LanguageContext";
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const API_BASE = API_BASE_URL;

export type CustomerProfile = {
  id?: number;
  phone?: string;
  address?: string;
  city?: string;
  avatar_url?: string;
};

export type User = {
  id: number;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  email_verified?: boolean;
  customer?: CustomerProfile;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<User>;
  registerCustomer: (data: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
    address?: string;
    city?: string;
  }) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  login: async () => { throw new Error("Not implemented"); },
  registerCustomer: async () => { throw new Error("Not implemented"); },
  logout: () => {},
  refreshUser: async () => {},
  isLoading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useI18n();

  const fetchMe = useCallback(async (jwt: string) => {
    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        return data;
      } else {
        localStorage.removeItem("cellou_token");
        localStorage.removeItem("cellou_admin_token");
        setToken(null);
        setUser(null);
        return null;
      }
    } catch {
      setToken(null);
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Session restaurée au chargement
  useEffect(() => {
    const savedToken = localStorage.getItem("cellou_token") || localStorage.getItem("cellou_admin_token");
    if (savedToken) {
      setToken(savedToken);
      fetchMe(savedToken);
    } else {
      setIsLoading(false);
    }
  }, [fetchMe]);

  const refreshUser = async () => {
    if (token) {
      await fetchMe(token);
    }
  };

  const login = async (email: string, password: string): Promise<User> => {
    const formData = new URLSearchParams();
    formData.append("username", email);
    formData.append("password", password);

    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(apiErrorMessage(err.detail, t.auth.loginError));
    }

    const data = await res.json();
    const jwt = data.access_token;

    localStorage.setItem("cellou_token", jwt);
    if (data.role !== "customer") {
      localStorage.setItem("cellou_admin_token", jwt);
    }
    setToken(jwt);
    const fetchedUser = await fetchMe(jwt);
    return fetchedUser || {
      id: 0,
      email,
      full_name: data.full_name,
      role: data.role,
      is_active: true
    };
  };

  const registerCustomer = async (data: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
    address?: string;
    city?: string;
  }): Promise<User> => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(apiErrorMessage(err.detail, t.auth.registerError));
    }

    const resData = await res.json();
    const jwt = resData.access_token;

    localStorage.setItem("cellou_token", jwt);
    setToken(jwt);
    const fetchedUser = await fetchMe(jwt);
    return fetchedUser || {
      id: 0,
      email: data.email,
      full_name: data.full_name,
      role: "customer",
      is_active: true
    };
  };

  const logout = () => {
    localStorage.removeItem("cellou_token");
    localStorage.removeItem("cellou_admin_token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, registerCustomer, logout, refreshUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export { API_BASE };
