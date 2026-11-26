"use client";

import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEMO_USER_CHANGED_EVENT } from "@/lib/constants";
import { getSelectedDemoUserId, setSelectedDemoUserId } from "@/lib/current-user";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { DemoUser } from "@/lib/types";

export function DevUserSwitcher() {
  const [users, setUsers] = useState<DemoUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
      if (!isSupabaseConfigured) {
        if (!cancelled) {
          setError(
            "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local."
          );
          setLoading(false);
        }
        return;
      }

      const { data, error: fetchError } = await getSupabaseClient()
        .from("users")
        .select("id, created_at, name, email, phone, photo_url, role")
        .order("name");

      if (cancelled) return;

      if (fetchError) {
        setError(fetchError.message);
        setLoading(false);
        return;
      }

      const nextUsers = (data ?? []) as DemoUser[];
      setUsers(nextUsers);

      const storedId = getSelectedDemoUserId();
      const nextId = nextUsers.some((user) => user.id === storedId)
        ? storedId!
        : (nextUsers[0]?.id ?? "");

      setSelectedUserId(nextId);
      if (nextId && nextId !== storedId) {
        setSelectedDemoUserId(nextId);
      }
      setLoading(false);
    }

    loadUsers();

    const handleUserChange = () => {
      setSelectedUserId(getSelectedDemoUserId() ?? "");
    };

    window.addEventListener(DEMO_USER_CHANGED_EVENT, handleUserChange);

    return () => {
      cancelled = true;
      window.removeEventListener(DEMO_USER_CHANGED_EVENT, handleUserChange);
    };
  }, []);

  if (process.env.NODE_ENV === "production") return null;

  const handleChange = (userId: string | null) => {
    if (!userId) return;
    setSelectedUserId(userId);
    setSelectedDemoUserId(userId);
    window.location.reload();
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 w-64 rounded-lg border bg-background p-3 shadow-lg">
      <p className="mb-2 text-xs font-medium text-muted-foreground">
        Demo user
      </p>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading users…</p>
      ) : error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : users.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No demo user found, seed the users table.
        </p>
      ) : (
        <Select value={selectedUserId} onValueChange={handleChange}>
          <SelectTrigger className="w-full" aria-label="Switch demo user">
            <SelectValue placeholder="Select a user" />
          </SelectTrigger>
          <SelectContent>
            {users.map((user) => (
              <SelectItem key={user.id} value={user.id}>
                {user.name} ({user.role})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
