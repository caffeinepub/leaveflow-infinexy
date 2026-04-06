import type React from "react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { UserPublic, backendInterface } from "../backend";
import { createActorWithConfig } from "../config";

interface AuthState {
  actor: backendInterface | null;
  token: string | null;
  user: UserPublic | null;
  isLoading: boolean;
  login: (
    username: string,
    password: string,
  ) => Promise<{ ok: boolean; err?: string }>;
  register: (
    fullName: string,
    phone: string,
    username: string,
    password: string,
    role: string,
  ) => Promise<{ ok: boolean; err?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [actor, setActor] = useState<backendInterface | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserPublic | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const actorRef = useRef<backendInterface | null>(null);

  useEffect(() => {
    createActorWithConfig().then((a) => {
      actorRef.current = a;
      setActor(a);
      const savedToken = localStorage.getItem("lf_token");
      const savedUser = localStorage.getItem("lf_user");
      if (savedToken && savedUser) {
        try {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
        } catch {
          // ignore parse errors
        }
      }
      setIsLoading(false);
    });
  }, []);

  const login = async (username: string, password: string) => {
    const a = actorRef.current;
    if (!a) return { ok: false, err: "Actor not ready" };
    const result = await a.login(username, password);
    if ("ok" in result) {
      const { token: t, user: u } = result.ok;
      setToken(t);
      setUser(u);
      localStorage.setItem("lf_token", t);
      localStorage.setItem("lf_user", JSON.stringify(u));
      return { ok: true };
    }
    return { ok: false, err: result.err };
  };

  const register = async (
    fullName: string,
    phone: string,
    username: string,
    password: string,
    role: string,
  ) => {
    const a = actorRef.current;
    if (!a) return { ok: false, err: "Actor not ready" };
    const result = await a.register(fullName, phone, username, password, role);
    if ("ok" in result) return { ok: true };
    return { ok: false, err: result.err };
  };

  const logout = async () => {
    const a = actorRef.current;
    if (a && token) await a.logout(token);
    setToken(null);
    setUser(null);
    localStorage.removeItem("lf_token");
    localStorage.removeItem("lf_user");
  };

  return (
    <AuthContext.Provider
      value={{ actor, token, user, isLoading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
