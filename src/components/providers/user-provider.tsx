"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEMO_USER_CHANGED_EVENT,
  DEMO_USER_NONE,
  DEMO_USER_STORAGE_KEY,
} from "@/lib/constants";
import { fetchUsers } from "@/lib/data";
import type { DemoUser } from "@/lib/types";

type UserContextValue = {
  users: DemoUser[];
  currentUser: DemoUser | null;
  seeker: DemoUser | null;
  owner: DemoUser | null;
  loading: boolean;
  error: string | null;
  isNoDemoUser: boolean;
  setCurrentUserId: (userId: string) => void;
  refresh: () => void;
};

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<DemoUser[]>([]);
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNoDemoUser, setIsNoDemoUser] = useState(false);
  const [version, setVersion] = useState(0);

  const seeker = useMemo(
    () => users.find((user) => user.role === "user") ?? users[0] ?? null,
    [users]
  );
  const owner = useMemo(
    () => users.find((user) => user.role === "owner") ?? null,
    [users]
  );

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const nextUsers = await fetchUsers();
        if (cancelled) return;

        setUsers(nextUsers);

        const stored =
          typeof window === "undefined"
            ? null
            : window.localStorage.getItem(DEMO_USER_STORAGE_KEY);
        const nextSeeker =
          nextUsers.find((user) => user.role === "user") ?? nextUsers[0] ?? null;

        if (stored === DEMO_USER_NONE) {
          setCurrentUser(null);
          setIsNoDemoUser(true);
        } else {
          const match =
            nextUsers.find((user) => user.id === stored) ?? nextSeeker;
          setCurrentUser(match);
          setIsNoDemoUser(!match);

          if (match && typeof window !== "undefined" && match.id !== stored) {
            window.localStorage.setItem(DEMO_USER_STORAGE_KEY, match.id);
          }
        }
      } catch (loadError) {
        if (cancelled) return;
        setUsers([]);
        setCurrentUser(null);
        setIsNoDemoUser(true);
        setError(
          loadError instanceof Error ? loadError.message : "Could not load users."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [version]);

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== DEMO_USER_STORAGE_KEY) return;
      if (event.newValue === DEMO_USER_NONE) {
        setCurrentUser(null);
        setIsNoDemoUser(true);
        return;
      }
      const match = users.find((user) => user.id === event.newValue) ?? seeker;
      setCurrentUser(match);
      setIsNoDemoUser(!match);
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [users, seeker]);

  const setCurrentUserId = useCallback(
    (userId: string) => {
      if (typeof window === "undefined") return;

      if (userId === DEMO_USER_NONE) {
        window.localStorage.setItem(DEMO_USER_STORAGE_KEY, DEMO_USER_NONE);
        setCurrentUser(null);
        setIsNoDemoUser(true);
      } else {
        window.localStorage.setItem(DEMO_USER_STORAGE_KEY, userId);
        const match = users.find((user) => user.id === userId) ?? null;
        setCurrentUser(match);
        setIsNoDemoUser(!match);
      }

      window.dispatchEvent(
        new CustomEvent(DEMO_USER_CHANGED_EVENT, { detail: { userId } })
      );
    },
    [users]
  );

  const refresh = useCallback(() => setVersion((value) => value + 1), []);

  const value = useMemo<UserContextValue>(
    () => ({
      users,
      currentUser,
      seeker,
      owner,
      loading,
      error,
      isNoDemoUser,
      setCurrentUserId,
      refresh,
    }),
    [
      users,
      currentUser,
      seeker,
      owner,
      loading,
      error,
      isNoDemoUser,
      setCurrentUserId,
      refresh,
    ]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser(): UserContextValue {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used inside UserProvider.");
  }
  return context;
}
